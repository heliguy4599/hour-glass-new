import { CalendarClock, Delete, Parentheses, Plus, Divide, Minus, X, Equal, type LucideIcon } from "@lucide/solid"

export type KeyClass = "digit" | "operator" | "equals" | "unit" | "back" | "meta"

type Icon = {
	icon: LucideIcon,
	aria: string,
	label?: never,
}
type Label = {
	label: string,
	aria?: string,
	icon?: never,
}
type _KeyDef<K extends string = string> = Readonly<{
	kind: K,
	class: KeyClass,
	insert?: string,
} & (Icon | Label)>

const _keys = [
	{ kind: "picker", class: "meta", icon: CalendarClock, aria: "Pick Dates & Times" },
	{ kind: "ampm", class: "meta", label: "am\npm" },
	{ kind: "paren", class: "meta", icon: Parentheses, aria: "Parenthesis" },
	{ kind: "back", class: "back", icon: Delete, aria: "Backspace" },

	{ kind: "days", class: "unit", label: "d", insert: "d" },
	{ kind: "hours", class: "unit", label: "h", insert: "h" },
	{ kind: "minutes", class: "unit", label: "m", insert: "m" },
	{ kind: "seconds", class: "unit", label: "s", insert: "s" },

	{ kind: "1", class: "digit", label: "1", insert: "1" },
	{ kind: "2", class: "digit", label: "2", insert: "2" },
	{ kind: "3", class: "digit", label: "3", insert: "3" },
	{ kind: "4", class: "digit", label: "4", insert: "4" },
	{ kind: "5", class: "digit", label: "5", insert: "5" },
	{ kind: "6", class: "digit", label: "6", insert: "6" },
	{ kind: "7", class: "digit", label: "7", insert: "7" },
	{ kind: "8", class: "digit", label: "8", insert: "8" },
	{ kind: "9", class: "digit", label: "9", insert: "9" },
	{ kind: "0", class: "digit", label: "0", insert: "0" },

	{ kind: "colon", class: "digit", label: ":", insert: ":" },
	{ kind: "dot", class: "digit", label: ".", insert: "." },

	{ kind: "div", class: "operator", icon: Divide, aria: "Divide", insert: " ÷ " },
	{ kind: "mul", class: "operator", icon: X, aria: "Multiply", insert: " × " },
	{ kind: "add", class: "operator", icon: Plus, aria: "Add", insert: " + " },
	{ kind: "sub", class: "operator", icon: Minus, aria: "Minus", insert: " − " },

	{ kind: "equals", class: "equals", icon: Equal, aria: "Equals" },
] as const satisfies readonly _KeyDef[]

export type KeyKinds = typeof _keys[number]["kind"]
export type KeyDef = _KeyDef<KeyKinds>
export const keys: readonly KeyDef[] = _keys
