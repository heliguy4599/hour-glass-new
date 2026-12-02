import { Region } from "./region"
import { Tabs, type PanelKind } from "./tabs"
import { CONTROL_KEYS, NUMERIC_KEYS, OPERATOR_KEYS, EQ_KEYS, type KeyName } from "./keys"

import "./keypad.css"

export type Shape = "tall" | "wide" | "short"

type KeypadProps = {
	shape: Shape,
	panel: PanelKind,
	onPanelChange: (p: PanelKind) => void,
	onPress: (key: KeyName) => void,
}

export const Keypad = (props: KeypadProps) => {
	return <div class="keypad" data-shape={props.shape} data-panel={props.panel}>
		<Region name="control" keys={CONTROL_KEYS} onPress={props.onPress}></Region>
		<Region name="numeric" keys={NUMERIC_KEYS} onPress={props.onPress}></Region>
		<div class="region picker">{props.panel} picker</div>
		<Region name="ops" keys={OPERATOR_KEYS} onPress={props.onPress}></Region>
		<Region name="eq" keys={EQ_KEYS} onPress={props.onPress}></Region>
		<Tabs value={props.panel} onChange={props.onPanelChange} />
	</div>
}
