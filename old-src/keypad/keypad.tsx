import { Region } from "./region"
import { Tabs, type PanelKind } from "./tabs"
import { CONTROL_KEYS, NUMERIC_KEYS, OPERATOR_KEYS, EQ_KEYS, BACK_KEYS, type KeyName, UNIT_KEYS } from "./keys"
import { shapeAreas, type Shape } from "../shapes"

import "./keypad.css"

type KeypadProps = {
	shape: Shape,
	expandPickers: boolean,
	panel: PanelKind,
	onPanelChange: (p: PanelKind) => void,
	onPress: (key: KeyName) => void,
}

export const Keypad = (props: KeypadProps) => {
	const areas = () => shapeAreas(props.shape, props.expandPickers)
	return <div
		class="keypad"
		data-shape={props.shape}
		data-expand-pickers={props.expandPickers ? "" : undefined}
		data-panel={props.panel}
		style={{
			"grid-template-areas": `"${areas().join('" "')}"`,
			"--cols": String(areas()[0].trim().split(/\s+/).length),
			"--rows": String(areas().length),
		}}
	>
		<Region name="control" keys={CONTROL_KEYS} onPress={props.onPress}></Region>
		<Region name="unit" keys={UNIT_KEYS} onPress={props.onPress}></Region>
		<Region name="numeric" keys={NUMERIC_KEYS} onPress={props.onPress}></Region>
		<div class="region picker">{props.panel} picker</div>
		<Region name="ops" keys={OPERATOR_KEYS} onPress={props.onPress}></Region>
		<Region name="eq" keys={EQ_KEYS} onPress={props.onPress}></Region>
		<Region name="back" keys={BACK_KEYS} onPress={props.onPress}></Region>
		<Tabs value={props.panel} onChange={props.onPanelChange} />
	</div>
}
