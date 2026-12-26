import { z } from "zod";

export const enchantmentSchema = z.strictObject({
	enchantmentId: z.string().min(1, "Enchantment ID must not be empty"),
	categoryId: z.enum(["veda", "lokheim", "afata", "leagueofhumans"]),
	level: z.number(),
	number: z.number(),
	nameKey: z.string().min(1, "Enchantment name key must not be empty"),
	usageKey: z.string().min(1, "Enchantment usage key must not be empty"),
	descriptionKey: z
		.string()
		.min(1, "Enchantment description key must not be empty"),
	asset: z.string().min(1, "Enchantment asset must not be empty"),
});

export type Enchantment = z.infer<typeof enchantmentSchema>;
