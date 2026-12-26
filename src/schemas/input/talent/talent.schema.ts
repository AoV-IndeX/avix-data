import { z } from "zod";

export const talentSchema = z.strictObject({
	talentId: z.string().min(1, "Talent ID must not be empty"),
	number: z.number(),
	cooldown: z.number().positive(),
	nameKey: z.string().min(1, "Talent name key must not be empty"),
	descriptionKey: z.string().min(1, "Talent description key must not be empty"),
	asset: z.string().min(1, "Talent asset must not be empty"),
});

export type Talent = z.infer<typeof talentSchema>;
