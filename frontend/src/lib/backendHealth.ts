import { isSupabaseConfigured, supabase } from '@/lib/supabase'

export const BACKEND_PING_TIMEOUT_MS = 6000

export type BackendPingResult = {
  ok: boolean
  message: string | null
}

/**
 * Достаёт текст из того, что бросил вызов: `Error`, строка или объект ошибки
 * Supabase (`{ message, details, hint, code }`). Раньше не-`Error` приводился
 * через `String()`, и в окне «Сервер временно недоступен» вместо объяснения
 * появлялось «[object Object]» — то есть ровно в той ситуации, ради которой
 * окно и сделано.
 */
function errorText(e: unknown): string {
  if (typeof e === 'string') return e.trim()
  if (e instanceof Error) return e.message.trim()
  if (e && typeof e === 'object') {
    const o = e as Record<string, unknown>
    for (const key of ['message', 'error_description', 'details', 'hint']) {
      const value = o[key]
      if (typeof value === 'string' && value.trim()) return value.trim()
    }
  }
  return ''
}

export function normalizeBackendError(e: unknown): string {
  const raw = errorText(e)
  const lower = raw.toLowerCase()
  if (lower.includes('failed to fetch') || lower.includes('networkerror') || lower.includes('load failed')) {
    return 'Не удалось связаться с сервером. Проверьте интернет или доступность базы данных.'
  }
  if (lower.includes('timeout') || lower.includes('ожидан') || lower.includes('aborted')) {
    return 'Сервер не отвечает в отведённое время. Попробуйте позже.'
  }
  return raw || 'База данных временно недоступна.'
}

/** Лёгкий ping к Supabase/Postgres (не блокирует UI при вызове с таймаутом). */
export async function pingBackend(timeoutMs = BACKEND_PING_TIMEOUT_MS): Promise<BackendPingResult> {
  if (!isSupabaseConfigured() || !supabase) {
    return {
      ok: false,
      message:
        'Supabase не настроен. Добавьте VITE_SUPABASE_URL и VITE_SUPABASE_ANON_KEY в frontend/.env.local.',
    }
  }

  // Проверка выполняется и на странице входа, то есть от имени anon,
  // которому таблицы в public закрыты. Функция health_check() отвечает
  // на пинг, не давая доступа к данным.
  const query = supabase.rpc('health_check')
  const timeout = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('Превышено время ожидания ответа сервера')), timeoutMs)
  })

  try {
    const { error } = await Promise.race([query, timeout])
    if (error) throw error
    return { ok: true, message: null }
  } catch (e) {
    return { ok: false, message: normalizeBackendError(e) }
  }
}
