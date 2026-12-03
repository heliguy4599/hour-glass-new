import { execSync } from "node:child_process"
import solid from "@solidjs/vite-plugin"
import { defineConfig } from "vite"
import { VitePWA } from "vite-plugin-pwa"

const commit = (process.env.GITHUB_SHA ?? execSync("git rev-parse HEAD").toString()).trim().slice(0, 7)

export default defineConfig({
	define: { __COMMIT__: JSON.stringify(commit) },
	devtools: { apply: "serve" },
	base: "/hour-glass-new/",
	plugins: [
		solid(),
		VitePWA({
			registerType: "autoUpdate",
			pwaAssets: { image: "public/favicon.svg", injectThemeColor: false },
			manifest: {
				name: "Hourglass",
				short_name: "Hourglass",
				description: "Expression-based time calculator",
				display: "standalone",
				theme_color: "#141416",
				background_color: "#141416"
			}
		}),
	],
})
