import { mergeSpans, ParseError, TokenCursor, type Expr } from "./parser-core.ts"
import { resolveDate, resolveDuration, resolveTime } from "./literal-resolvers.ts"

const cannotFollowValue = (cursor: TokenCursor): ParseError => {
	const token = cursor.peek()
	const { span } = token
	switch (token.kind) {
		case "Invalid": return new ParseError(`Unrecognized ${cursor.describe(token)}`, span)
		case "RParen": return new ParseError(`Unmatched ")"`, span)
	}
	return new ParseError(`Missing operator before ${cursor.describe(token)}`, span)
}

export const parse = (input: string): Expr | ParseError => {
	const cursor = new TokenCursor(input)
	try {
		const expr = parseExpression(cursor)
		if (!cursor.at("EOF")) throw cannotFollowValue(cursor)
		return expr
	} catch (error) {
		if (error instanceof ParseError) return error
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
			const empty = cursor.match("RParen")
			if (empty) throw new ParseError("Empty parenthesis", mergeSpans(open.span, empty.span))
			const expr = parseExpression(cursor)
			if (cursor.at("EOF")) throw new ParseError(`Missing ")"`, open.span)
			const close = cursor.match("RParen")
			if (!close) throw cannotFollowValue(cursor)
			return { kind: "Group", span: mergeSpans(open.span, close.span), expr }
		}
		case "Invalid": throw new ParseError(`Unrecognized ${cursor.describe(token)}`, token.span)
		case "EOF": throw new ParseError("Expression is incomplete", token.span)
		default: throw new ParseError(`Missing value before ${cursor.describe(token)}`, token.span)
	}
}
