const apiBase =
  typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL
    ? String(import.meta.env.VITE_API_URL).replace(/\/$/, '')
    : ''

// Gửi cả yêu cầu DELETE dưới dạng JSON để máy chủ kiểm tra cùng một quy tắc.
export function requestOptions(method, body, csrf = '') {
  return {
    method,
    credentials: apiBase ? 'include' : 'same-origin',
    headers: { 'Content-Type': 'application/json', 'X-GreenSpace': '1', 'X-CSRF-Token': csrf },
    body: method === 'GET' ? undefined : JSON.stringify(body ?? {}),
  }
}

export async function api(url, method = 'GET', body, csrf = '') {
  const res = await fetch(apiBase + '/api/' + url, requestOptions(method, body, csrf)).catch(() => {
    throw Error('Không kết nối được với máy chủ. Hãy thử lại.')
  })
  const data = await res.json().catch(() => {
    throw Object.assign(Error('Máy chủ chưa sẵn sàng.'), { status: res.status })
  })
  if (!res.ok) throw Object.assign(Error(data.error), { status: res.status })
  return data
}
