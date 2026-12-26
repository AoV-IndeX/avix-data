import { z } from "zod";
import { statsSchema } from "../../shared/index.js";

export const equipmentPassiveOutputSchema = z.strictObject({
	passiveId: z.string().min(1),
	index: z.number(),
	name: z.string().min(1),
	description: z.string().min(1),
	uniqueGroup: z.string().min(1).optional(),
	cooldown: z.number().optional(),
});

export const equipmentOutputSchema = z.strictObject({
	equipmentId: z.string().min(1),
	categoryId: z.enum([
		"attack",
		"magic",
		"defense",
		"movement",
		"jungling",
		"support",
	]),
	level: z.number(),
	number: z.number(),
	price: z.number(),
	isActive: z.boolean(),
	recipe: z.array(z.string().min(1)),
	name: z.string().min(1),
	asset: z.string().min(1),
	stats: statsSchema,
	passives: z.array(equipmentPassiveOutputSchema),
});

export const equipmentsSchema = z.array(equipmentOutputSchema);

export type EquipmentOutput = z.infer<typeof equipmentOutputSchema>;
export type EquipmentPassiveOutput = z.infer<
	typeof equipmentPassiveOutputSchema
>;
export type Equipments = z.infer<typeof equipmentsSchema>;
