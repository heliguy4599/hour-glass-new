import { createSignal } from "solid-js"
import { Keypad } from "./keypad/keypad"
import type { PanelKind } from "./keypad/tabs"
import { Display } from "./display"

import "./app.css"

export const App = () => {
	const [panel, setPanel] = createSignal<PanelKind>("num")
	return <main class="app">
		<Display />
		<Keypad
			shape="short"
			panel={panel()}
			onPress={(k) => console.log(k)}
			onPanelChange={setPanel}
		/>
	</main>
}
