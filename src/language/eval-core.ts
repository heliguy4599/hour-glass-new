import type { Span, ValueKinds } from "./tokenizer.ts"

export class EvalError extends Error {
	readonly span: Span

	constructor(message: string, span: Span) {
		super(message)
		this.span = span
	}
}

export type EvalValue = [ValueKinds, number]
