import { LOCALES } from "../../../config/locales.js";
import { translationRowSchema } from "../../../schemas/input/i18n/translation.schema.js";
import { optionalCell, stringCell } from "../cell-parsers.js";

import type { NormalizationRules } from "../types.js";

export const translationNormalization = {
	key: {
		column: "key",
		parse: stringCell,
	},
	en: {
		column: "en",
		parse: stringCell,
	},
	...Object.fromEntries(
		LOCALES.filter((locale) => locale !== "en").map((locale) => [
			locale,
			{
				column: locale,
				parse: optionalCell(stringCell),
			},
		]),
	),
} satisfies NormalizationRules;

export const translationTableDefinition = {
	schema: translationRowSchema,
	normalization: translationNormalization,
};
