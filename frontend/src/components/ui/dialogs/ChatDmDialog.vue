<script setup lang="ts">
/**
 * «Кому написать» — Dialog shadcn-vue: поле поиска (Input) и список найденных
 * сотрудников в ScrollArea. Ищет сервер (dmSearch на странице): весь штат
 * разом не выгружается, список появляется с третьего символа запроса.
 */
import type { EmployeeRow } from '@/lib/employeesSupabase'
import { Search } from '@lucide/vue'
import { computed } from 'vue'
import { Input } from '@/components/ui/shadcn/input'
import { ScrollArea } from '@/components/ui/shadcn/scroll-area'
import UiModal from '@/components/ui/UiModal.vue'

/** Столько же, сколько на странице: короче — запрос к базе не уходит. */
const MIN_QUERY_CHARS = 2

const props = defineProps<{ results: EmployeeRow[]; loading: boolean }>()
const search = defineModel<string>('search', { required: true })
const emit = defineEmits<{ close: []; pick: [row: EmployeeRow] }>()

/** Подпись вместо пустого списка: до двух символов — подсказка, дальше — результат поиска. */
const emptyHint = computed(() => {
  if (search.value.trim().length < MIN_QUERY_CHARS) return 'Начните вводить фамилию, должность или почту'
  return props.loading ? 'Поиск…' : 'Никого не нашли'
})

function name(row: EmployeeRow) {
  return row.display_name?.trim() || row.email || ''
}

/** Должность, а без неё — роль по-русски (в базе роли хранятся как manager / worker). */
function roleLabel(row: EmployeeRow) {
  if (row.position?.trim()) return row.position.trim()
  if (row.role === 'manager') return 'Руководитель'
  if (row.role === 'worker') return 'Сотрудник'
  return ''
}
</script>

<template>
  <UiModal title="Кому написать" description="Личный диалог с сотрудником" :max-width="460" @close="emit('close')">
    <div class="relative">
      <Search class="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
      <Input v-model="search" type="search" placeholder="Поиск по сотрудникам…" class="pl-9" autocomplete="off" autofocus />
    </div>
    <ScrollArea class="tw-scope h-72 rounded-lg border">
      <div class="grid p-1">
        <button
          v-for="row in results"
          :key="row.id"
          type="button"
          class="hover:bg-accent focus-visible:bg-accent flex w-full items-center justify-between gap-3 rounded-md px-2 py-2 text-left text-sm outline-none"
          @click="emit('pick', row)"
        >
          <span class="truncate font-medium">{{ name(row) }}</span>
          <span class="text-muted-foreground shrink-0 text-xs">{{ roleLabel(row) }}</span>
        </button>
        <p v-if="!results.length" class="text-muted-foreground px-3 py-8 text-center text-sm">
          {{ emptyHint }}
        </p>
      </div>
    </ScrollArea>
  </UiModal>
</template>
