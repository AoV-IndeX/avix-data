import { LOCALES, type Locale } from "../config/locales.js";
import type {
	DatasetExtensions,
	DatasetStore,
	DatasetTable,
} from "./pipeline-store.js";

type TranslationMap = Map<string, Map<Locale, string>>;
type TranslationIndex = Map<string, TranslationMap>;
type RelationIndex = Map<string, Set<string>>;
type Row = Record<string, unknown>;

export type LocalizedDatasetTable = {
	manifest: Extract<DatasetTable["manifest"], { type: "main" }>;
	rows: Row[];
};

export type LocalizedDatasetStore = {
	locale: Locale;
	tables: Map<string, LocalizedDatasetTable>;
};

function getNonEmptyString(value: unknown, context: string): string {
	if (typeof value !== "string" || value.trim().length === 0) {
		throw new Error(`[localizer] Expected a non-empty string for ${context}.`);
	}

	return value;
}

function buildTranslationIndexes(dataset: DatasetStore): {
	translations: TranslationIndex;
	relations: RelationIndex;
} {
	const translations: TranslationIndex = new Map();
	const relations: RelationIndex = new Map();

	for (const [tableName, table] of dataset.tables) {
		const manifest = table.manifest;

		if (manifest.type !== "i18n") {
			continue;
		}

		const parentTranslations = translations.get(manifest.parent) ?? new Map();

		const parentRelations = relations.get(manifest.parent) ?? new Set();

		for (const relation of manifest.relations) {
			if (!relation.endsWith("Key")) {
				throw new Error(
					`[localizer] Relation "${relation}" in "${tableName}" ` +
						'must end with "Key".',
				);
			}

			parentRelations.add(relation);
		}

		for (const row of table.rows) {
			const key = getNonEmptyString(row.key, `"${tableName}".key`);

			if (parentTranslations.has(key)) {
				throw new Error(
					`[localizer] Duplicate translation key "${key}" ` +
						`for parent "${manifest.parent}".`,
				);
			}

			const localizedValues = new Map<Locale, string>();

			for (const locale of LOCALES) {
				const value = row[locale];

				if (value === undefined || value === null) {
					continue;
				}

				if (typeof value !== "string") {
					throw new Error(
						`[localizer] Invalid "${locale}" translation ` +
							`for key "${key}" in "${tableName}".`,
					);
				}

				if (value.trim().length > 0) {
					localizedValues.set(locale, value);
				}
			}

			parentTranslations.set(key, localizedValues);
		}

		translations.set(manifest.parent, parentTranslations);
		relations.set(manifest.parent, parentRelations);
	}

	return { translations, relations };
}

function resolveTranslation(
	key: string,
	locale: Locale,
	parent: string,
	translations: TranslationIndex,
): string {
	const parentTranslations = translations.get(parent);
	const localizedValues = parentTranslations?.get(key);

	if (localizedValues === undefined) {
		throw new Error(
			`[localizer] Translation key "${key}" was not found ` +
				`for parent "${parent}".`,
		);
	}

	const english = localizedValues.get("en");

	if (english === undefined) {
		throw new Error(
			`[localizer] English translation is missing for key "${key}" ` +
				`(parent "${parent}").`,
		);
	}

	return localizedValues.get(locale) ?? english;
}

function resolveValue(
	value: unknown,
	table: string,
	locale: Locale,
	translations: TranslationIndex,
	relations: RelationIndex,
	extensions: DatasetExtensions,
): unknown {
	if (Array.isArray(value)) {
		return value.map((item) =>
			resolveValue(item, table, locale, translations, relations, extensions),
		);
	}

	if (typeof value !== "object" || value === null) {
		return value;
	}

	const fields = relations.get(table) ?? new Set<string>();
	const entries = Object.entries(value);
	const resolved: Row = {};

	for (const [field, child] of entries) {
		if (fields.has(field)) {
			const key = getNonEmptyString(child, `"${table}" row field "${field}"`);

			const outputField = field.slice(0, -3);

			if (Object.hasOwn(value, outputField)) {
				throw new Error(
					`[localizer] Cannot resolve "${field}" because ` +
						`"${outputField}" already exists.`,
				);
			}

			resolved[outputField] = resolveTranslation(
				key,
				locale,
				table,
				translations,
			);

			continue;
		}

		if (field.endsWith("Omit")) {
			const outputField = field.slice(0, -4);

			if (
				Object.hasOwn(value, outputField) ||
				Object.hasOwn(resolved, outputField)
			) {
				throw new Error(
					`[localizer] Cannot resolve "${field}" because "${outputField}" already exists.`,
				);
			}

			if (child !== undefined && child !== "") {
				resolved[outputField] = child;
			}

			continue;
		}

		const childTable = extensions.get(table)?.get(field) ?? table;

		resolved[field] = resolveValue(
			child,
			childTable,
			locale,
			translations,
			relations,
			extensions,
		);
	}

	return resolved;
}

export function localizeDataset(
	dataset: DatasetStore,
	locale: Locale,
): LocalizedDatasetStore {
	if (!LOCALES.includes(locale)) {
		throw new Error(`[localizer] Unsupported locale "${locale}".`);
	}

	const { translations, relations } = buildTranslationIndexes(dataset);
	const tables: LocalizedDatasetStore["tables"] = new Map();

	for (const [tableName, table] of dataset.tables) {
		const manifest = table.manifest;

		if (manifest.type !== "main") {
			continue;
		}

		tables.set(tableName, {
			manifest,
			rows: table.rows.map((row) => {
				const resolved = resolveValue(
					row,
					tableName,
					locale,
					translations,
					relations,
					dataset.extensions,
				);

				if (
					typeof resolved !== "object" ||
					resolved === null ||
					Array.isArray(resolved)
				) {
					throw new Error(
						`[localizer] Expected an object while resolving ` +
							`"${tableName}".`,
					);
				}

				return Object.fromEntries(Object.entries(resolved));
			}),
		});
	}

	return { locale, tables };
}
