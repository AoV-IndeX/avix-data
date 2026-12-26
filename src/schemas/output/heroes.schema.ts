import { z } from "zod";
import { statsSchema } from "../../shared/index.js";

const roleIdSchema = z.enum([
	"warrior",
	"mage",
	"assassin",
	"tank",
	"marksman",
	"support",
]);

const laneIdSchema = z.enum(["slayer", "jungle", "mid", "dragon", "roam"]);

export const heroOutputSchema = z
	.strictObject({
		heroId: z.string().min(1, "Hero ID must not be empty"),
		roleIds: z.array(roleIdSchema).max(2),
		laneIds: z.array(laneIdSchema).max(3),
		name: z.string().min(1, "Hero name must not be empty"),
		assetAvatar: z.string().min(1, "Hero avatar asset must not be empty"),
		assetSplash: z.string().min(1, "Hero splash asset must not be empty"),
		stats: statsSchema.optional(),
		statsGrowth: statsSchema.optional(),
		// skills
	})
	.refine(
		({ stats, statsGrowth }) =>
			(stats === undefined) === (statsGrowth === undefined),
		{
			message:
				"Hero stats and statsGrowth must either both be present or both be absent",
			path: ["statsGrowth"],
		},
	);

export const heroesSchema = z.array(heroOutputSchema);

export type HeroOutput = z.infer<typeof heroOutputSchema>;
export type Heroes = z.infer<typeof heroesSchema>;
