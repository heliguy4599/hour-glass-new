import type { UnaryOpKinds, OpKinds, ValueKinds, Span, Token, TokenKinds } from "./tokenizer.ts"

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

	constructor(tokens: Iterator<Token>) {
		this.#tokens = tokens
		this.#current = this.#readNext()
	}

	#readNext(): Token {
		const result = this.#tokens.next()
		return result.done ? { kind: "EOF", span: [0, 0] } : result.value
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
			? "Unexpected invalid token"
			: (message ?? `Expected ${kind}, got ${this.#current.kind}`),
			this.#current.span,
		)
	}
}
