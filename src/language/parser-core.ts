import { type UnaryOpKinds, type OpKinds, type ValueKinds, type Span, type Token, type TokenKinds, lex, opSymbol } from "./tokenizer.ts"

export const ExprKinds = ["UnaryOp", "BinaryOp", "Group", "Literal"] as const
export type ExprKinds = typeof ExprKinds[number]

export type UnaryOp = {
	kind: "UnaryOp",
	span: Span,
	op: UnaryOpKinds,
	expr: Expr,
}
export type BinaryOp = {
	kind: "BinaryOp",
	span: Span,
	op: OpKinds,
	left: Expr,
	right: Expr,
}
export type GroupExpr = {
	kind: "Group",
	span: Span,
	expr: Expr,
}
export type Literal = {
	kind: "Literal",
	span: Span,
	valKind: ValueKinds,
	value: number,
}
export type Expr<K extends ExprKinds = ExprKinds> = (
	K extends "UnaryOp" ? UnaryOp :
	K extends "BinaryOp" ? BinaryOp :
	K extends "Group" ? GroupExpr :
	K extends "Literal" ? Literal :
	never
)

export class ParseError extends Error {
	readonly span: Span

	constructor(message: string, span: Span) {
		super(message)
		this.span = span
	}
}

export const mergeSpans = (start: Span, end: Span): Span => [start[0], end[1]]

export class TokenCursor {
	#current: Token
	readonly #tokens: Iterator<Token>
	readonly #input: string

	constructor(input: string) {
		this.#input = input
		this.#tokens = lex(input)
		this.#current = this.#readNext()
	}

	#readNext(): Token {
		const result = this.#tokens.next()
		const end = this.#input.length
		return result.done ? { kind: "EOF", span: [end, end] } : result.value
	}

	describe(token: Token): string {
		switch (token.kind) {
			case "EOF": return "end of input"
			case "Add":
			case "Sub":
			case "Mul":
			case "Div": return `"${opSymbol[token.kind]}"`
		}
		return `"${this.#input.slice(token.span[0], token.span[1])}"`
	}

	peek() {
		return this.#current
	}

	at<K extends TokenKinds>(kind: K): this is { peek(): Token<K> } {
		return this.#current.kind === kind
	}

	advance() {
		const prev = this.#current
		if (prev.kind !== "EOF") {
			this.#current = this.#readNext()
		}
		return prev
	}

	match<K extends TokenKinds>(kind: K): Token<K> | null {
		return this.#current.kind === kind ? this.advance() as Token<K> : null
	}

	expect<K extends TokenKinds>(kind: K, message?: string): Token<K> {
		if (this.#current.kind === kind) return this.advance() as Token<K>
		throw new ParseError(this.#current.kind === "Invalid"
			? `Unrecognized ${this.describe(this.#current)}`
			: (message ?? `Expected ${kind}, got ${this.describe(this.#current)}`),
			this.#current.span,
		)
	}
}
