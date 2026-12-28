import { outputRegistry } from "../registry/output-registry.js";

type LocalizedDatasetLike = {
	locale: string;
	tables: ReadonlyMap<
		string,
		{
			rows: readonly unknown[];
		}
	>;
};

export type ValidatedArtifact = {
	table: string;
	fileName: string;
	data: unknown;
};

export type ValidatedOutputDataset = {
	locale: string;
	artifacts: ValidatedArtifact[];
};
function validateHeroOutput(data: unknown): string[] {
	const errors: string[] = [];

	if (!Array.isArray(data)) {
		return errors;
	}

	for (const [index, hero] of data.entries()) {
		if (typeof hero !== "object" || hero === null) {
			continue;
		}

		const { stats, statsGrowth } = hero as {
			stats?: unknown;
			statsGrowth?: unknown;
		};

		if ((stats === undefined) !== (statsGrowth === undefined)) {
			errors.push(
				`  ${index}.statsGrowth: Hero stats and statsGrowth must either both be present or both be absent.`,
			);
		}
	}

	return errors;
}
export function validateLocalizedDataset(
	dataset: LocalizedDatasetLike,
): ValidatedOutputDataset {
	const errors: string[] = [];
	const artifacts: ValidatedArtifact[] = [];

	for (const [table, entry] of Object.entries(outputRegistry)) {
		const localizedTable = dataset.tables.get(table);

		if (localizedTable === undefined) {
			errors.push(
				`[output-validator] Missing output table "${table}" for locale "${dataset.locale}".`,
			);
			continue;
		}

		const result = entry.schema.safeParse(localizedTable.rows);

		if (!result.success) {
			const issues = result.error.issues.map((issue) => {
				const path = issue.path.map(String).join(".");
				return `  ${path || "<root>"}: ${issue.message}`;
			});

			errors.push(
				`[output-validator] Invalid table "${table}" for locale "${dataset.locale}":\n${issues.join("\n")}`,
			);
			continue;
		}

		// ad hoc quality check for source on hero stats & statsGrowth
		if (table === "heroes") {
			const issues = validateHeroOutput(result.data);

			if (issues.length > 0) {
				errors.push(
					`[output-validator] Invalid table "${table}" for locale "${dataset.locale}":\n${issues.join("\n")}`,
				);
				continue;
			}
		}

		artifacts.push({
			table,
			fileName: entry.fileName,
			data: result.data,
		});
	}

	for (const table of dataset.tables.keys()) {
		if (!Object.hasOwn(outputRegistry, table)) {
			errors.push(
				`[output-validator] No output mapping registered for localized table "${table}".`,
			);
		}
	}

	if (errors.length > 0) {
		throw new Error(errors.join("\n\n"));
	}

	return {
		locale: dataset.locale,
		artifacts,
	};
}
