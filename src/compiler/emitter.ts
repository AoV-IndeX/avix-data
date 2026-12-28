import { mkdir, rename, writeFile } from "node:fs/promises";
import { join } from "node:path";

import type { ValidatedOutputDataset } from "./output-validator.js";

export async function emitJsonArtifacts(
	datasets: readonly ValidatedOutputDataset[],
	outputRoot = "distribution/data",
): Promise<void> {
	for (const dataset of datasets) {
		const localeDirectory = join(outputRoot, dataset.locale);

		await mkdir(localeDirectory, { recursive: true });

		for (const artifact of dataset.artifacts) {
			const outputPath = join(localeDirectory, artifact.fileName);
			const temporaryPath = `${outputPath}.tmp`;

			const json = JSON.stringify(artifact.data, null, 2);

			if (json === undefined) {
				throw new Error(
					`[emitter] Could not serialize "${artifact.table}" for locale "${dataset.locale}".`,
				);
			}

			await writeFile(temporaryPath, `${json}\n`, "utf8");
			await rename(temporaryPath, outputPath);

			console.log(`[emitter] ${dataset.locale}/${artifact.fileName}`);
		}
	}
}
