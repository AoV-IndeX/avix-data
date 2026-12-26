import { equipmentStatsSchema } from "../../../schemas/input/equipment/equipment-stats.schema.js";

import { stringCell } from "../cell-parsers.js";
import { buildStatsNormalization } from "../stats-normalization.js";

import type { NormalizationRules } from "../types.js";

export const equipmentStatsNormalization = {
	equipmentId: {
		column: "equipmentId",
		parse: stringCell,
	},
	...buildStatsNormalization(),
} satisfies NormalizationRules;

export const equipmentStatsTableDefinition = {
	schema: equipmentStatsSchema,
	normalization: equipmentStatsNormalization,
};
