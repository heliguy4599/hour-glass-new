import { type LucideIcon } from "@lucide/solid"
import Delete from "@lucide/solid/icons/delete"
import ArrowLeft from "@lucide/solid/icons/arrow-left"
import ArrowRight from "@lucide/solid/icons/arrow-right"
import Space from "@lucide/solid/icons/space"
import Parentheses from "@lucide/solid/icons/parentheses"

export type KeyKind = "digit" | "fn" | "unit" | "op" | "eq" | "back"

export type KeyDef<Id extends string = string> = {
	key: Id,
	label: string,
	icon?: LucideIcon,
	kind: KeyKind,
	aria?: string,
}
type KeyDefs = readonly KeyDef[]

const _CONTROL_KEYS = [
	{ key: "left", label: "←", kind: "fn", icon: ArrowLeft, aria: "Cursor left" },
	{ key: "right", label: "→", kind: "fn", icon: ArrowRight, aria: "Cursor right" },
	{ key: "paren", label: "( )", kind: "fn", icon: Parentheses, aria: "Insert parenthesis" },
	{ key: "space", label: "␣", kind: "fn", icon: Space, aria: "Insert space" },
] as const satisfies KeyDefs

const _UNIT_KEYS = [
	{ key: "day", label: "d", kind: "unit", aria: "Days" },
	{ key: "hour", label: "h", kind: "unit", aria: "Hours" },
	{ key: "minute", label: "m", kind: "unit", aria: "Minutes" },
	{ key: "second", label: "s", kind: "unit", aria: "Seconds" },
] as const satisfies KeyDefs

const _NUMERIC_KEYS = [
	{ key: "7", label: "7", kind: "digit" },
	{ key: "8", label: "8", kind: "digit" },
	{ key: "9", label: "9", kind: "digit" },

	{ key: "4", label: "4", kind: "digit" },
	{ key: "5", label: "5", kind: "digit" },
	{ key: "6", label: "6", kind: "digit" },

	{ key: "1", label: "1", kind: "digit" },
	{ key: "2", label: "2", kind: "digit" },
	{ key: "3", label: "3", kind: "digit" },

	{ key: ":", label: ":", kind: "fn", aria: "Colon" },
	{ key: "0", label: "0", kind: "digit" },
	{ key: ".", label: ".", kind: "fn", aria: "Decimal point" },
] as const satisfies KeyDefs

const _OPERATOR_KEYS = [
	{ key: "/", label: "÷", kind: "op", aria: "Divide" },
	{ key: "*", label: "×", kind: "op", aria: "Multiply" },
	{ key: "-", label: "−", kind: "op", aria: "Subtract" },
	{ key: "+", label: "+", kind: "op", aria: "Add" },
] as const satisfies KeyDefs

const _EQ_KEYS = [
	{ key: "=", label: "=", kind: "eq", aria: "Equals" },
] as const satisfies KeyDefs

const _BACK_KEYS = [
	{ key: "backspace", label: "⌫", kind: "back", icon: Delete, aria: "Backspace" },
] as const satisfies KeyDefs

export type KeyName = (
	typeof _CONTROL_KEYS
	| typeof _UNIT_KEYS
	| typeof _NUMERIC_KEYS
	| typeof _OPERATOR_KEYS
	| typeof _EQ_KEYS
	| typeof _BACK_KEYS
)[number]["key"]

export const CONTROL_KEYS: readonly KeyDef<KeyName>[] = _CONTROL_KEYS
export const UNIT_KEYS: readonly KeyDef<KeyName>[] = _UNIT_KEYS
export const NUMERIC_KEYS: readonly KeyDef<KeyName>[] = _NUMERIC_KEYS
export const OPERATOR_KEYS: readonly KeyDef<KeyName>[] = _OPERATOR_KEYS
export const EQ_KEYS: readonly KeyDef<KeyName>[] = _EQ_KEYS
export const BACK_KEYS: readonly KeyDef<KeyName>[] = _BACK_KEYS
