import { CalendarClock, Delete, Parentheses, Plus, Divide, Minus, X, Equal, type LucideIcon } from "@lucide/solid"

export type KeyClass = "digit" | "operator" | "equals" | "unit" | "back" | "meta"

type Icon = {
	icon: LucideIcon,
	showLabelWithIcon?: true,
	aria: string,
	label?: never,
}
type Label = {
	label: string,
	aria?: string,
	icon?: never,
	showLabelWithIcon?: never,
}
export type KeyDef<K extends string = string> = Readonly<{
	kind: K,
	class: KeyClass,
} & (Icon | Label)>

const _keys = [
	{ kind: "picker", class: "meta", icon: CalendarClock, aria: "Pick Dates & Times" },
	{ kind: "ampm", class: "meta", label: "am\npm" },
	{ kind: "paren", class: "meta", icon: Parentheses, aria: "Parenthesis" },
	{ kind: "back", class: "back", icon: Delete, aria: "Backspace" },

	{ kind: "days", class: "unit", label: "d" },
	{ kind: "hours", class: "unit", label: "h" },
	{ kind: "minutes", class: "unit", label: "m" },
	{ kind: "seconds", class: "unit", label: "s" },

	{ kind: "1", class: "digit", label: "1" },
	{ kind: "2", class: "digit", label: "2" },
	{ kind: "3", class: "digit", label: "3" },
	{ kind: "4", class: "digit", label: "4" },
	{ kind: "5", class: "digit", label: "5" },
	{ kind: "6", class: "digit", label: "6" },
	{ kind: "7", class: "digit", label: "7" },
	{ kind: "8", class: "digit", label: "8" },
	{ kind: "9", class: "digit", label: "9" },
	{ kind: "0", class: "digit", label: "0" },

	{ kind: "colon", class: "digit", label: ":" },
	{ kind: "dot", class: "digit", label: "." },

	{ kind: "div", class: "operator", icon: Divide, aria: "Divide" },
	{ kind: "mul", class: "operator", icon: X, aria: "Multiply" },
	{ kind: "add", class: "operator", icon: Plus, aria: "Add" },
	{ kind: "sub", class: "operator", icon: Minus, aria: "Minus" },

	{ kind: "equals", class: "equals", icon: Equal, aria: "Equals" },
] as const satisfies readonly KeyDef[]

export type KeyKinds = typeof _keys[number]["kind"]
export const keys: readonly KeyDef<KeyKinds>[] = _keys
