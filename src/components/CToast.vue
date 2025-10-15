<template>
    <div class="fixed z-[9999] flex flex-col gap-3 pointer-events-none" :class="positionClasses">
        <TransitionGroup :name="transitionName" tag="div" class="flex flex-col gap-3"
            :class="position.startsWith('bottom') ? 'flex-col-reverse' : ''">
            <div v-for="toast in toasts" :key="toast.id"
                class="pointer-events-auto flex flex-col bg-white border shadow-lg rounded-xl w-[360px] max-w-[90vw] overflow-hidden group"
                :class="[
                    toastClasses(toast.type),
                    toast.onClick ? 'cursor-pointer hover:shadow-xl transition-shadow' : ''
                ]" @mouseenter="pauseTimer(toast.id)" @mouseleave="resumeTimer(toast.id)" @click="handleToastClick(toast)">
                <div class="flex items-start p-4">
                    <div :class="iconContainerClass(toast.type)">
                        <UIcon :name="iconName(toast.type)" class="w-5 h-5" />
                    </div>

                    <div class="ml-3 flex-1 min-w-0">
                        <p class="font-semibold text-sm mb-0.5">{{ toast.title }}</p>
                        <p v-if="toast.message" class="text-xs opacity-80 leading-snug">
                            {{ toast.message }}
                        </p>
                        <p class="text-[10px] mt-1 opacity-60">{{ toast.time }}</p>
                    </div>

                    <button v-if="!toast.onClick" @click.stop="removeToast(toast.id)"
                        class="ml-3 text-gray-400 hover:text-gray-600 transition">
                        <UIcon name="i-lucide-x" class="w-4 h-4" />
                    </button>
                </div>

                <div v-if="toast.showProgress" class="h-[3px] w-full bg-black/10">
                    <div class="h-full transition-all duration-100 ease-linear" :class="progressBarClass(toast.type)"
                        :style="{ width: progressMap[toast.id] + '%' }"></div>
                </div>
            </div>
        </TransitionGroup>
    </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useToast, type Toast } from '../composables/useToast'

interface Props {
    position?:
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right'
    | 'top-center'
    | 'bottom-center'
}

const props = withDefaults(defineProps<Props>(), {
    position: 'top-right',
})

const position = ref(props.position)

const {
    toasts,
    progressMap,
    positionClasses,
    transitionName,
    addToast,
    removeToast,
    pauseTimer,
    resumeTimer,
    toastClasses,
    iconContainerClass,
    progressBarClass,
    iconName
} = useToast({ position: position.value })

defineExpose({ addToast, removeToast })

const handleToastClick = (toast: Toast) => {
    toast.onClick?.()
    if (toast.autoCloseOnClick !== false) {
        removeToast(toast.id)
    }
}
</script>