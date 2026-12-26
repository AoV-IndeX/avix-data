import {
	buildPublishedTsvUrl,
	WORKBOOKS,
	type WorkbookConfig,
} from "../config/workbooks.js";
import {
	type TableRegistryEntry,
	tableRegistry,
} from "../registry/table-registry.js";
import type { ManifestEntry } from "../schemas/index.js";
import { loadManifest } from "../source/manifest/loader.js";

export type ValidationSource = {
	manifest: ManifestEntry;
	workbookName: string;
	url: string;
};

export type LoadValidationSourcesOptions = {
	workbooks?: readonly WorkbookConfig[];
	onlyTables?: readonly string[];
};

function getRegistryEntry(table: string): TableRegistryEntry | undefined {
	return (tableRegistry as Record<string, TableRegistryEntry>)[table];
}

function resolveWorkbookForTable(
	table: string,
	declaringWorkbook: WorkbookConfig,
): WorkbookConfig {
	const overrideKey = getRegistryEntry(table)?.workbook;

	if (!overrideKey) {
		return declaringWorkbook;
	}

	const override = WORKBOOKS[overrideKey];

	if (!override || override === declaringWorkbook) {
		return declaringWorkbook;
	}

	if (override.baseUrl === "") {
		throw new Error(
			`[source-loader] Table "${table}" is registered to workbook ` +
				`"${overrideKey}" but that workbook URL is not configured.`,
		);
	}

	return override;
}

export async function loadValidationSources(
	options: LoadValidationSourcesOptions = {},
): Promise<ValidationSource[]> {
	const workbooks = options.workbooks ?? Object.values(WORKBOOKS);
	const onlyTables = options.onlyTables
		? new Set(options.onlyTables)
		: undefined;

	const sources: ValidationSource[] = [];
	const foundTables = new Set<string>();

	for (const workbook of workbooks) {
		if (workbook.baseUrl === "") {
			throw new Error(
				`[source-loader] Missing workbook URL for "${workbook.name}".`,
			);
		}

		let manifest: Awaited<ReturnType<typeof loadManifest>>;

		try {
			manifest = await loadManifest(workbook);
		} catch (error) {
			throw new Error(
				`[source-loader] Failed to load manifest for "${workbook.name}".`,
				{ cause: error },
			);
		}

		for (const entry of manifest) {
			if (!entry.isEnabled) {
				continue;
			}

			if (onlyTables && !onlyTables.has(entry.table)) {
				continue;
			}

			if (foundTables.has(entry.table)) {
				throw new Error(
					`[source-loader] Duplicate table "${entry.table}" found across workbooks.`,
				);
			}

			foundTables.add(entry.table);

			const targetWorkbook = resolveWorkbookForTable(entry.table, workbook);

			let url: string;

			try {
				url = buildPublishedTsvUrl(targetWorkbook.baseUrl, entry.gid);
			} catch (error) {
				throw new Error(
					`[source-loader] Failed to build URL for "${entry.table}".`,
					{ cause: error },
				);
			}

			sources.push({
				manifest: entry,
				workbookName: targetWorkbook.name,
				url,
			});
		}
	}

	if (onlyTables) {
		const missingTables = [...onlyTables].filter(
			(table) => !foundTables.has(table),
		);

		if (missingTables.length > 0) {
			throw new Error(
				`[source-loader] Requested tables were not found in enabled manifests: ` +
					missingTables.join(", "),
			);
		}
	}

	return sources;
}
