import { z } from "zod";

export const equipmentPassivesSchema = z.strictObject({
	passiveId: z.string().min(1, "Passive ID must not be empty"),
	equipmentId: z.string().min(1, "Equipment ID must not be empty"),
	index: z.number(),
	nameKey: z
		.string()
		.min(
			1,
			"Equipment Passive name key must not be empty. Hint: Normalization rule is 'Unique Passive' for passives without explicit name",
		),
	descriptionKey: z
		.string()
		.min(1, "Equipment Passive description key must not be empty"),
	cooldownOmit: z.number().optional(),
	uniqueGroupOmit: z.string().optional(),
});

export type EquipmentPassives = z.infer<typeof equipmentPassivesSchema>;
