import { MS_PER_DAY, MS_PER_HOUR, MS_PER_MINUTE, MS_PER_SECOND } from "./literal-resolvers.ts"
import type { EvalValue } from "./eval-core.ts"

export type FormatOptions = {
	locale?: string,
	hour12?: boolean,
}

const MINUS = "\u2212"
const MAX_DATE_MS = 8.64e15 // the top-out of JS's Date

const plain = (n: number, maxFraction: number): string => new Intl.NumberFormat(
	"en-US",
	{ useGrouping: false, maximumFractionDigits: maxFraction },
).format(n)

const pad2 = (n: number) => String(n).padStart(2, "0")


type DurationParts = { negative: boolean, d: number, h: number, m: number, s: number }

const splitDuration = (total: number): DurationParts => {
	const negative = total < 0
	let ms = Math.round(Math.abs(total))
	const days = Math.floor(ms / MS_PER_DAY); ms -= days * MS_PER_DAY
	const hours = Math.floor(ms / MS_PER_HOUR); ms -= hours * MS_PER_HOUR
	const minutes = Math.floor(ms / MS_PER_MINUTE); ms -= minutes * MS_PER_MINUTE
	return { negative, d: days, h: hours, m: minutes, s: ms / MS_PER_SECOND }
}

const durationUnits = (parts: DurationParts): string[] => {
	const out: string[] = []
	if (parts.d) out.push(`${parts.d}d`)
	if (parts.h) out.push(`${parts.h}h`)
	if (parts.m) out.push(`${parts.m}m`)
	if (parts.s) out.push(parts.s < 1 && out.length === 0
		? `${Math.round(parts.s * 1000)}ms`
		: `${plain(parts.s, 3)}s`
	)
	return out.length > 0 ? out : ["0s"]
}


type TimeParts = { dayOffset: number, hour: number, minute: number, second: number }

const splitTime = (total: number): TimeParts => {
	const ms = Math.round(total)
	const dayOffset = Math.floor(ms / MS_PER_DAY)
	let rest = ms - dayOffset * MS_PER_DAY
	const hour = Math.floor(rest / MS_PER_HOUR)
	rest -= hour * MS_PER_HOUR
	const minute = Math.floor(rest / MS_PER_MINUTE)
	rest -= minute * MS_PER_MINUTE
	return { dayOffset, hour, minute, second: rest / MS_PER_SECOND }
}

const clock24 = (parts: TimeParts): string => {
	const base = `${parts.hour}:${pad2(parts.minute)}`
	if (!parts.second) return base
	const [whole, frac] = plain(parts.second, 3).split(".")
	return `${base}:${pad2(Number(whole))}${frac ? `.${frac}` : ""}`
}

const timeOfDay = (ms: number): number => ((ms % MS_PER_DAY) + MS_PER_DAY) % MS_PER_DAY
const isMidnight = (t: TimeParts) => !t.hour && !t.minute && !t.second

const clock = (parts: TimeParts, hour12: boolean): string => {
	if (!hour12) return clock24(parts)
	const hour = parts.hour % 12 || 12
	return `${clock24({ ...parts, hour })} ${parts.hour < 12 ? "am" : "pm"}`
}

export const formatValue = ([kind, value]: EvalValue, opts: FormatOptions = {}): string => {
	switch (kind) {
		case "Number": {
			const s = new Intl.NumberFormat(opts.locale, { maximumFractionDigits: 6 }).format(value)
			return s.replace("-", MINUS)
		}
		case "Duration": {
			const p = splitDuration(value)
			return (p.negative ? MINUS : "") + durationUnits(p).join(" ")
		}
		case "Time": {
			const t = splitTime(value)
			const days = t.dayOffset
			const offset = days === 0 ? "" : ` ${days > 0 ? "+" : MINUS}${Math.abs(days)}d`
			return clock(t, opts.hour12 ?? false) + offset
		}
		case "Date": {
			if (!Number.isFinite(value) || Math.abs(value) > MAX_DATE_MS) return "Out of range"
			const ms = Math.round(value)
			const day = new Intl.DateTimeFormat(opts.locale, {
				timeZone: "UTC",
				weekday: "short",
				year: "numeric",
				month: "short",
				day: "numeric",
			}).format(ms)
			const t = splitTime(timeOfDay(ms))
			return isMidnight(t) ? day : `${day}, ${clock(t, opts.hour12 ?? false)}`
		}
	}
}

export const toSource = ([kind, value]: EvalValue): string => {
	switch (kind) {
		case "Number": return plain(value, 12)
		case "Duration": {
			const p = splitDuration(value)
			return (p.negative ? "-" : "") + durationUnits(p).join("")
		}
		case "Time": {
			const t = splitTime(value)
			const base = clock24(t)
			if (t.dayOffset === 0) return base
			return `(${base} ${t.dayOffset > 0 ? "+" : "-"} ${Math.abs(t.dayOffset)}d)`
		}
		case "Date": {
			const ms = Math.round(value)
			const d = new Date(ms)
			const date = `${d.getUTCFullYear()}.${d.getUTCMonth() + 1}.${d.getUTCDate()}`
			const t = splitTime(timeOfDay(ms))
			return isMidnight(t) ? date :`(${date} + ${clock24(t)})`
		}
	}
}
