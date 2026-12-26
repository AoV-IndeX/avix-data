import { arcanaStatsSchema } from "../../../schemas/input/arcana/arcana-stats.schema.js";

import { stringCell } from "../cell-parsers.js";
import { buildStatsNormalization } from "../stats-normalization.js";

import type { NormalizationRules } from "../types.js";

export const arcanaStatsNormalization = {
	arcanaId: {
		column: "arcanaId",
		parse: stringCell,
	},
	...buildStatsNormalization(),
} satisfies NormalizationRules;

export const arcanaStatsTableDefinition = {
	schema: arcanaStatsSchema,
	normalization: arcanaStatsNormalization,
};
