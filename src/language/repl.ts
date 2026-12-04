// @ts-expect-error Node built-in module (no @types/node installed)
import * as readline from "node:readline/promises"
// @ts-expect-error Node built-in module (no @types/node installed)
import { stdin, stdout } from "node:process"
import { lex } from "./main.ts"

const rl = readline.createInterface({ stdin, stdout })

console.log('Tokenizer REPL — enter an expression (or "exit" to quit)\n')

while (true) {
	const line = await rl.question("> ")
	if (line.trim().toLowerCase() === "exit") break
	const tokens = [...lex(line)]
	const summary = (tokens
		.filter((t) => t.kind !== "Whitespace" && t.kind !== "EOF")
		.map((t) => `${t.kind}(${JSON.stringify(t.lexeme)})`)
		.join(" ")
	)
	console.log("Stream :", summary || "(empty)")
	console.table(tokens)
}

rl.close()
