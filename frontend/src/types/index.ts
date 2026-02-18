export interface BarAdmission {
  country: string
  state?: string
  license: string
  year: number
}

export interface LegalCase {
  id: string
  case_title: string
  case_type: string
  year: number
  outcome: 'won' | 'lost' | 'settled'
  description: string
  document_url?: string
}

export interface Lawyer {
  id: string
  name: string
  avatar?: string
  firm: string
  jurisdiction: string[]
  license_number: string
  years_of_practice: number
  specialties: string[]
  cases_handled: number
  win_rate: number
  contact_email: string
  contact_phone?: string
  bio: string
  language: string[]
  bar_admissions: BarAdmission[]
  past_cases?: LegalCase[]
}

export interface LawyerMatchResult {
  lawyer: Lawyer
  match_score: number
  match_reason: string
}

export interface LawyerListResponse {
  lawyers: Lawyer[]
  total: number
  page: number
  page_size: number
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
}

export interface ConsultMatchResponse {
  case_type: string
  case_summary: string
  matches: LawyerMatchResult[]
}

export interface User {
  id: string
  email: string
  name: string
  locale: string
  created_at: string
}

export interface AuthState {
  user: User | null
  token: string | null
  isAuthenticated: boolean
}
