import {
	type TableRegistryEntry,
	tableRegistry,
} from "../registry/table-registry.js";
import type { ManifestEntry } from "../schemas/source/sheet-manifest.schema.js";
import type {
	DatasetExtensions,
	DatasetStore,
	DatasetTable,
	PipelineStore,
} from "./pipeline-store.js";

type Row = Record<string, unknown>;

function asRecord(value: unknown, table: string): Row {
	if (typeof value !== "object" || value === null || Array.isArray(value)) {
		throw new Error(
			`[dataset-assembler] Expected an object row in "${table}".`,
		);
	}

	return Object.fromEntries(Object.entries(value));
}

function getKey(row: Row, field: string, table: string): string {
	const value = row[field];

	if (typeof value !== "string" || value.trim() === "") {
		throw new Error(
			`[dataset-assembler] Invalid key "${field}" in "${table}".`,
		);
	}

	return value;
}

function cloneRows(rows: unknown[], table: string): Row[] {
	return rows.map((row) => ({ ...asRecord(row, table) }));
}

function getExtensionTarget(table: string): string {
	const target = (tableRegistry as Record<string, TableRegistryEntry>)[table]
		?.target;

	if (target === undefined || target === "") {
		throw new Error(
			`[dataset-assembler] Extension "${table}" has no registered target.`,
		);
	}

	return target;
}

function getMainTable(
	tables: Map<string, DatasetTable>,
	table: string,
): DatasetTable {
	const parent = tables.get(table);

	if (parent === undefined || parent.manifest.type !== "main") {
		throw new Error(
			`[dataset-assembler] Extension parent "${table}" ` +
				"must be a loaded main table.",
		);
	}

	return parent;
}

function registerExtension(
	extensions: DatasetExtensions,
	parent: string,
	target: string,
	extensionTable: string,
): void {
	const targets = extensions.get(parent) ?? new Map<string, string>();
	const existing = targets.get(target);

	if (existing !== undefined) {
		throw new Error(
			`[dataset-assembler] Multiple extensions target "${target}" ` +
				`on "${parent}": "${existing}" and "${extensionTable}".`,
		);
	}

	targets.set(target, extensionTable);
	extensions.set(parent, targets);
}

function mergeExtension(
	dataset: DatasetStore,
	manifest: Extract<ManifestEntry, { type: "extension" }>,
	rows: Row[],
): void {
	const extensionTable = manifest.table;
	const parentTable = getMainTable(dataset.tables, manifest.parent);
	const target = getExtensionTarget(extensionTable);

	if (parentTable.manifest.primaryKey.length !== 1) {
		throw new Error(
			`[dataset-assembler] Parent "${manifest.parent}" must have ` +
				`exactly one primary-key field for extension "${extensionTable}".`,
		);
	}

	const parentKeyField = parentTable.manifest.primaryKey[0];

	if (parentKeyField === undefined) {
		throw new Error(
			`[dataset-assembler] Missing primary key for "${manifest.parent}".`,
		);
	}

	const relationField = manifest.relations[0];

	if (relationField === undefined) {
		throw new Error(
			`[dataset-assembler] Missing relation field in "${extensionTable}".`,
		);
	}

	const parentIndex = new Map<string, Row>();

	for (const parent of parentTable.rows) {
		const key = getKey(parent, parentKeyField, manifest.parent);

		if (parentIndex.has(key)) {
			throw new Error(
				`[dataset-assembler] Duplicate primary key "${key}" ` +
					`in "${manifest.parent}".`,
			);
		}

		if (Object.hasOwn(parent, target)) {
			throw new Error(
				`[dataset-assembler] Parent "${manifest.parent}" already has ` +
					`property "${target}". Cannot merge "${extensionTable}".`,
			);
		}

		parentIndex.set(key, parent);

		if (manifest.cardinality === "many") {
			parent[target] = [];
		}
	}

	const attachedParents = new Set<string>();

	for (const extensionRow of rows) {
		const foreignKey = getKey(extensionRow, relationField, extensionTable);
		const parent = parentIndex.get(foreignKey);

		if (parent === undefined) {
			throw new Error(
				`[dataset-assembler] Foreign key "${foreignKey}" in ` +
					`"${extensionTable}" does not reference a record in ` +
					`"${manifest.parent}".`,
			);
		}

		const child: Row = { ...extensionRow };
		delete child[relationField];

		const payload: unknown = Object.hasOwn(child, target)
			? child[target]
			: child;

		if (manifest.cardinality === "one") {
			if (attachedParents.has(foreignKey)) {
				throw new Error(
					`[dataset-assembler] Multiple "${extensionTable}" rows found for "${foreignKey}" (expected one).`,
				);
			}

			parent[target] = payload;
		} else {
			const collection = parent[target];

			if (!Array.isArray(collection)) {
				throw new Error(
					`[dataset-assembler] Expected "${target}" to be an array on "${manifest.parent}".`,
				);
			}

			collection.push(payload);
		}

		attachedParents.add(foreignKey);
	}

	registerExtension(
		dataset.extensions,
		manifest.parent,
		target,
		extensionTable,
	);
}

export function assembleDataset(store: PipelineStore): DatasetStore {
	const tables: DatasetStore["tables"] = new Map();

	for (const [table, loaded] of store.tables) {
		const manifest = loaded.source.manifest;

		if (manifest.type === "extension") {
			continue;
		}

		tables.set(table, {
			manifest,
			rows: cloneRows(loaded.validation.rows, table),
		});
	}

	const dataset: DatasetStore = {
		tables,
		extensions: new Map(),
	};

	for (const loaded of store.tables.values()) {
		const manifest = loaded.source.manifest;

		if (manifest.type !== "extension") {
			continue;
		}

		mergeExtension(
			dataset,
			manifest,
			cloneRows(loaded.validation.rows, manifest.table),
		);
	}

	return dataset;
}
