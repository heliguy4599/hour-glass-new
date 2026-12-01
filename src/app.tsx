import { createSignal } from "solid-js"
import { Keypad } from "./keypad"
import type { Panel } from "./tabs"
import { Display } from "./display"

import "./app.css"

export const App = () => {
	const [panel, setPanel] = createSignal<Panel>("num")
	return <main class="app">
		<Display />
		<Keypad
			onPress={(k) => console.log(k)}
			panel={panel()}
			onPanelChange={setPanel}
		/>
	</main>
}
