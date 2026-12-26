import { type Domain, WORKBOOKS } from "../src/config/workbooks.js";
import { loadValidationSources } from "../src/validation/source-loader.js";
import { validateSourceTables } from "../src/validation/source-validator.js";
import { printValidationReport } from "../src/validation/validation-report.js";

const DOMAINS: readonly Domain[] = [
	"HERO",
	"EQUIPMENT",
	"ARCANA",
	"ENCHANTMENT",
	"TALENT",
];

async function main(): Promise<void> {
	const sources = await loadValidationSources({
		workbooks: DOMAINS.map((domain) => WORKBOOKS[domain]),
	});

	const results = await validateSourceTables(sources);

	printValidationReport(results);

	if (results.some((result) => result.invalidCount > 0)) {
		process.exitCode = 1;
	}
}

main().catch((error: unknown) => {
	console.error("[validate] Source validation could not complete:", error);

	process.exitCode = 1;
});
