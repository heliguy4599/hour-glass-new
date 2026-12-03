let label: HTMLLabelElement | undefined

export function tick() {
	if ("vibrate" in navigator) {
		navigator.vibrate(10)
		return
	}
	if (!label) {
		label = document.createElement("label")
		const sw = document.createElement("input")
		sw.type = "checkbox"
		sw.setAttribute("switch", "")
		label.append(sw)
		label.style.display = "none"
		document.body.append(label)
	}
	label.click()
}
