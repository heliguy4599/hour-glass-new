import { For } from "solid-js"
import { keys, type KeyDef } from "./keys"
import { Key } from "./key"

import "./keypad.css"

const onPress = (def: KeyDef) => console.log("key:", def.class, def.kind)

export type KeypadProps = {
	orientation: "vertical" | "horizontal",
}

export const Keypad = (props: KeypadProps) => <div class="keypad-container">
	<div role="group" aria-label="Keypad" class="keypad" data-orientation={props.orientation}>
		<For each={keys}>{(def) => <Key def={def} onPress={onPress} />}</For>
	</div>
</div>
