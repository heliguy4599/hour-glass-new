/* @refresh reload */
import { render } from '@solidjs/web'
import { Keypad } from './keypad/keypad'
import { Display } from './display/display'

import './app.css'

const App = () => {
	return <main class="app">
		<div class="build-tag">{import.meta.env.DEV ? "Live" : `Built from: ${__COMMIT__}`}</div>
		<Display />
		<Keypad orientation="vertical" />
	</main>
}

const root = document.getElementById('root')
document.addEventListener("touchstart", () => { }, { passive: true })
render(() => <App />, root!)
