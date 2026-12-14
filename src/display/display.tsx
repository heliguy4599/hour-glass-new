import { Show } from "solid-js"

import "./display.css"

export type DisplayState = "empty" | "preview" | "final" | "error"

export type DisplayProps = {
	ref: (el: HTMLInputElement) => void,
	onInput: (text: string) => void,
	onSubmit: () => void,
	previous?: string,
	note?: { text: string, kind: "preview" | "error" },
}

export const Display = (props: DisplayProps) => <section class="display">
	<div class="previous" aria-live="polite">
		<Show when={props.previous}>{(p) => <>{p()} =</>}</Show>
	</div>
	<output class="note" data-kind={props.note?.kind}>{props.note?.text ?? ""}</output>
	<input
		class="expr"
		ref={props.ref}
		aria-label="Expression"
		inputmode="none"
		autocomplete="off"
		autocorrect="off"
		autocapitalize="off"
		spellcheck={false}
		enterkeyhint="done"
		onInput={(e) => props.onInput(e.currentTarget.value)}
		onKeyDown={(e) => {
			if (e.key !== "Enter") return
			e.preventDefault()
			props.onSubmit()
		}}
	/>
</section>
