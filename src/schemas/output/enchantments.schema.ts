import { z } from "zod";

export const enchantmentOutputSchema = z.strictObject({
	enchantmentId: z.string().min(1),
	categoryId: z.enum(["veda", "lokheim", "afata", "leagueofhumans"]),
	level: z.number(),
	number: z.number(),
	usage: z.string().min(1, "Enchantment usage must not be empty"),
	name: z.string().min(1, "Enchantment name must not be empty"),
	description: z.string().min(1, "Enchantment description must not be empty"),
	asset: z.string().min(1, "Enchantment asset must not be empty"),
});

export const enchantmentsSchema = z.array(enchantmentOutputSchema);

export type EnchantmentOutput = z.infer<typeof enchantmentOutputSchema>;
export type Enchantments = z.infer<typeof enchantmentsSchema>;
