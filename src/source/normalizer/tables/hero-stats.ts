import { heroStatsSchema } from "../../../schemas/input/hero/hero-stats.schema.js";

import { stringCell } from "../cell-parsers.js";
import { buildStatsNormalization } from "../stats-normalization.js";

import type { NormalizationRules } from "../types.js";

export const heroStatsNormalization = {
	heroId: {
		column: "heroId",
		parse: stringCell,
	},
	...buildStatsNormalization(),
} satisfies NormalizationRules;

export const heroStatsTableDefinition = {
	schema: heroStatsSchema,
	normalization: heroStatsNormalization,
};
