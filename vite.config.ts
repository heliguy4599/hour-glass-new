import { execSync } from "node:child_process"
import solid from "@solidjs/vite-plugin"
import { defineConfig, type Plugin } from "vite"
import { VitePWA } from "vite-plugin-pwa"

import { theme_keys, light, dark, shared } from "./src/theme.ts"

const commit = (process.env.GITHUB_SHA ?? execSync("git rev-parse HEAD").toString()).trim().slice(0, 7)

const sharedVars = Object.entries(shared).map(([k, v]) => `--${k}:${v};`).join("")
const themeVars = theme_keys.map((k) => `--${k}:light-dark(${light[k]},${dark[k]});`).join("")
const themePlugin: Plugin = {
	name: "app-theme",
	transformIndexHtml: () => [{
		tag: "style",
		injectTo: "head-prepend",
		children: `:root{color-scheme:light dark;${themeVars}${sharedVars}}`,
	}, {
		tag: "meta",
		injectTo: "head",
		attrs: { name: "theme-color", media: "(prefers-color-scheme: light)", content: light.bg },
	}, {
		tag: "meta",
		injectTo: "head",
		attrs: { name: "theme-color", media: "(prefers-color-scheme: dark)", content: dark.bg },
	}],
}

export default defineConfig({
	define: { __COMMIT__: JSON.stringify(commit) },
	devtools: { apply: "serve" },
	base: "/hour-glass-new/",
	plugins: [
		solid(),
		themePlugin,
		VitePWA({
			registerType: "autoUpdate",
			pwaAssets: { image: "public/favicon.svg", injectThemeColor: false },
			manifest: {
				name: "Hourglass",
				short_name: "Hourglass",
				description: "Expression-based time calculator",
				display: "standalone",
				theme_color: dark.bg,
				background_color: dark.bg
			}
		}),
	],
})
