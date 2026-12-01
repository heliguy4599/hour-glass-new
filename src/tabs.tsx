import { For, createEffect, onCleanup } from "solid-js"
import "./tabs.css"

const TABS = [
	{ id: "num", label: "123" },
	{ id: "date", label: "Date" },
	{ id: "time", label: "Time" },
	{ id: "dur", label: "Duration" },
] as const

export type Panel = (typeof TABS)[number]["id"]

export const Tabs = (props: { value: Panel, onChange: (p: Panel) => void }) => {
	let bar: HTMLDivElement
	let selected: Panel | undefined
	const buttons = new Map<Panel, HTMLButtonElement>()

	const place = () => {
		const el = selected && buttons.get(selected)
		if (!el) return
		bar.style.setProperty("--x", `${el.offsetLeft}px`)
		bar.style.setProperty("--w", `${el.offsetWidth}px`)
	}

	createEffect(() => props.value, (value) => {
		selected = value
		place()
	})

	const observer = new ResizeObserver(place)
	onCleanup(() => observer.disconnect())

	return <div
		class="tabs"
		role="tablist"
		aria-label="Keypad mode"
		ref={(el) => observer.observe(bar = el)}
	>
		<span class="tab-ind" aria-hidden="true" />
		<For each={TABS}>{(t) =>
			<button
				role="tab"
				ref={(el) => buttons.set(t.id, el)}
				aria-selected={props.value === t.id ? "true" : "false"}
				data-label={t.label}
				onClick={() => props.onChange(t.id)}
			>{t.label}</button>
		}</For>
	</div>
}
