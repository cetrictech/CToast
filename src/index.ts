import './toast.css'
import CToast from './components/CToast.vue'
import ToastPlugin from './plugin'
import { useToast, type Toast, type UseToastOptions } from './composables/useToast'
import type { App } from 'vue'

export { CToast, useToast, Toast, UseToastOptions }
export default ToastPlugin

export function installToast(app: App, options?: { position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center' }) {
  app.use(ToastPlugin, options)
}