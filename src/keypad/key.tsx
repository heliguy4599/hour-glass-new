import { tick } from "../haptics"
import type { KeyDef, KeyName } from "./keys"

export type KeyProps = {
	def: KeyDef<KeyName>,
	onPress: (key: KeyName) => void,
}

const MIN_PRESS_MS = 100
let pressedAt = 0

export const Key = (props: KeyProps) => {
	return <button
		class={`key ${props.def.kind}`}
		data-key={props.def.key}
		aria-label={props.def.aria}
		onClick={() => {
			tick()
			props.onPress(props.def.key)
		}}

		onPointerDown={(e) => { pressedAt = performance.now(); e.currentTarget.dataset.pressed = "" }}
		onPointerUp={(e) => release(e.currentTarget)}
		onPointerCancel={(e) => release(e.currentTarget)}
		onPointerLeave={(e) => release(e.currentTarget)}
	>
		{props.def.icon
			? <props.def.icon size={22} aria-hidden="true" />
			: <span class="key-label" aria-hidden="true">{props.def.label}</span>
		}
	</button>
}

const release = (el: HTMLElement) => {
	const wait = Math.max(0, MIN_PRESS_MS - (performance.now() - pressedAt))
	setTimeout(() => { delete el.dataset.pressed }, wait)
}
