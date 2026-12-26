import { talentSchema } from "../../../schemas/input/talent/talent.schema.js";

import { numberCell, stringCell } from "../cell-parsers.js";

import type { NormalizationRules } from "../types.js";

export const talentNormalization = {
	talentId: {
		column: "talentId",
		parse: stringCell,
	},
	number: {
		column: "number",
		parse: numberCell,
	},
	cooldown: {
		column: "cooldown",
		parse: numberCell,
	},
	nameKey: {
		column: "nameKey",
		parse: stringCell,
	},
	descriptionKey: {
		column: "descriptionKey",
		parse: stringCell,
	},
	asset: {
		column: "asset",
		parse: stringCell,
	},
} satisfies NormalizationRules;

export const talentTableDefinition = {
	schema: talentSchema,
	normalization: talentNormalization,
};
