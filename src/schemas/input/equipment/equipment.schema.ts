import { z } from "zod";

export const equipmentSchema = z.strictObject({
	equipmentId: z.string().min(1, "Equipment ID must not be empty"),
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
	recipe: z
		.array(z.string().min(1))
		.max(
			2,
			"Equipment recipe 'should' contain at most 02 components. Recheck input.",
		),
	isActive: z.boolean(),
	nameKey: z.string().min(1, "Equipment name key must not be empty"),
	asset: z.string().min(1, "Equipment asset must not be empty"),
});

export type Equipment = z.infer<typeof equipmentSchema>;
