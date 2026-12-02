import { For, createEffect, onCleanup } from "solid-js"
import "./tabs.css"

const TABS = [
	{ id: "num", label: "123" },
	{ id: "date", label: "Date" },
	{ id: "time", label: "Time" },
	{ id: "dur", label: "Span" },
] as const

export type PanelKind = (typeof TABS)[number]["id"]

export type TabsProps = {
	value: PanelKind,
	onChange: (p: PanelKind) => void,
}

export const Tabs = (props: TabsProps) => {
	let bar: HTMLDivElement
	let selected: PanelKind | undefined
	const buttons = new Map<PanelKind, HTMLButtonElement>()

	const place = () => {
		const el = selected && buttons.get(selected)
		if (!el) return
		const b = bar.getBoundingClientRect()
		const r = el.getBoundingClientRect()
		bar.style.setProperty("--x", `${r.left - b.left}px`)
		bar.style.setProperty("--y", `${r.top - b.top}px`)
		bar.style.setProperty("--w", `${r.width}px`)
		bar.style.setProperty("--h", `${r.height}px`)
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
