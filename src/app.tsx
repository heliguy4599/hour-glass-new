import { createMemo, createSignal, onCleanup } from "solid-js"
import { chooseLayout, SIZES } from "./choose-layout"
import type { PanelKind } from "./keypad/tabs"

import "./app.css"
import { Keypad } from "./keypad/keypad"
import { Display } from "./display"

export const App = () => {
	const [panel, setPanel] = createSignal<PanelKind>("num")
	const [space, setSpace] = createSignal({ w: 0, h: 0 })
	const ruler = new ResizeObserver(([entry]) => {
		const { inlineSize: w, blockSize: h } = entry.contentBoxSize[0]
		setSpace({ w, h })
	})
	onCleanup(() => ruler.disconnect())

	const layout = createMemo(() => chooseLayout(space().w, space().h))

	return <main
		class="app"
		data-display={layout().displayAt}
		style={{
			"--k": `${layout().keySizePx}px`,
			"--gap": `${SIZES.gap}px`,
			"--panel-gap": `${SIZES.panelGap}px`,
			"--block-w": `${layout().blockSize.w}px`,
			"--block-h": `${layout().blockSize.h}px`,
		}}
	>
		<div class="ruler" aria-hidden="true" ref={(el) => ruler.observe(el)} />
		<div class="build-tag">{import.meta.env.DEV ? "Live" : `Built from: ${__COMMIT__}`}</div>
		<Display />
		<Keypad
			shape={layout().shape}
			expandPickers={layout().expandPickers}
			panel={panel()}
			onPanelChange={setPanel}
			onPress={(k) => console.log(k)}
		/>
	</main>
}
