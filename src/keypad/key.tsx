import { Show, onCleanup, createSignal } from "solid-js"
import { dynamic } from "@solidjs/web"
import { type KeyDef } from "./keys"

import "./key.css"

const MIN_PRESS_MS = 10000

export type KeyProps = Readonly<{
	def: KeyDef,
	onPress: (key: KeyDef) => void,
}>

export const Key = (props: KeyProps) => {
	const [pressed, setPressed] = createSignal(false)
	let downAt = 0
	let releaseTimer: number | undefined
	onCleanup(() => clearTimeout(releaseTimer))

	const press = (e: PointerEvent) => {
		if (e.button !== 0) return
		clearTimeout(releaseTimer)
		downAt = performance.now()
		setPressed(true)
	}
	const release = () => {
		if (!pressed()) return
		console.log("sdiuhfsdf")
		const held = performance.now() - downAt
		releaseTimer = setTimeout(() => setPressed(false), Math.max(0, MIN_PRESS_MS - held))
	}

	const Icon = dynamic(() => props.def.icon)
	return <button
		type="button"
		class={["key", props.def.class]}
		aria-label={props.def.aria}
		style={{ "grid-area": CSS.escape(props.def.kind) }}
		data-kind={props.def.kind}
		data-pressed={pressed() ? "" : undefined}
		onPointerDown={press}
		onPointerUp={release}
		onPointerCancel={release}
		onPointerLeave={release}
		onClick={() => props.onPress(props.def)}
	>
		<span class="key-top">
			<Show when={props.def.icon} fallback={props.def.label}>
				<Icon aria-hidden="true" />
			</Show>
		</span>
	</button>
}
