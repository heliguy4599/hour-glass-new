import { For } from "solid-js"
import { ArrowLeft, ArrowRight, Space, Delete, type LucideIcon } from "@lucide/solid"
import { Tabs, type Panel } from "./tabs"
import "./keypad.css"

type KeyKind = "digit" | "fn" | "unit" | "op" | "eq"

type KeyDef<K extends string = string> = {
	key: K,
	label: string,
	kind: KeyKind,
	icon?: LucideIcon,
	aria?: string,
	at?: { col: number, row: number },
}

const KEY_DEFS = [
	{ key: "left", label: "←", kind: "fn", icon: ArrowLeft, aria: "Cursor left" },
	{ key: "right", label: "→", kind: "fn", icon: ArrowRight, aria: "Cursor right" },
	{ key: "paren", label: "( )", kind: "fn", aria: "Insert parenthesis" },
	{ key: "space", label: "␣", kind: "fn", icon: Space, aria: "Insert space" },
	{ key: "backspace", label: "⌫", kind: "fn", icon: Delete, aria: "Backspace" },

	{ key: "7", label: "7", kind: "digit" },
	{ key: "8", label: "8", kind: "digit" },
	{ key: "9", label: "9", kind: "digit" },
	{ key: "day", label: "d", kind: "unit", aria: "Days" },
	{ key: "/", label: "÷", kind: "op", aria: "Divide" },

	{ key: "4", label: "4", kind: "digit" },
	{ key: "5", label: "5", kind: "digit" },
	{ key: "6", label: "6", kind: "digit" },
	{ key: "hour", label: "h", kind: "unit", aria: "Hours" },
	{ key: "*", label: "×", kind: "op", aria: "Multiply" },

	{ key: "1", label: "1", kind: "digit" },
	{ key: "2", label: "2", kind: "digit" },
	{ key: "3", label: "3", kind: "digit" },
	{ key: "minute", label: "m", kind: "unit", aria: "Minutes" },
	{ key: "-", label: "−", kind: "op", aria: "Subtract" },

	{ key: ":", label: ":", kind: "fn", aria: "Colon" },
	{ key: "0", label: "0", kind: "digit" },
	{ key: ".", label: ".", kind: "fn", aria: "Decimal point" },
	{ key: "second", label: "s", kind: "unit", aria: "Seconds" },
	{ key: "+", label: "+", kind: "op", aria: "Add" },

	{ key: "=", label: "=", kind: "eq", aria: "Equals", at: { col: 5, row: 6 } },
] as const satisfies readonly KeyDef[]
export type KeyName = (typeof KEY_DEFS)[number]["key"]
const KEYS: readonly KeyDef<KeyName>[] = KEY_DEFS

type KeypadProps = {
	onPress: (key: KeyName) => void,
	onPanelChange: (p: Panel) => void,
	panel: Panel,
}

export const Keypad = (props: KeypadProps) => {
	return <div class="pad">
		<For each={KEYS}>{
			(k) => <button
				class={`key ${k.kind}`}
				aria-label={k.aria}
				style={k.at && { "grid-column": k.at.col, "grid-row": k.at.row }}
				onClick={() => props.onPress(k.key)}
			>{k.icon ? <k.icon size={22} aria-hidden="true" /> : k.label}</button>
		}</For>
		<Tabs value={props.panel} onChange={props.onPanelChange} />
	</div>
}
