import { ref, onUnmounted } from 'vue'

export interface Toast {
  id: number
  title: string
  message?: string
  type: 'success' | 'info' | 'warning' | 'danger'
  time: string
  duration: number
  showProgress: boolean
  onClick?: () => void
  autoCloseOnClick?: boolean
}

export interface UseToastOptions {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center'
  maxToasts?: number
}

export function useToast(options: UseToastOptions = {}) {
  const {
    position = 'top-right',
    maxToasts = 5
  } = options

  const toasts = ref<Toast[]>([])
  const progressMap = ref<Record<number, number>>({})
  const timers = ref<Record<number, { interval: number; remaining: number; start: number }>>({})

  const positionClasses = (): string => {
    switch (position) {
      case 'top-left':
        return 'top-4 left-4 items-start'
      case 'top-right':
        return 'top-4 right-4 items-end'
      case 'bottom-left':
        return 'bottom-4 left-4 items-start'
      case 'bottom-right':
        return 'bottom-4 right-4 items-end'
      case 'top-center':
        return 'top-4 left-1/2 -translate-x-1/2 items-center'
      case 'bottom-center':
        return 'bottom-4 left-1/2 -translate-x-1/2 items-center'
      default:
        return 'top-4 right-4 items-end'
    }
  }

  const transitionName = (): string => position.startsWith('top') ? 'toast-top' : 'toast-bottom'

  const addToast = (
    title: string,
    type: Toast['type'] = 'info' as const,
    duration = 5000,
    showProgress = true,
    message?: string,
    onClick?: () => void,
    autoCloseOnClick = true
  ): void => {
    if (toasts.value.length >= maxToasts) {
      removeToast(toasts.value[0].id)
    }

    const id = Date.now()
    const time = new Date().toLocaleTimeString()
    toasts.value.push({ 
      id, 
      title, 
      message, 
      type, 
      time, 
      duration, 
      showProgress,
      onClick,
      autoCloseOnClick
    })
    startTimer(id, duration)
  }

  const removeToast = (id: number): void => {
    toasts.value = toasts.value.filter((t) => t.id !== id)
    const timer = timers.value[id]
    if (timer) {
      clearInterval(timer.interval)
      delete timers.value[id]
    }
    delete progressMap.value[id]
  }

  const startTimer = (id: number, duration: number): void => {
    progressMap.value[id] = 100
    const startTime = Date.now()

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, duration - elapsed)
      progressMap.value[id] = (remaining / duration) * 100
      if (remaining <= 0) {
        removeToast(id)
      }
    }, 100) as number

    timers.value[id] = {
      interval,
      remaining: duration,
      start: startTime
    }
  }

  const pauseTimer = (id: number): void => {
    const t = timers.value[id]
    if (!t) return
    clearInterval(t.interval)
    const elapsed = Date.now() - t.start
    t.remaining = Math.max(0, t.remaining - elapsed)
  }

  const resumeTimer = (id: number): void => {
    const t = timers.value[id]
    if (!t) return
    const startTime = Date.now()
    t.start = startTime
    t.interval = setInterval(() => {
      const elapsed = Date.now() - startTime
      const remaining = Math.max(0, t.remaining - elapsed)
      progressMap.value[id] = (remaining / t.remaining) * 100
      if (remaining <= 0) removeToast(id)
    }, 100) as number
  }

  const toastClasses = (type: Toast['type']): string => {
    switch (type) {
      case 'success':
        return 'border-green-200 bg-green-50 text-green-800'
      case 'warning':
        return 'border-yellow-200 bg-yellow-50 text-yellow-800'
      case 'danger':
        return 'border-red-200 bg-red-50 text-red-800'
      default:
        return 'border-blue-200 bg-blue-50 text-blue-800'
    }
  }

  const iconContainerClass = (type: Toast['type']): string => {
    const base = 'rounded-full p-3 flex items-center justify-center'
    switch (type) {
      case 'success':
        return `${base} bg-green-100 text-green-600`
      case 'warning':
        return `${base} bg-yellow-100 text-yellow-600`
      case 'danger':
        return `${base} bg-red-100 text-red-600`
      default:
        return `${base} bg-blue-100 text-blue-600`
    }
  }

  const progressBarClass = (type: Toast['type']): string => {
    switch (type) {
      case 'success':
        return 'bg-green-500'
      case 'warning':
        return 'bg-yellow-500'
      case 'danger':
        return 'bg-red-500'
      default:
        return 'bg-blue-500'
    }
  }

  const iconName = (type: Toast['type']): string => {
    switch (type) {
      case 'success':
        return 'i-lucide-check-circle'
      case 'warning':
        return 'i-lucide-alert-triangle'
      case 'danger':
        return 'i-lucide-x-circle'
      default:
        return 'i-lucide-info'
    }
  }

  onUnmounted(() => {
    Object.values(timers.value).forEach((t) => clearInterval(t.interval))
  })

  return {
    toasts,
    progressMap,
    positionClasses: positionClasses(),
    transitionName: transitionName(),
    addToast,
    removeToast,
    pauseTimer,
    resumeTimer,
    toastClasses,
    iconContainerClass,
    progressBarClass,
    iconName
  }
}