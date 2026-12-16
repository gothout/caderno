import { createApp } from 'vue'
import App from './App.vue'
import './style.css'
import './reader.css'
import './mobile.css'

createApp(App).mount('#app')
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () =>
    navigator.serviceWorker.register('./sw.js').catch(console.warn),
  )
}
