type UnaryOpKinds = "Add" | "Subtract"
type OpKinds = UnaryOpKinds | "Multiply" | "Divide"
type ValTypes = "Number" | "Date" | "Time" | "Duration"


// === [ Tokenizer ] ===

type MetaTokens = "LParen" | "RParen" | "Whitespace" | "Invalid" | "EOF"
type TokenKinds = OpKinds | MetaTokens | ValTypes

type Matchable = Exclude<TokenKinds, "Invalid" | "EOF">

type Token<K extends TokenKinds = TokenKinds> = (K extends K
	? Readonly<{
		kind: K
		startsAt: number
		endsAt: number
		lexeme: string
	}>
	: never
)

const patterns: Record<Matchable, string> = {
	Whitespace: String.raw`\s+`,
	LParen: String.raw`\(`,
	RParen: String.raw`\)`,
	Add: String.raw`\+`,
	Subtract: String.raw`[−-]`,
	Multiply: String.raw`[×*]`,
	Divide: String.raw`[÷/]`,
	Date: String.raw`\d+(?:\.\d+){2,}\b`,
	Duration: String.raw`(?:(?:\d+(?:\.\d+)?|\.\d+)[dhms])+\b`,
	Time: String.raw`\d+(?::\d+){1,2}(?:\s?[ap]m)?\b`,
	Number: String.raw`(?:\d+(?:\.\d+)?|\.\d+)\b`,
}

const matchKinds = Object.keys(patterns) as Matchable[]

const masterRegex = new RegExp(
	matchKinds.map((kind) => `(?<${kind}>${patterns[kind]})`).join("|"),
	"yi"
)

function* lex(input: string): IterableIterator<Token> {
	let index = 0
	let invalidStart: number | null = null

	while (index < input.length) {
		masterRegex.lastIndex = index
		const match = masterRegex.exec(input)

		if (!match || !match.groups) {
			invalidStart ??= index
			const charLen = (input.codePointAt(index) ?? 0) > 0xffff ? 2 : 1
			index += charLen
			continue
		}

		if (invalidStart !== null) {
			yield {
				kind: "Invalid",
				startsAt: invalidStart,
				endsAt: index,
				lexeme: input.slice(invalidStart, index),
			}
			invalidStart = null
		}

		const lexeme = match[0]
		const endsAt = index + lexeme.length

		let kind: TokenKinds = "Invalid"
		for (const k of matchKinds) {
			if (match.groups[k] === undefined) continue
			kind = k
			break
		}

		yield { kind, startsAt: index, endsAt, lexeme }
		index = endsAt
	}

	if (invalidStart !== null) yield {
		kind: "Invalid",
		startsAt: invalidStart,
		endsAt: input.length,
		lexeme: input.slice(invalidStart),
	}

	yield { kind: "EOF", startsAt: input.length, endsAt: input.length, lexeme: "" }
}


// === [ Parser Core ] ===

class ParseError extends Error {
	readonly token: Token

	constructor(message: string, token: Token) {
		super(message)
		this.name = "ParseError"
		this.token = token
	}
}

class TokenCursor {
	private readonly iter: Iterator<Token>
	private readonly buffer: Token[] = []
	private eofToken: Token<"EOF"> | null = null

	constructor(input: string | Iterable<Token>) {
		const source = typeof input === "string" ? lex(input) : input
		this.iter = source[Symbol.iterator]()
	}

	peek(offset = 0): Token {
		while (this.buffer.length <= offset) {
			if (this.eofToken) return this.eofToken
			const next = this.iter.next()
			if (next.done) {
				const lastEnd = this.buffer.at(-1)?.endsAt ?? 0
				this.eofToken = { kind: "EOF", startsAt: lastEnd, endsAt: lastEnd, lexeme: "" }
				return this.eofToken
			}
			if (next.value.kind === "Whitespace") continue
			if (next.value.kind === "EOF") {
				this.eofToken = next.value as Token<"EOF">
				return this.eofToken
			}
			this.buffer.push(next.value)
		}
		return this.buffer[offset]!
	}

	get isAtEnd(): boolean {
		return this.peek().kind === "EOF"
	}

	advance(): Token {
		const current = this.peek()
		if (current.kind != "EOF") {
			this.buffer.shift()
		}
		return current
	}

	check<K extends TokenKinds>(...kinds: K[]): boolean {
		return (kinds as TokenKinds[]).includes(this.peek().kind)
	}

	match<K extends TokenKinds>(...kinds: K[]): Token<K> | null {
		if (!this.check(...kinds)) return null
		return this.advance() as Token<K>
	}

	expect<const K extends TokenKinds>(...kinds: K[]): Token<K> {
		const token = this.match(...kinds)
		if (token) return token
		const found = this.peek()
		const expected = kinds.length === 1 ? kinds[0] : `one of [${kinds.join(", ")}]`
		const actual = found.kind === "EOF" ? "end of input" : `${found.kind} (${JSON.stringify(found.lexeme)})`
		throw new ParseError(`Expected ${expected}, got ${actual}`, found)
	}
}


