import { For } from "solid-js"
import { keys, type KeyDef, type KeyKinds } from "./keys"
import { Key } from "./key"

import "./keypad.css"

export type KeypadProps = {
	onPress: (def: KeyDef) => void,
	isDisabled?: (kind: KeyKinds) => boolean,
}

export const Keypad = (props: KeypadProps) => <div
	class="keypad-container"
	onPointerDown={(e) => e.preventDefault()}
>
	<div role="group" aria-label="Keypad" class="keypad">
		<For each={keys}>{(def) =>
			<Key
				def={def}
				onPress={props.onPress}
				disabled={props.isDisabled?.(def.kind) ?? false}
			/>
		}</For>
	</div>
</div>
