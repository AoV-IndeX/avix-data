import { equipmentPassivesSchema } from "../../../schemas/input/equipment/equipment-passives.schema.js";

import { numberCell, optionalCell, stringCell } from "../cell-parsers.js";

import type { NormalizationRules } from "../types.js";

export const equipmentPassivesNormalization = {
	passiveId: {
		column: "passiveId",
		parse: stringCell,
	},
	equipmentId: {
		column: "equipmentId",
		parse: stringCell,
	},
	index: {
		column: "index",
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
	cooldownOmit: {
		column: "cooldownOmit",
		parse: optionalCell(numberCell),
	},
	uniqueGroupOmit: {
		column: "uniqueGroupOmit",
		parse: optionalCell(stringCell),
	},
} satisfies NormalizationRules;

export const equipmentPassivesTableDefinition = {
	schema: equipmentPassivesSchema,
	normalization: equipmentPassivesNormalization,
};
