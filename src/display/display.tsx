import { Show } from "solid-js"

import "./display.css"

export type DisplayState = "empty" | "preview" | "final" | "error"

export type DisplayProps = {
	ref: (el: HTMLInputElement) => void,
	onInput: (text: string) => void,
	onSubmit: () => void,
	result: string,
	state: DisplayState,
}

export const Display = (props: DisplayProps) => <section class="display">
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
	<output class={`result ${props.state}`}>
		<Show when={props.state !== "empty"}>{props.result}</Show>
	</output>
</section>
