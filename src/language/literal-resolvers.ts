import { DurationSuffix, type Token } from "./tokenizer.ts"
import { ParseError } from "./parser-core.ts"

export const MS_PER_SECOND = 1_000
export const MS_PER_MINUTE = 60_000
export const MS_PER_HOUR = 3_600_000
export const MS_PER_DAY = 86_400_000

export const resolveTime = (token: Token<"Time">): number => {
	const { span, hour, minute, second, suffix } = token
	if (minute > 59) throw new ParseError(
		`Invalid minute "${minute}" (minutes must be between 0 and 59)`,
		span,
	)
	if (second >= 60) throw new ParseError(
		`Invalid second "${second}" (seconds must be between 0 and 59.999...)`,
		span,
	)
	let hour24 = hour
	if (suffix) {
		if (hour < 1 || hour > 12) throw new ParseError(
			`Invalid 12-hour time hour "${hour}${suffix}" (hours must be between 1 and 12 in 12-hour times)`,
			span,
		)
		if (suffix === "am") {
			hour24 = hour === 12 ? 0 : hour
		} else {
			hour24 = hour === 12 ? 12 : hour + 12
		}
	} else if (hour > 23) {
		throw new ParseError(
			`Invalud 24-hour time hour "${hour}" (hours must be between 0 and 23 in 24-hour times)`,
			span,
		)
	}
	return (
		hour24 * MS_PER_HOUR +
		minute * MS_PER_MINUTE +
		Math.round(second * MS_PER_SECOND)
	)
}


const durationSuffixInfo: Record<DurationSuffix, { rank: number; ms: number }> = {
	d: { rank: 0, ms: MS_PER_DAY },
	h: { rank: 1, ms: MS_PER_HOUR },
	m: { rank: 2, ms: MS_PER_MINUTE },
	s: { rank: 3, ms: MS_PER_SECOND },
	ms: { rank: 4, ms: 1 },
}

export const resolveDuration = (token: Token<"Duration">): number => {
	let lastRank = -1
	let totalMs = 0
	for (const [multiplier, suffix] of token.parts) {
		const { rank, ms } = durationSuffixInfo[suffix]
		if (rank === lastRank) throw new ParseError(
			`Duplicate duration unit "${suffix}"`,
			token.span,
		)
		if (rank < lastRank) throw new ParseError(
			`Duration unit "${suffix}" must appear before smaller units`,
			token.span,
		)
		lastRank = rank
		totalMs += multiplier * ms
	}
	return totalMs
}


export const resolveDate = (token: Token<"Date">): number => {
	const { span, year, month, day } = token
	if (month < 1 || month > 12) throw new ParseError(
		`Invalid month "${month}" (months must be 1-12)`,
		span,
	)
	if (day < 1 || day > 31) throw new ParseError(
		`Invalid day "${day}" (days must be 1-31)`,
		span,
	)
	const date = new Date(0)
	date.setUTCFullYear(year, month - 1, day)
	const timestamp = date.getTime()
	if (
		Number.isNaN(timestamp)
		|| date.getUTCFullYear() !== year
		|| date.getUTCMonth() !== month - 1
		|| date.getUTCDate() !== day
	) throw new ParseError(
		`Invalid calendar date "${year}.${String(month).padStart(2, "0")}.${String(day).padStart(2, "0")}"`,
		span,
	)
	return timestamp
}
