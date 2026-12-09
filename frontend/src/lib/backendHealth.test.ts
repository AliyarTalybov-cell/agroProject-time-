import { describe, expect, it } from 'vitest'
import { normalizeBackendError } from './backendHealth'

describe('normalizeBackendError', () => {
  it('объект ошибки Supabase превращает в понятный текст, а не в [object Object]', () => {
    // Так выглядит ошибка supabase-js, когда сервер не отвечает: это не Error,
    // а обычный объект.
    const supabaseError = {
      message: 'TypeError: Failed to fetch',
      details: 'TypeError: Failed to fetch',
      hint: '',
      code: '',
    }
    const text = normalizeBackendError(supabaseError)
    expect(text).toBe('Не удалось связаться с сервером. Проверьте интернет или доступность базы данных.')
    expect(text).not.toContain('[object Object]')
  })

  it('берёт message у обычной ошибки', () => {
    expect(normalizeBackendError(new Error('Failed to fetch'))).toBe(
      'Не удалось связаться с сервером. Проверьте интернет или доступность базы данных.',
    )
    expect(normalizeBackendError(new Error('Превышено время ожидания ответа сервера'))).toBe(
      'Сервер не отвечает в отведённое время. Попробуйте позже.',
    )
  })

  it('понимает строку и поле error_description', () => {
    expect(normalizeBackendError('NetworkError when attempting to fetch resource.')).toBe(
      'Не удалось связаться с сервером. Проверьте интернет или доступность базы данных.',
    )
    expect(normalizeBackendError({ error_description: 'Request aborted' })).toBe(
      'Сервер не отвечает в отведённое время. Попробуйте позже.',
    )
  })

  it('незнакомый текст отдаёт как есть', () => {
    expect(normalizeBackendError(new Error('Пользователь не найден'))).toBe('Пользователь не найден')
  })

  it('пустое или непонятное значение заменяет общим текстом', () => {
    for (const value of [null, undefined, {}, { code: '500' }, '', 42]) {
      const text = normalizeBackendError(value)
      expect(text).toBe('База данных временно недоступна.')
    }
  })
})
