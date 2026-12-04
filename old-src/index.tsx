/* @refresh reload */
import { render } from '@solidjs/web'
import { App } from './app'

import './index.css'

const root = document.getElementById('root')
document.addEventListener("touchstart", () => { }, { passive: true })

render(() => <App />, root!)
