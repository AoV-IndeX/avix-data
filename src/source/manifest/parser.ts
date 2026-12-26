import {
	type ManifestEntry,
	manifestEntrySchema,
} from "../../schemas/source/sheet-manifest.schema.js";

import type { ParsedTsv, ParsedTsvRow } from "../normalizer/types.js";

function requiredField(row: ParsedTsvRow, field: string): string {
	const value = row.values[field];

	if (value === undefined) {
		throw new Error(`[manifest] Missing column "${field}".`);
	}

	return value.trim();
}

function parseList(value: string, field: string): string[] {
	const trimmed = value.trim();

	if (trimmed === "") {
		return [];
	}

	return trimmed.split("|").map((item, index) => {
		const entry = item.trim();

		if (entry === "") {
			throw new Error(
				`[manifest] Column "${field}" contains an empty item at position ${index + 1}.`,
			);
		}

		return entry;
	});
}

function parseBoolean(value: string, field: string): boolean {
	switch (value.trim().toUpperCase()) {
		case "TRUE":
			return true;
		case "FALSE":
			return false;
		default:
			throw new Error(
				`[manifest] Invalid boolean in "${field}": "${value}". Expected TRUE or FALSE.`,
			);
	}
}

function validateManifestEntry(
	candidate: unknown,
	rowNumber: number,
): ManifestEntry {
	const result = manifestEntrySchema.safeParse(candidate);

	if (!result.success) {
		const details = result.error.issues
			.map((issue) => {
				const path = issue.path.join(".");
				return `${path || "<entry>"}: ${issue.message}`;
			})
			.join("; ");

		throw new Error(`[manifest] Row ${rowNumber}: ${details}`);
	}

	return result.data;
}

export function parseManifestRow(row: ParsedTsvRow): ManifestEntry {
	const table = requiredField(row, "table");
	const gid = requiredField(row, "gid");
	const type = requiredField(row, "type");
	const headers = parseList(requiredField(row, "headers"), "headers");
	const isEnabled = parseBoolean(requiredField(row, "isEnabled"), "isEnabled");

	const base = {
		table,
		gid,
		headers,
		isEnabled,
	};

	let candidate: unknown;

	switch (type) {
		case "main":
			candidate = {
				...base,
				type,
				primaryKey: parseList(requiredField(row, "primaryKey"), "primaryKey"),
			};
			break;

		case "extension":
			candidate = {
				...base,
				type,
				primaryKey: parseList(requiredField(row, "primaryKey"), "primaryKey"),
				parent: requiredField(row, "parent"),
				relations: parseList(requiredField(row, "relations"), "relations"),
				cardinality: requiredField(row, "cardinality"),
			};
			break;

		case "i18n":
			candidate = {
				...base,
				type,
				primaryKey: parseList(requiredField(row, "primaryKey"), "primaryKey"),
				parent: requiredField(row, "parent"),
				relations: parseList(requiredField(row, "relations"), "relations"),
			};
			break;

		default:
			throw new Error(
				`[manifest] Row ${row.rowNumber}: unsupported table type "${type}".`,
			);
	}

	return validateManifestEntry(candidate, row.rowNumber);
}

export function parseManifest(parsed: ParsedTsv): ManifestEntry[] {
	return parsed.rows.map((row) => parseManifestRow(row));
}
