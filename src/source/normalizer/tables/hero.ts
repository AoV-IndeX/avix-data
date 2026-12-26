import { heroSchema } from "../../../schemas/input/hero/hero.schema.js";

import { jsonArrayCell, stringCell } from "../cell-parsers.js";

import type { NormalizationRules } from "../types.js";

export const heroNormalization = {
	heroId: {
		column: "heroId",
		parse: stringCell,
	},
	roleIds: {
		column: "roleIds",
		parse: jsonArrayCell,
	},
	laneIds: {
		column: "laneIds",
		parse: jsonArrayCell,
	},
	nameKey: {
		column: "nameKey",
		parse: stringCell,
	},
	assetAvatar: {
		column: "assetAvatar",
		parse: stringCell,
	},
	assetSplash: {
		column: "assetSplash",
		parse: stringCell,
	},
} satisfies NormalizationRules;

export const heroTableDefinition = {
	schema: heroSchema,
	normalization: heroNormalization,
};
