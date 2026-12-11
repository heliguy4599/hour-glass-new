/* @refresh reload */
import { render } from '@solidjs/web'
import { Keypad } from './keypad/keypad'
import { Display, type DisplayState } from './display/display'

import './app.css'
import { Editor } from './editor'
import { createMemo, createSignal } from 'solid-js'
import { parse } from './language/parser'
import { evaluate } from './language/evaluator'
import type { ParseError } from './language/parser-core'
import type { EvalValue } from './language/eval-core'
import { formatValue } from './language/format'
import type { KeyDef } from './keypad/keys'

const App = () => {
	const editor = new Editor()
	const [text, setText] = createSignal("")
	const [submitted, setSubmitted] = createSignal(false)

	const outcome = createMemo((): ParseError | EvalValue | EvalError | undefined => {
		if (!text().trim()) return undefined
		const ast = parse(text())
		return ast instanceof Error ? ast : evaluate(ast)
	})

	const state = (): DisplayState => {
		const o = outcome()
		if (!o) return "empty"
		if (o instanceof Error) return submitted() ? "error" : "empty"
		return submitted() ? "final" : "preview"
	}

	const result = (): string => {
		const o = outcome()
		if (!o) return ""
		return o instanceof Error ? o.message : formatValue(o)
	}

	const onInput = (value: string): void => {
		setText(value)
		setSubmitted(false)
	}

	const onPress = (def: KeyDef): void => {
		if (def.insert) return editor.insert(def.insert)
		switch (def.kind) {
			case "back": return editor.backspace()
			case "paren": return editor.paren()
			case "ampm": return editor.ampm()
			case "equals": return void setSubmitted(true)
			case "picker": return // TODO: picker
		}
	}

	return <main class="app">
		<div class="build-tag">{import.meta.env.DEV ? "Live" : `Built from: ${__COMMIT__}`}</div>
		<Display
			ref={(el) => editor.input = el}
			onInput={onInput}
			onSubmit={() => setSubmitted(true)}
			result={result()}
			state={state()}
		/>
		<Keypad onPress={onPress} />
	</main>
}

const root = document.getElementById('root')
document.addEventListener("touchstart", () => { }, { passive: true })
render(() => <App />, root!)
