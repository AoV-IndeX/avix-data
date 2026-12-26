import { z } from "zod";

export const translationRowSchema = z
	.object({
		key: z.string().min(1),

		en: z.string().min(1),

		// optional locales
		vi: z.string().nullable().optional(),
	})
	.catchall(z.string().nullable());
