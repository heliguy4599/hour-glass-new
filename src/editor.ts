import { createSignal } from "solid-js"

const END_REGEX = /[\d.)a-z]\s*$/i
const TIME_BEFORE_CARET_REGEX = /\d+:\d+(?::\d+(?:\.\d+)?)?(am|pm)?$/i

const deletePatterns = new Map([
	[/ [+−×÷] $/, 3],
	[/(am|pm)/i, 2],
])

export class Editor {
	readonly #before = createSignal("")
	get caretContext(): string { return this.#before[0]() }
	private set caretContext(v: string) { this.#before[1](v) }

	get #range(): [number, number] {
		const end = this.input.value.length
		return [this.input.selectionStart ?? end, this.input.selectionEnd ?? end]
	}

	#inputElement: HTMLInputElement | undefined
	get input(): HTMLInputElement {
		if (!this.#inputElement) throw new Error("Editor used before its input field was attached")
		return this.#inputElement
	}

	readonly #sync = (): void => { this.caretContext = this.before() }

	attach(el: HTMLInputElement): void {
		this.#inputElement = el
		for (const type of ["input", "select", "keyup", "pointerup", "focus"]) {
			el.addEventListener(type, this.#sync)
		}
		document.addEventListener("selectionchange", this.#sync)
	}

	#changed(): void {
		this.input.dispatchEvent(new Event("input", { bubbles: true }))
		if (document.activeElement !== this.input) this.input.focus({ preventScroll: true })
	}

	before(): string {
		return this.input.value.slice(0, this.#range[0])
	}

	insert(text: string): void {
		const [start, end] = this.#range
		this.replaceRange(text, start, end)
	}

	replaceBefore(count: number, text: string): void {
		const [start] = this.#range
		this.replaceRange(text, Math.max(0, start - count), start)
	}

	backspace(): void {
		const [start, end] = this.#range
		if (start !== end) return this.replaceRange("", start, end)
		if (start === 0) return
		let toDelete = 1
		for (const [pattern, length] of deletePatterns) {
			if (pattern.exec(this.before())) {
				toDelete = length
				break
			}
		}
		this.replaceBefore(toDelete, "")
	}

	replaceRange(text: string, start: number, end: number) {
		this.input.setRangeText(text, start, end, "end")
		this.#changed()
	}

	set(text: string): void {
		this.replaceRange(text, 0, this.input.value.length)
	}

	paren(): void {
		const before = this.before()
		let depth = 0
		for (const c of before) {
			depth += c === "(" ? 1 : c === ")" ? -1 : 0
		}
		this.insert(depth > 0 && END_REGEX.test(before) ? ")" : "(")
	}

	ampm(): void {
		const match = TIME_BEFORE_CARET_REGEX.exec(this.before())
		if (!match) return
		const suffix = match[1]?.toLowerCase()
		if (!suffix) {
			this.insert("am")
		} else {
			this.replaceBefore(2, suffix === "am" ? "pm" : "")
		}
	}

	canAmPm(): boolean {
		return TIME_BEFORE_CARET_REGEX.test(this.caretContext)
	}
}
