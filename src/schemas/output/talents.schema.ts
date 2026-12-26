import { z } from "zod";

export const talentOutputSchema = z.strictObject({
	talentId: z.string().min(1),
	number: z.number(),
	cooldown: z.number().positive(),
	name: z.string().min(1, "Talent name must not be empty"),
	description: z.string().min(1, "Talent description must not be empty"),
	asset: z.string().min(1, "Talent asset must not be empty"),
});

export const talentsSchema = z.array(talentOutputSchema);

export type TalentOutput = z.infer<typeof talentOutputSchema>;
export type Talents = z.infer<typeof talentsSchema>;
