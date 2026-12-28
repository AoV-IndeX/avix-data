import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import {
	mkdir,
	mkdtemp,
	readdir,
	readFile,
	rename,
	rm,
	writeFile,
} from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

const REPOSITORY = "AoV-IndeX/avix-assets";
const API_URL = `https://api.github.com/repos/${REPOSITORY}/releases/latest`;

const distributionDirectory = fileURLToPath(
	new URL("../distribution/", import.meta.url),
);

const assetsDirectory = join(distributionDirectory, "assets");
const manifestPath = join(distributionDirectory, "manifest.yaml");

interface GitHubReleaseAsset {
	name: string;
	browser_download_url: string;
	digest: string | null;
}

interface GitHubRelease {
	tag_name: string;
	assets: GitHubReleaseAsset[];
}

function getVersion(tag: string): string {
	const match = /^v(\d+\.\d+\.\d+)$/.exec(tag);

	if (!match?.[1]) {
		throw new Error(`Unexpected asset release tag: ${tag}`);
	}

	return match[1];
}

async function download(url: string): Promise<Buffer> {
	const response = await fetch(url, {
		headers: {
			"User-Agent": "next-avix-data",
		},
	});

	if (!response.ok) {
		throw new Error(
			`Download failed: ${response.status} ${response.statusText}`,
		);
	}

	return Buffer.from(await response.arrayBuffer());
}

function verifyDigest(archive: Buffer, expectedDigest: string | null): string {
	const actualDigest = createHash("sha256").update(archive).digest("hex");

	if (expectedDigest !== null) {
		const expected = expectedDigest.replace(/^sha256:/, "");

		if (actualDigest !== expected) {
			throw new Error(
				`SHA-256 mismatch.\nExpected: ${expected}\nActual:   ${actualDigest}`,
			);
		}
	}

	return actualDigest;
}

function validateArchivePaths(entries: string[]): void {
	for (const entry of entries) {
		const normalized = entry.replaceAll("\\", "/");

		if (normalized.startsWith("/") || normalized.split("/").includes("..")) {
			throw new Error(`Unsafe archive path: ${entry}`);
		}
	}
}

async function prepareManifestUpdate(
	version: string,
	digest: string,
): Promise<string> {
	const manifest = await readFile(manifestPath, "utf8");

	const versionPattern = /^ {2}version:\s*.+$/m;
	const digestPattern = /^ {2}sha256:\s*.+$/m;

	if (!versionPattern.test(manifest)) {
		throw new Error("manifest.yaml is missing assets.version.");
	}

	if (!digestPattern.test(manifest)) {
		throw new Error("manifest.yaml is missing assets.sha256.");
	}

	return manifest
		.replace(versionPattern, `  version: ${version}`)
		.replace(digestPattern, `  sha256: ${digest}`);
}

async function resolveContentRoot(extractedDirectory: string): Promise<string> {
	const entries = await readdir(extractedDirectory, { withFileTypes: true });

	const first = entries[0];

	if (entries.length === 1 && first?.isDirectory()) {
		// Discard the single wrapper directory (e.g. avix-assets-v0.1.3/).
		return join(extractedDirectory, first.name);
	}

	return extractedDirectory;
}

async function main(): Promise<void> {
	const response = await fetch(API_URL, {
		headers: {
			Accept: "application/vnd.github+json",
			"User-Agent": "next-avix-data",
		},
	});

	if (!response.ok) {
		throw new Error(
			`GitHub API request failed: ${response.status} ${response.statusText}`,
		);
	}

	const release = (await response.json()) as GitHubRelease;
	const version = getVersion(release.tag_name);

	const assetName = `avix-assets-v${version}-all.zip`;

	const releaseAsset = release.assets.find((asset) => asset.name === assetName);

	if (!releaseAsset) {
		throw new Error(
			`Could not find ${assetName} in release ${release.tag_name}`,
		);
	}

	console.log(`Latest asset release: ${release.tag_name}`);
	console.log(`Downloading: ${releaseAsset.name}`);

	const archive = await download(releaseAsset.browser_download_url);
	const digest = verifyDigest(archive, releaseAsset.digest);

	await mkdir(distributionDirectory, { recursive: true });

	// Temp workspace must live on the same filesystem as distribution/ so that
	// rename() into/out of assetsDirectory does not fail with EXDEV.
	const temporaryDirectory = await mkdtemp(
		join(distributionDirectory, ".avix-assets-"),
	);

	const archivePath = join(temporaryDirectory, assetName);
	const extractedDirectory = join(temporaryDirectory, "extracted");
	const backupDirectory = join(temporaryDirectory, "previous");

	try {
		// Prepare everything that can fail without touching the live state.
		await mkdir(extractedDirectory, { recursive: true });
		await writeFile(archivePath, archive);

		const { stdout } = await execFileAsync("unzip", ["-Z1", archivePath]);

		const entries = stdout.split("\n").filter(Boolean);
		validateArchivePaths(entries);

		await execFileAsync("unzip", ["-q", archivePath, "-d", extractedDirectory]);

		console.log(`Archive entries: ${entries.length}`);
		console.log(`SHA-256: ${digest}`);

		// Validate and build the updated manifest before mutating anything.
		const updatedManifest = await prepareManifestUpdate(version, digest);

		// Discard the archive's wrapper directory so contents land directly in
		// distribution/assets/ (e.g. assets/arcanas/...).
		const contentRoot = await resolveContentRoot(extractedDirectory);

		// Preserve the previous snapshot until the swap succeeds.
		let hadPreviousAssets = false;

		try {
			await rename(assetsDirectory, backupDirectory);
			hadPreviousAssets = true;
		} catch (error) {
			if (
				typeof error !== "object" ||
				error === null ||
				!("code" in error) ||
				error.code !== "ENOENT"
			) {
				throw error;
			}
		}

		try {
			await rename(contentRoot, assetsDirectory);
		} catch (error) {
			if (hadPreviousAssets) {
				await rename(backupDirectory, assetsDirectory);
			}

			throw error;
		}

		try {
			await writeFile(manifestPath, updatedManifest, "utf8");
		} catch (error) {
			// Roll back the asset swap so manifest and assets stay consistent.
			await rm(assetsDirectory, { recursive: true, force: true });

			if (hadPreviousAssets) {
				await rename(backupDirectory, assetsDirectory);
			}

			throw error;
		}

		console.log(`Updated distribution/assets to ${release.tag_name}`);
		console.log("Review the asset changes before committing.");
	} finally {
		await rm(temporaryDirectory, {
			recursive: true,
			force: true,
		});
	}
}

await main();
