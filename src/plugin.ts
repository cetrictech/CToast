import { createApp, App, Plugin, h } from 'vue'
import CToast from './components/CToast.vue'
import { useToast } from './composables/useToast'

export default {
  install(app: App, options: { position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center' } = {}) {
    const toastRoot = document.createElement('div')
    document.body.appendChild(toastRoot)
    const toastInstance = createApp(CToast, {
      position: options.position || 'top-right'
    })
    toastInstance.mount(toastRoot)

    const toast = useToast({ position: options.position || 'top-right' })
    app.provide('toast', toast)
    app.config.globalProperties.$toast = toast
  }
} satisfies Plugin