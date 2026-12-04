export type Shape = "tall" | "wide" | "short"

export const SHAPES: Record<Shape, readonly string[]> = {
	tall: [
		"edit edit edit edit ops ",
		"unit swap swap swap ops ",
		"unit swap swap swap ops ",
		"unit swap swap swap ops ",
		"unit swap swap swap eq  ",
		"tabs tabs tabs tabs back",
	],
	wide: [
		"edit edit edit edit back ops ",
		"tabs unit swap swap swap ops ",
		"tabs unit swap swap swap ops ",
		"tabs unit swap swap swap ops ",
		"tabs unit swap swap swap eq  ",
	],
	short: [
		"tabs unit swap swap swap ops edit edit",
		"tabs unit swap swap swap ops edit edit",
		"tabs unit swap swap swap ops back back",
		"tabs unit swap swap swap ops eq   eq  ",
	],
}

export const PICKER_COLS = 4

export function shapeAreas(shape: Shape, expandPickers: boolean): readonly string[] {
	if (!expandPickers) return SHAPES[shape]
	const pick = "pick ".repeat(PICKER_COLS)
	return SHAPES[shape].map((row) => pick + row)
}

export function shapeSize(shape: Shape, expandPickers = false): {
	rows: number,
	cols: number,
} {
	const rows = shapeAreas(shape, expandPickers)
	return { rows: rows.length, cols: rows[0].trim().split(/\s+/).length }
}
