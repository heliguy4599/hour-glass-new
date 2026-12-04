import { For } from "solid-js"
import { Key } from "./key"
import type { KeyDef, KeyName } from "./keys"

export type RegionProps = {
	name: string,
	keys: readonly KeyDef<KeyName>[],
	onPress: (key: KeyName) => void,
}

export const Region = (props: RegionProps) => {
	return <div class={`region ${props.name}`}>
		<For each={props.keys}>{(k) => <Key def={k} onPress={props.onPress} />}</For>
	</div>
}
