import { enchantmentSchema } from "../../../schemas/input/enchantment/enchantment.schema.js";

import { numberCell, stringCell } from "../cell-parsers.js";

import type { NormalizationRules } from "../types.js";

export const enchantmentNormalization = {
	enchantmentId: {
		column: "enchantmentId",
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
	nameKey: {
		column: "nameKey",
		parse: stringCell,
	},
	usageKey: {
		column: "usageKey",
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

export const enchantmentTableDefinition = {
	schema: enchantmentSchema,
	normalization: enchantmentNormalization,
};
