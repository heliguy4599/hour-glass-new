import { For, createEffect, onCleanup } from "solid-js"
import Numbers from "@lucide/solid/icons/numbers"
import CalendarDays from "@lucide/solid/icons/calendar-days"
import Watch from "@lucide/solid/icons/watch"
import Hourglass from "@lucide/solid/icons/hourglass"
import "./tabs.css"

const TABS = [
	{ id: "num", label: "Digits", icon: Numbers },
	{ id: "date", label: "Date", icon: CalendarDays },
	{ id: "time", label: "Time", icon: Watch },
	{ id: "dur", label: "Duration", icon: Hourglass },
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
			>
				<t.icon size={20} aria-hidden="true" />
				<span class="tab-label" data-label={t.label}>{t.label}</span>
			</button>
		}</For>
	</div>
}
