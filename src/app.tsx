/* @refresh reload */
import { createMemo, createSignal } from 'solid-js'
import { render } from '@solidjs/web'
import { Keypad } from './keypad/keypad'
import type { KeyDef, KeyKinds } from './keypad/keys'
import { Display, type DisplayProps } from './display/display'
import { Editor } from './editor'
import { parse } from './language/parser'
import { evaluate } from './language/evaluator'
import { formatValue, toSource } from './language/format'

import './app.css'

const App = () => {
	const editor = new Editor()
	const [text, setText] = createSignal("")
	const [showError, setShowError] = createSignal(false)
	const [previous, setPrevious] = createSignal<string>()

	// Parse and evaluate on every change; errors are values here, never thrown.
	const outcome = createMemo(() => {
		if (!text().trim()) return undefined
		const ast = parse(text())
		if (ast instanceof Error) return ast
		const value = evaluate(ast)
		// A lone value ("9:32am", "18:30") has nothing to preview.
		return value instanceof Error ? value : { value, lone: ast.kind === "Literal" }
	})

	const note = (): DisplayProps["note"] => {
		const o = outcome()
		if (!o) return undefined
		if (o instanceof Error) return showError() ? { text: o.message, kind: "error" } : undefined
		return o.lone ? undefined : { text: formatValue(o.value), kind: "preview" }
	}

	// Any edit, from keyboard or keypad, starts a fresh calculation.
	const onInput = (value: string): void => {
		setText(value)
		setShowError(false)
		setPrevious(undefined)
	}

	// "=": the answer replaces the expression, and the expression moves up a line.
	const submit = (): void => {
		const o = outcome()
		if (!o) return
		if (o instanceof Error) return void setShowError(true)
		if (o.lone) return
		const expression = text()
		editor.set(toSource(o.value))   // fires onInput, which clears `previous`…
		setPrevious(expression)         // …so set it afterwards
	}

	const onPress = (def: KeyDef): void => {
		if (def.insert) return editor.insert(def.insert)
		switch (def.kind) {
			case "back": return editor.backspace()
			case "paren": return editor.paren()
			case "ampm": return editor.ampm()
			case "equals": return submit()
			case "picker": return // TODO: picker
		}
	}

	const isDisabled = (kind: KeyKinds): boolean => kind === "ampm" && !editor.canAmPm()

	return <main class="app">
		<div class="build-tag">{import.meta.env.DEV ? "Live" : `Built from: ${__COMMIT__}`}</div>
		<Display
			ref={(el) => editor.attach(el)}
			onInput={onInput}
			onSubmit={submit}
			previous={previous()}
			note={note()}
		/>
		<Keypad onPress={onPress} isDisabled={isDisabled} />
	</main>
}

const root = document.getElementById('root')
document.addEventListener("touchstart", () => { }, { passive: true })
render(() => <App />, root!)
