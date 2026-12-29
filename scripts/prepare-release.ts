import { readFile, writeFile } from "node:fs/promises";

const SEMVER_PATTERN =
	/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(?:alpha|beta|rc)\.(?:0|[1-9]\d*))?$/;

const versionArg = process.argv[2];

if (versionArg === undefined || process.argv.length !== 3) {
	console.error("Usage: pnpm prepare-release <version>");
	console.error("Example: pnpm prepare-release 1.0.0");
	console.error("Example: pnpm prepare-release 1.2.3-rc.1");
	process.exit(1);
}

const version = versionArg.replace(/^v/, "");

if (!SEMVER_PATTERN.test(version)) {
	console.error(`Invalid version: ${versionArg}`);
	console.error("Expected a version like 1.0.0 or 1.2.3-rc.1");
	process.exit(1);
}

const manifestPath = new URL("../distribution/manifest.yaml", import.meta.url);

const manifest = await readFile(manifestPath, "utf8");

const versionPattern = /^dataVersion:\s*.+$/m;
const generatedAtPattern = /^(\s*generatedAt:\s*).+$/m;

if (!versionPattern.test(manifest) || !generatedAtPattern.test(manifest)) {
	throw new Error(
		"distribution/manifest.yaml must contain dataVersion and release.generatedAt fields.",
	);
}

const updated = manifest
	.replace(versionPattern, `dataVersion: ${version}`)
	.replace(generatedAtPattern, `$1${new Date().toISOString()}`);

await writeFile(manifestPath, updated, "utf8");

console.log(`Prepared release v${version}`);
console.log("Updated distribution/manifest.yaml");
