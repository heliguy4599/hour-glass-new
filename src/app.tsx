import { createSignal } from "solid-js"
import { Keypad } from "./keypad"
import type { Panel } from "./tabs"

export const App = () => {
	const [panel, setPanel] = createSignal<Panel>("num")
	return <Keypad
		onPress={(k) => console.log(k)}
		panel={panel()}
		onPanelChange={setPanel}
	/>
}
