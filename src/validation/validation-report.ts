import type { TableValidationResult } from "./validate-table.js";

export function printValidationReport(results: TableValidationResult[]): void {
	const totalRows = results.reduce(
		(total, result) => total + result.rowCount,
		0,
	);

	const totalValid = results.reduce(
		(total, result) => total + result.validCount,
		0,
	);

	const totalInvalid = results.reduce(
		(total, result) => total + result.invalidCount,
		0,
	);

	console.log("\nAVIX SOURCE VALIDATION\n");

	for (const result of results) {
		const status = result.invalidCount === 0 ? "✓" : "✗";

		console.log(`${status} ${result.table}`);
		console.log(`  Rows: ${result.rowCount}`);
		console.log(`  Valid: ${result.validCount}`);
		console.log(`  Invalid: ${result.invalidCount}`);

		for (const issue of result.issues) {
			console.error(`  - ${issue.message}`);
		}

		console.log();
	}

	console.log("--------------------------------");
	console.log(`Tables: ${results.length}`);
	console.log(`Rows: ${totalRows}`);
	console.log(`Valid: ${totalValid}`);
	console.log(`Invalid: ${totalInvalid}`);
	console.log();

	console.log(
		totalInvalid === 0
			? "Source validation passed."
			: "Source validation failed.",
	);
}