// === [ AST ] ===

abstract class Node {
	readonly startsAt: number
	readonly endsAt: number

	constructor(startsAt: number, endsAt: number) {
		this.startsAt = startsAt
		this.endsAt = endsAt
	}
}

class ValueNode<T extends ValTypes> extends Node {
	readonly type: T
	readonly value: number

	constructor(type: T, value: number, startsAt: number, endsAt: number) {
		super(startsAt, endsAt)
		this.type = type
		this.value = value
	}
}

type ExprNode = ValueNode<ValTypes> | UnaryNode<UnaryOpKinds> | BinaryNode<OpKinds>

class UnaryNode<K extends UnaryOpKinds> extends Node {
	readonly kind: K
	readonly value: ExprNode

	constructor(kind: K, value: ExprNode, startsAt: number, endsAt: number) {
		super(startsAt, endsAt)
		this.kind = kind
		this.value = value
	}
}

class BinaryNode<K extends OpKinds> extends Node {
	readonly kind: K
	readonly left: ExprNode
	readonly right: ExprNode

	constructor(kind: K, left: ExprNode, right: ExprNode, startsAt: number, endsAt: number) {
		super(startsAt, endsAt)
		this.kind = kind
		this.left = left
		this.right = right
	}
}


// === [ Parser ] ===

const S_PER_MINUTE = 60
const S_PER_HOUR = 60 * S_PER_MINUTE
const S_PER_DAY = 24 * S_PER_HOUR
const UNIT_MS: Record<string, number> = {
	d: S_PER_DAY,
	h: S_PER_HOUR,
	m: S_PER_MINUTE,
	s: 60,
}

function parse(input: string) {
	const cursor = new TokenCursor(input)

	function parseExpression(): ExprNode {
		let left = parseTerm()
		let op: Token<UnaryOpKinds> | null
		while ((op = cursor.match("Add", "Subtract"))) {
			const right = parseTerm()
			left = new BinaryNode(op.kind, left, right, left.startsAt, right.endsAt)
		}
		return left
	}

	function parseTerm(): ExprNode {
		let left = parseUnary()
		let op: Token<"Multiply" | "Divide"> | null
		while ((op = cursor.match("Multiply", "Divide"))) {
			const right = parseUnary()
			left = new BinaryNode(op.kind, left, right, left.startsAt, right.endsAt)
		}
		return left
	}

	function parseUnary(): ExprNode {
		const op = cursor.match("Add", "Subtract")
		if (op) {
			const operand = parseUnary()
			return new UnaryNode(op.kind, operand, op.startsAt, operand.endsAt)
		}
		return parsePrimary()
	}

	function parsePrimary(): ExprNode {
		const lparen = cursor.match("LParen")
		if (lparen) {
			const expr = parseExpression()
			cursor.expect("RParen")
			return expr
		}
		const token = cursor.expect("Number", "Date", "Time", "Duration")
		switch (token.kind) {
			case "Time": return parseTime(token)
			case "Date": return parseDate(token)
			case "Duration": return parseDuration(token)
			case "Number": return parseNumber(token)
		}
	}

	function parseNumber(token: Token<"Number">): ValueNode<"Number"> {
		const value = Number(token.lexeme)
		if (!Number.isFinite(value)) throw new ParseError(`Invalid number ${JSON.stringify(token.lexeme)}`, token)
		return new ValueNode("Number", value, token.startsAt, token.endsAt)
	}

	function parseTime(token: Token<"Time">): ValueNode<"Time"> {
		const fail = (): never => { throw new ParseError(`Invalid time ${JSON.stringify(token.lexeme)}`, token) }

		let str = token.lexeme
		let suffix: string | undefined
		const AMPM = str.slice(-2).match(/(am|pm)/i)
		if (AMPM) {
			suffix = AMPM[0].toLowerCase() === "am" ? "AM" : "PM"
			str = str.slice(0, -2)
		}

		const parts = str.split(":")
		if (parse.length < 2 || parts.length > 3) fail()

		const checkNum = (num: number, max: number): boolean => Number.isInteger(num) && num <= max

		const hours = Number(parts[0])
		const minutes = Number(parts[1])
		const seconds = Number(parts.at(2) ?? "0")

		if (!checkNum(hours, 23) || !checkNum(minutes, 59) || !checkNum(seconds, 59)) fail()
		if (suffix && hours > 12) fail()

		return new ValueNode(
			"Time",
			// Seconds from midnight
			((suffix === "PM" ? hours + 12 : hours) * S_PER_HOUR) + (minutes * S_PER_MINUTE) + seconds,
			token.startsAt,
			token.endsAt,
		)
	}

	const root = parseExpression()
	cursor.expect("EOF")
	return root
}
