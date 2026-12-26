import { equipmentSchema } from "../../../schemas/input/equipment/equipment.schema.js";

import {
	booleanCell,
	jsonArrayCell,
	numberCell,
	stringCell,
} from "../cell-parsers.js";

import type { NormalizationRules } from "../types.js";

export const equipmentNormalization = {
	equipmentId: {
		column: "equipmentId",
		parse: stringCell,
	},
	categoryId: {
		column: "categoryId",
		parse: stringCell,
	},
	level: {
		column: "level",
		parse: numberCell,
	},
	number: {
		column: "number",
		parse: numberCell,
	},
	price: {
		column: "price",
		parse: numberCell,
	},
	recipe: {
		column: "recipe",
		parse: jsonArrayCell,
	},
	isActive: {
		column: "isActive",
		parse: booleanCell,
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

export const equipmentTableDefinition = {
	schema: equipmentSchema,
	normalization: equipmentNormalization,
};
