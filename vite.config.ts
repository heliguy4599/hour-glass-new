import solid from '@solidjs/vite-plugin'
import { defineConfig } from 'vite'
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
	devtools: { apply: 'serve' },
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
