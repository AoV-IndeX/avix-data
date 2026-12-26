import { STAT_KEYS } from "../../shared/index.js";
import { numberCell, optionalCell } from "./cell-parsers.js";
import type { NormalizationRule } from "./types.js";

export function buildStatsNormalization(): Record<string, NormalizationRule> {
	const rules: Record<string, NormalizationRule> = {};

	for (const key of STAT_KEYS) {
		rules[key] = {
			column: key,
			parse: optionalCell(numberCell),
			target: "stats",
		};
	}

	return rules;
}
