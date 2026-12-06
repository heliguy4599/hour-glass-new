import { Show } from "solid-js"
import { dynamic } from "@solidjs/web"
import { type KeyDef } from "./keys"

import "./key.css"

export type KeyProps = Readonly<{
	def: KeyDef,
	onPress: (key: KeyDef) => void,
}>

export const Key = (props: KeyProps) => {
	const Icon = dynamic(() => props.def.icon)
	return <button
		type="button"
		class={["key", props.def.class]}
		data-kind={props.def.kind}
		aria-label={props.def.aria}
		onClick={() => props.onPress(props.def)}
		style={{ "grid-area": CSS.escape(props.def.kind) }}
	>
		<span class="key-top">
			<Show when={props.def.icon} fallback={props.def.label}>
				<Icon size={22} aria-hidden="true" />
				<Show when={props.def.showLabelWithIcon}>{props.def.label}</Show>
			</Show>
		</span>
	</button>
}
