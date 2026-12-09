<script setup lang="ts">
/**
 * Миниатюра фото в строке реестра: квадрат со снимком, а если фото нет или
 * оно не открылось — иконка на сером фоне, чтобы строки не прыгали по высоте.
 * Размеры как у аватаров в каноне: sm — 24px (таблицы и чипы), md — 32px
 * (карточки, строки с двумя подписями), lg — 40px: крупная миниатюра там, где
 * снимок несёт смысл и должен читаться (реестр полей).
 */
import { ImageIcon } from '@lucide/vue'
import { computed, ref, watch } from 'vue'

const props = withDefaults(
  defineProps<{
    /** Публичный адрес фото; пусто — показываем заглушку. */
    src?: string | null
    alt?: string
    size?: 'sm' | 'md' | 'lg'
  }>(),
  { src: '', alt: '', size: 'sm' },
)

const sizeClass = computed(() => (props.size === 'lg' ? 'size-10' : props.size === 'md' ? 'size-8' : 'size-6'))
const iconSize = computed(() => (props.size === 'lg' ? 18 : props.size === 'md' ? 16 : 14))

// Ошибка загрузки запоминается на конкретный адрес: когда фото подменили,
// снимок пробуем показать заново.
const failed = ref(false)
watch(
  () => props.src,
  () => {
    failed.value = false
  },
)
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted text-muted-foreground"
    :class="sizeClass"
  >
    <img
      v-if="src && !failed"
      :src="src"
      :alt="alt"
      loading="lazy"
      decoding="async"
      class="size-full object-cover"
      @error="failed = true"
    />
    <ImageIcon v-else :size="iconSize" aria-hidden="true" />
  </span>
</template>
