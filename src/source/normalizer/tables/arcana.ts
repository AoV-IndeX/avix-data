import { arcanaSchema } from "../../../schemas/input/arcana/arcana.schema.js";

import { stringCell } from "../cell-parsers.js";

import type { NormalizationRules } from "../types.js";

export const arcanaNormalization = {
	arcanaId: {
		column: "arcanaId",
		parse: stringCell,
	},
	colorId: {
		column: "colorId",
		parse: stringCell,
	},
	nameKey: {
		column: "nameKey",
		parse: stringCell,
	},
	asset: {
		column: "asset",
		parse: stringCell,
	},
} satisfies NormalizationRules;

export const arcanaTableDefinition = {
	schema: arcanaSchema,
	normalization: arcanaNormalization,
};
