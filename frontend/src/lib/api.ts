const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  }
  if (token) {
    headers['Authorization'] = `Bearer ${token}`
  }

  const res = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  })

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Request failed' }))
    throw new Error(error.detail || `HTTP ${res.status}`)
  }

  return res.json()
}

// Lawyers
export function fetchLawyers(params?: {
  specialty?: string
  jurisdiction?: string
  language?: string
  page?: number
  page_size?: number
  sort_by?: string
}) {
  const searchParams = new URLSearchParams()
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        searchParams.set(key, String(value))
      }
    })
  }
  const query = searchParams.toString()
  return request<import('@/types').LawyerListResponse>(
    `/lawyers${query ? `?${query}` : ''}`,
  )
}

export function fetchLawyer(id: string) {
  return request<import('@/types').Lawyer>(`/lawyers/${id}`)
}

// Consult (SSE streaming)
export async function* consultStream(
  message: string,
  history: import('@/types').ChatMessage[],
): AsyncGenerator<string> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}/consult`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ message, history }),
  })

  if (!res.ok || !res.body) {
    throw new Error('Failed to connect to AI')
  }

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split('\n')
    buffer = lines.pop() || ''

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6)
        if (data === '[DONE]') return
        yield data
      }
    }
  }
}

export function matchLawyers(messages: import('@/types').ChatMessage[]) {
  return request<import('@/types').ConsultMatchResponse>('/consult/match', {
    method: 'POST',
    body: JSON.stringify({ messages }),
  })
}

export function refineLawyers(
  messages: import('@/types').ChatMessage[],
  currentMatches: import('@/types').LawyerMatchResult[],
  refinement: string,
) {
  return request<import('@/types').ConsultMatchResponse>('/consult/refine', {
    method: 'POST',
    body: JSON.stringify({
      messages,
      current_matches: currentMatches,
      refinement,
    }),
  })
}

// Auth
export function login(email: string, password: string) {
  return request<{ access_token: string; user: import('@/types').User }>(
    '/auth/login',
    {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    },
  )
}

export function register(email: string, password: string, name: string) {
  return request<{ access_token: string; user: import('@/types').User }>(
    '/auth/register',
    {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    },
  )
}

export function getCurrentUser() {
  return request<import('@/types').User>('/auth/me')
}

// Contact
export function contactLawyer(data: {
  lawyer_id: string
  case_summary: string
  user_name: string
  user_email: string
  user_phone?: string
}) {
  return request('/contact', {
    method: 'POST',
    body: JSON.stringify(data),
  })
}
