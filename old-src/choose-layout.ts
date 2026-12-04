import { type Shape, SHAPES, shapeSize } from "./shapes"

export type { Shape }
export type DisplayAt = "top" | "left"

export type Layout = {
	shape: Shape,
	keySizePx: number,
	expandPickers: boolean,
	displayAt: DisplayAt,
	blockSize: { w: number, h: number },
	displaySize: { w: number, h: number },
	score: number,
}

export const SIZES = {
	gap: 6,
	panelGap: 8,
	minKeyPx: 52,
	keyComfortPx: 72,
	maxKeyPx: 80,
	minDisplayPx: { w: 180, h: 96 },
	displayEnough: { w: 360, h: 220 },
}

const WEIGHTS = { display: 3, key: 2, pickers: 0.4, tall: 0.05 }

const fit = (space: number, n: number, gap = SIZES.gap) => (space - (n - 1) * gap) / n

export function candidates(width: number, height: number): Layout[] {
	const { gap, panelGap, minKeyPx, maxKeyPx, minDisplayPx } = SIZES
	const out: Layout[] = []
	for (const shape of Object.keys(SHAPES) as Shape[]) {
		for (const expandPickers of [false, true]) {
			if (shape === "tall" && expandPickers) continue
			const { cols, rows } = shapeSize(shape, expandPickers)
			for (const displayAt of ["top", "left"] as DisplayAt[]) {
				const spaceW = displayAt === "left" ? width - minDisplayPx.w - panelGap : width
				const spaceH = displayAt === "top" ? height - minDisplayPx.h - panelGap : height
				const keySizePx = Math.floor(Math.min(maxKeyPx, fit(spaceW, cols), fit(spaceH, rows)))
				if (keySizePx < minKeyPx) continue
				const blockW = cols * keySizePx + (cols - 1) * gap
				const blockH = rows * keySizePx + (rows - 1) * gap
				const displaySize = (displayAt === "top"
					? { w: width, h: height - blockH - panelGap }
					: { w: width - blockW - panelGap, h: height }
				)
				out.push({
					shape,
					keySizePx,
					expandPickers,
					displayAt,
					blockSize: { w: blockW, h: blockH },
					displaySize,
					score: 0,
				})
			}
		}
	}
	for (const c of out) {
		c.score = score(c)
	}
	return out
}

function score(c: Layout): number {
	const { displayEnough, minKeyPx, keyComfortPx } = SIZES
	const d = (
		(Math.min(c.displaySize.w, displayEnough.w) / displayEnough.w)
		* (Math.min(c.displaySize.h, displayEnough.h) / displayEnough.h)
	)
	const k = (Math.min(c.keySizePx, keyComfortPx) - minKeyPx) / (keyComfortPx - minKeyPx)
	return (WEIGHTS.display * d
		+ WEIGHTS.key * k
		+ (c.expandPickers ? WEIGHTS.pickers : 0)
		+ (c.shape === "tall" ? WEIGHTS.tall : 0)
	)
}

export function chooseLayout(w: number, h: number): Layout {
	const best = candidates(w, h).sort((a, b) => b.score - a.score)[0]
	return best ?? tooSmall(w, h)
}

function tooSmall(w: number, h: number): Layout {
	const { minKeyPx, gap, panelGap, minDisplayPx } = SIZES
	const { rows, cols } = shapeSize("tall")
	const blockH = rows * minKeyPx + (rows - 1) * gap
	return {
		shape: "tall",
		keySizePx: minKeyPx,
		expandPickers: false,
		displayAt: "top",
		displaySize: { w, h: Math.max(minDisplayPx.h, h - blockH - panelGap) },
		blockSize: { w: cols * minKeyPx + (cols - 1) * gap, h: blockH },
		score: 0,
	}
}
