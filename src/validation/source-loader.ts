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

function areStringArraysEqual(
	left: readonly string[],
	right: readonly string[],
): boolean {
	return (
		left.length === right.length &&
		left.every((value, index) => value === right[index])
	);
}

function areManifestEntriesEqual(
	left: ManifestEntry,
	right: ManifestEntry,
): boolean {
	if (
		left.type !== right.type ||
		left.table !== right.table ||
		left.gid !== right.gid ||
		left.isEnabled !== right.isEnabled ||
		!areStringArraysEqual(left.headers, right.headers)
	) {
		return false;
	}

	switch (left.type) {
		case "main":
			return (
				right.type === "main" &&
				areStringArraysEqual(left.primaryKey, right.primaryKey)
			);

		case "extension":
			return (
				right.type === "extension" &&
				left.parent === right.parent &&
				left.cardinality === right.cardinality &&
				areStringArraysEqual(left.primaryKey, right.primaryKey) &&
				areStringArraysEqual(left.relations, right.relations)
			);

		case "i18n":
			return (
				right.type === "i18n" &&
				left.parent === right.parent &&
				areStringArraysEqual(left.primaryKey, right.primaryKey) &&
				areStringArraysEqual(left.relations, right.relations)
			);
	}
}

function areWorkbooksEqual(
	left: WorkbookConfig,
	right: WorkbookConfig,
): boolean {
	return left.name === right.name && left.baseUrl === right.baseUrl;
}

export async function loadValidationSources(
	options: LoadValidationSourcesOptions = {},
): Promise<ValidationSource[]> {
	const workbooks = options.workbooks ?? Object.values(WORKBOOKS);
	const onlyTables = options.onlyTables
		? new Set(options.onlyTables)
		: undefined;

	const sources: ValidationSource[] = [];
	const declaredTables = new Map<
		string,
		{
			manifest: ManifestEntry;
			workbook: WorkbookConfig;
		}
	>();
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

			const targetWorkbook = resolveWorkbookForTable(entry.table, workbook);

			const previous = declaredTables.get(entry.table);

			if (previous !== undefined) {
				const sameManifest = areManifestEntriesEqual(previous.manifest, entry);

				const sameWorkbook = areWorkbooksEqual(
					previous.workbook,
					targetWorkbook,
				);

				if (sameManifest && sameWorkbook) {
					// Identical mirrored declaration; source already registered.
					continue;
				}

				throw new Error(
					`[source-loader] Conflicting declarations for "${entry.table}" ` +
						`found across workbooks "${previous.workbook.name}" ` +
						`and "${workbook.name}".`,
				);
			}

			declaredTables.set(entry.table, {
				manifest: entry,
				workbook: targetWorkbook,
			});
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
			(table) => !declaredTables.has(table),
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
