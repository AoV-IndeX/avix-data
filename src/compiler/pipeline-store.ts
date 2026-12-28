import type { ManifestEntry } from "../schemas/source/sheet-manifest.schema.js";
import type { LoadedSourceTable } from "../validation/source-validator.js";

export type PipelineStore = {
	tables: Map<string, LoadedSourceTable>;
};

export type DatasetManifestEntry = Exclude<
	ManifestEntry,
	{ type: "extension" }
>;

export type DatasetTable = {
	manifest: DatasetManifestEntry;
	rows: Record<string, unknown>[];
};

export type DatasetExtensions = Map<string, Map<string, string>>;

export type DatasetStore = {
	tables: Map<string, DatasetTable>;
	extensions: DatasetExtensions;
};

export function createPipelineStore(
	loadedTables: LoadedSourceTable[],
): PipelineStore {
	return {
		tables: new Map(
			loadedTables.map((loaded) => [loaded.source.manifest.table, loaded]),
		),
	};
}
