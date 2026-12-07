import { parse } from "./parser.ts"

const input = "12.5 * 2026.10.12 - 22:44 / 8h30m"

console.log(`Input: "${input}"\n`)

const result = parse(input)

if (result.ok) {
	console.dir(result.value, { depth: null, colors: true })
} else {
	const [start, end] = result.error.span
	const caretWidth = Math.max(1, end - start)
	
	console.error(`Parse Error: ${result.error.message}`)
	console.error(`  ${input}`)
	console.error(`  ${" ".repeat(start)}${"^".repeat(caretWidth)}`)
}
