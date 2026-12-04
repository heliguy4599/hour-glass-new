export type Theme = Readonly<Record<
	| "bg"
	| "panel"
	| "key"
	| "accent"
	| "accentInk"
	| "accentish"
	| "accentishInk"
	| "destructive"
	| "destructiveish"
	| "ink"
	| "inkMuted"
	| "unitInk"
	| "date"
	| "dateInk"
	| "time"
	| "timeInk"
	| "dur"
	| "durInk"
	,
	string
>>

export const dark: Theme = {
	bg: "#141416",
	panel: "#1f1f23",
	key: "#2a2a2f",
	accent: "#6d8dff",
	accentInk: "#0c1430",
	accentish: "#24304d",
	accentishInk: "#b6c8f5",
	destructive: "#ff8a80",
	destructiveish: "#4f2420",
	ink: "#ececf0",
	inkMuted: "#9a9aa2",
	unitInk: "#cfb6f7",
	date: "#1f3a22",
	dateInk: "#a5dba0",
	time: "#3d2f14",
	timeInk: "#f1cc85",
	dur: "#2f2346",
	durInk: "#cfb6f7",
}

export const light: Theme = {
	bg: "#f4f2ee",
	panel: "#ffffff",
	key: "#e8e5df",
	accent: "#3358d4",
	accentInk: "#ffffff",
	accentish: "#dfe6f6",
	accentishInk: "#2a4690",
	destructive: "#b3261e",
	destructiveish: "#f3cdc9",
	ink: "#1b1b1d",
	inkMuted: "#6f6e72",
	unitInk: "#57348f",
	date: "#dff0dc",
	dateInk: "#255c22",
	time: "#f6e8cf",
	timeInk: "#7a520c",
	dur: "#ebe3f7",
	durInk: "#57348f",
}

export const shared = {
	radius: "12px",
	gap: "8px",
	font: '16px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, Cantarell, sans-serif',
	disabledOpacity: "0.4",
} as const
