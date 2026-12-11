export const MetaKinds = [
	"EOF",
	"Whitespace",
	"Invalid",
	"LParen",
	"RParen",
] as const
export type MetaKinds = typeof MetaKinds[number]

export const UnaryOpKinds = [
	"Add",
	"Sub",
] as const
export type UnaryOpKinds = typeof UnaryOpKinds[number]

export const OpKinds = [
	...UnaryOpKinds,
	"Mul",
	"Div",
] as const
export type OpKinds = typeof OpKinds[number]

export const ValueKinds = [
	"Number",
	"Date",
	"Time",
	"Duration",
] as const
export type ValueKinds = typeof ValueKinds[number]

export const TokenKinds = [...MetaKinds, ...OpKinds, ...ValueKinds] as const
export type TokenKinds = typeof TokenKinds[number]

export type Span = [start: number, end: number]

export const DurationSuffix = ["ms", "s", "m", "h", "d"] as const
export type DurationSuffix = typeof DurationSuffix[number]

export type Token<K extends TokenKinds = TokenKinds> = (
	K extends MetaKinds | OpKinds ? { kind: K, span: Span } :
	K extends "Number" ? { kind: K, span: Span, value: number } :
	K extends "Date" ? { kind: K, span: Span, year: number, month: number, day: number } :
	K extends "Time" ? { kind: K, span: Span, hour: number, minute: number, second: number, suffix?: "am" | "pm" } :
	K extends "Duration" ? { kind: K, span: Span, parts: [multiplier: number, suffix: DurationSuffix][] } :
	never
)

export const opSymbol: Record<OpKinds, string> = {
	Add: "+",
	Sub: "-",
	Mul: "*",
	Div: "/",
}


const numRegex = /\d+(?:\.\d+)?(?![.\d])/y
export const lexNumber = (at: number, input: string): Token<"Number"> | null => {
	numRegex.lastIndex = at
	const match = numRegex.exec(input)
	if (!match) return null
	return { kind: "Number", span: [at, numRegex.lastIndex], value: Number(match[0]) }
}


const dateRegex = /(?<year>\d+)\.(?<month>\d+)\.(?<day>\d+)(?![.\d])/y
export const lexDate = (at: number, input: string): Token<"Date"> | null => {
	dateRegex.lastIndex = at
	const groups = dateRegex.exec(input)?.groups
	if (!groups) return null
	const year = Number(groups.year)
	const month = Number(groups.month)
	const day = Number(groups.day)
	return { kind: "Date", span: [at, dateRegex.lastIndex], year, month, day }
}

const timeRegex = /(?<hour>\d+):(?<minute>\d+)(?::(?<second>\d+)(?:\.(?<fraction>\d+))?)?(?<suffix>am|pm)?(?![:.\d])/iy
export const lexTime = (at: number, input: string): Token<"Time"> | null => {
	timeRegex.lastIndex = at
	const groups = timeRegex.exec(input)?.groups
	if (!groups) return null
	const hour = Number(groups.hour)
	const minute = Number(groups.minute)
	const second = (groups.second ? Number(groups.second) : 0) + (groups.fraction ? Number(`0.${groups.fraction}`) : 0)
	const rawSuffix = groups.suffix?.toLowerCase();
	const suffix = rawSuffix === "am" || rawSuffix === "pm" ? rawSuffix : undefined
	return { kind: "Time", span: [at, timeRegex.lastIndex], hour, minute, second, suffix }
}

const durationSuffixPattern = DurationSuffix.toSorted((a, b) => b.length - a.length).join("|")
const durationSpanRegex = new RegExp(`(?:\\d+(?:\\.\\d+)?(?:${durationSuffixPattern}))+(?![.\\da-zA-Z])`, "iy")
export const lexDuration = (at: number, input: string): Token<"Duration"> | null => {
	durationSpanRegex.lastIndex = at
	const fullMatch = durationSpanRegex.exec(input)
	if (!fullMatch) return null

	const raw = fullMatch[0]
	const parts: [multiplier: number, suffix: DurationSuffix][] = []

	numRegex.lastIndex = 0
	let numMatch: RegExpExecArray | null
	while ((numMatch = numRegex.exec(raw)) !== null) {
		const isMs = raw[numRegex.lastIndex]?.toLowerCase() === "m" && raw[numRegex.lastIndex + 1]?.toLowerCase() === "s"
		const len = isMs ? 2 : 1
		const suffix = raw.slice(numRegex.lastIndex, numRegex.lastIndex + len).toLowerCase() as DurationSuffix
		parts.push([Number(numMatch[0]), suffix])
		numRegex.lastIndex += len
	}

	return { kind: "Duration", span: [at, durationSpanRegex.lastIndex], parts }
}

export const lexNumericLiteral = (at: number, input: string): Token<ValueKinds> | null => (
	lexDate(at, input) ??
	lexTime(at, input) ??
	lexDuration(at, input) ??
	lexNumber(at, input)
)


const whitespaceRegex = /\s+/y

const singleCharTokens: Record<string, "LParen" | "RParen" | OpKinds> = {
	"(": "LParen",
	")": "RParen",
	"+": "Add",
	"-": "Sub",
	"−": "Sub",
	"*": "Mul",
	"×": "Mul",
	"/": "Div",
	"÷": "Div",
}

function* lexRaw(input: string): Generator<Token, void, unknown> {
	let at = 0
	while (at < input.length) {
		whitespaceRegex.lastIndex = at
		if (whitespaceRegex.exec(input)) {
			const end = whitespaceRegex.lastIndex
			yield { kind: "Whitespace", span: [at, end] }
			at = end
			continue
		}

		const char = input[at]!
		const singleKind = singleCharTokens[char]
		if (singleKind !== undefined) {
			yield { kind: singleKind, span: [at, at + 1] }
			at += 1
			continue
		}

		if (char >= "0" && char <= "9") {
			const valueToken = lexNumericLiteral(at, input)
			if (valueToken) {
				yield valueToken
				at = valueToken.span[1]
				continue
			}
		}

		yield { kind: "Invalid", span: [at, at + 1] }
		at += 1
	}

	yield { kind: "EOF", span: [at, at] }
}

export function* lex(input: string, skipWhitespace = true): Generator<Token, void, unknown> {
	let invalidSpan: Span | undefined
	for (const token of lexRaw(input)) {
		if (token.kind === "Invalid") {
			if (invalidSpan) {
				invalidSpan[1] = token.span[1]
			} else {
				invalidSpan = [token.span[0], token.span[1]]
			}
			continue
		}
		if (invalidSpan) {
			yield { kind: "Invalid", span: invalidSpan }
			invalidSpan = undefined
		}
		if (skipWhitespace && token.kind === "Whitespace") continue
		yield token
	}
	if (invalidSpan) yield { kind: "Invalid", span: invalidSpan }
}
