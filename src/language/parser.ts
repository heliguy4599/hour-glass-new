import { lex } from "./tokenizer.ts"
import { mergeSpans, ParseError, TokenCursor, type Expr } from "./parser-core.ts"
import { resolveDate, resolveDuration, resolveTime } from "./literal-resolvers.ts"

export type Result<T> = { ok: true, value: T } | { ok: false, error: ParseError }

export const parse = (input: string): Result<Expr> => {
	const cursor = new TokenCursor(lex(input))
	try {
		const expr = parseExpression(cursor)
		cursor.expect("EOF", "Unexpected trailing input")
		return { ok: true, value: expr }
	} catch (error) {
		if (error instanceof ParseError) return { ok: false, error }
		throw error
	}
}

const parseExpression = (cursor: TokenCursor): Expr => parseAdditive(cursor)

const parseAdditive = (cursor: TokenCursor): Expr => {
	let left = parseMultiplicative(cursor)
	while (true) {
		const opToken = cursor.match("Add") ?? cursor.match("Sub")
		if (!opToken) break
		const right = parseMultiplicative(cursor)
		left = {
			kind: "BinaryOp",
			span: mergeSpans(left.span, right.span),
			op: opToken.kind,
			left,
			right,
		}
	}
	return left
}

const parseMultiplicative = (cursor: TokenCursor): Expr => {
	let left = parseUnary(cursor)
	while (true) {
		const opToken = cursor.match("Mul") ?? cursor.match("Div")
		if (!opToken) break
		const right = parseUnary(cursor)
		left = {
			kind: "BinaryOp",
			span: mergeSpans(left.span, right.span),
			op: opToken.kind,
			left,
			right,
		}
	}
	return left
}

const parseUnary = (cursor: TokenCursor): Expr => {
	const opToken = cursor.match("Sub") ?? cursor.match("Add")
	if (opToken) {
		const expr = parseUnary(cursor)
		return {
			kind: "UnaryOp",
			span: mergeSpans(opToken.span, expr.span),
			op: opToken.kind,
			expr,
		}
	}
	return parsePrimary(cursor)
}

const parsePrimary = (cursor: TokenCursor): Expr => {
	const token = cursor.peek()
	switch (token.kind) {
		case "Number": {
			cursor.advance()
			return { kind: "Literal", span: token.span, valKind: "Number", value: token.value }
		}
		case "Date": {
			cursor.advance()
			return {
				kind: "Literal",
				span: token.span,
				valKind: "Date",
				value: resolveDate(token),
			}
		}
		case "Time": {
			cursor.advance()
			return {
				kind: "Literal",
				span: token.span,
				valKind: "Time",
				value: resolveTime(token),
			}
		}
		case "Duration": {
			cursor.advance()
			return {
				kind: "Literal",
				span: token.span,
				valKind: "Duration",
				value: resolveDuration(token),
			}
		}
		case "LParen": {
			const open = cursor.advance()
			const expr = parseExpression(cursor)
			const close = cursor.expect("RParen", "Expected closing ')'")
			return {
				kind: "Group",
				span: mergeSpans(open.span, close.span),
				expr,
			}
		}
		case "Invalid": throw new ParseError("Invalid token", token.span)
		case "EOF": throw new ParseError("Unexpected end of input", token.span)
		default: throw new ParseError(`Unexpected token "${token.kind}"`, token.span)
	}
}
