import { EvalError } from "./eval-core.ts"
import { evaluate } from "./evaluator.ts"
import { formatValue } from "./format.ts"
import { ParseError } from "./parser-core.ts"
import { parse } from "./parser.ts"

// const input = "12.5 * 2026.10.12 - 22:44 / 8h30m"
const input = "(2026.10.12 - 2026.8.4) * 2.5"

console.log(`Input: "${input}"\n`)

const parsed = parse(input)

if (parsed instanceof ParseError) {
	const [start, end] = parsed.span
	const caretWidth = Math.max(1, end - start)
	console.error(`Parse Error: ${parsed.message}`)
	console.error(`  ${input}`)
	console.error(`  ${" ".repeat(start)}${"^".repeat(caretWidth)}`)
} else {
	const ran = evaluate(parsed)
	if (ran instanceof EvalError) {
		const [start, end] = ran.span
		const caretWidth = Math.max(1, end - start)
		console.error(`Eval Error: ${ran.message}`)
		console.error(`  ${input}`)
		console.error(`  ${" ".repeat(start)}${"^".repeat(caretWidth)}`)
	} else {
		console.log(`Answer: ${ran[1]} (${ran[0]})`)
		console.log(`Pretty: ${formatValue(ran)}`)
	}
}
