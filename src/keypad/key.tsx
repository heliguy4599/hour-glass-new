import type { KeyDef, KeyName } from "./keys"

export type KeyProps = {
	def: KeyDef<KeyName>,
	onPress: (key: KeyName) => void,
}

export const Key = (props: KeyProps) => {
	return <button
		class={`key ${props.def.kind}`}
		data-key={props.def.key}
		aria-label={props.def.aria}
		onClick={() => props.onPress(props.def.key)}
	>
		{props.def.icon
			? <props.def.icon size={22} aria-hidden="true" />
			: <span class="key-label" aria-hidden="true">{props.def.label}</span>
		}
	</button>
}
