/**
 * Backend API Client
 *
 * TypeScript client for communicating with the Next.js backend API.
 * Handles authentication, error handling, request ID tracking.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_API_URL || 'http://localhost:3001'

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: {
    message: string
    code?: string
    details?: any
  }
  meta?: {
    request_id?: string
    timestamp: string
  }
}

export interface PaginatedResponse<T> {
  items: T[]
  pagination: {
    page: number
    limit: number
    total: number
    total_pages: number
  }
}

export interface Application {
  id: string
  visa_type: string
  destination_country: string
  purpose: string
  travel_date: string
  duration: string
  first_name: string
  last_name: string
  date_of_birth: string
  passport_number: string
  nationality: string
  email: string
  phone: string
  address: string
  status: 'pending' | 'under_review' | 'approved' | 'rejected' | 'additional_info_required'
  ocr_data?: any
  submitted_at?: string
  updated_at?: string
}

export interface Country {
  id: string
  name: string
  code: string
  iso3?: string
  numeric_code?: number
  region?: string
  subregion?: string
  continent?: string
  is_active: boolean
  requires_visa: boolean
  display_order: number
  flag_url?: string
}

export interface VisaType {
  id: string
  country_id: string
  name: string
  slug: string
  description?: string
  processing_days: number
  fee_amount?: number
  fee_currency: string
  required_documents: string[]
  form_fields: Record<string, any>
  is_active: boolean
  display_order: number
}

export interface DashboardStats {
  totalApplications: number
  pendingApplications: number
  approvedApplications: number
  activeCountries: number
  totalVisaTypes: number
}

class BackendApiError extends Error {
  constructor(
    message: string,
    public statusCode: number,
    public code?: string,
    public details?: any,
    public requestId?: string
  ) {
    super(message)
    this.name = 'BackendApiError'
  }
}

class BackendApiClient {
  private baseURL: string
  private timeout: number

  constructor(baseURL: string = API_BASE_URL, timeout: number = 30000) {
    this.baseURL = baseURL
    this.timeout = timeout
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`

    // Create AbortController for timeout
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), this.timeout)

    try {
      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      })

      clearTimeout(timeoutId)

      // Get request ID from response headers
      const requestId = response.headers.get('x-request-id') || undefined

      const data: ApiResponse<T> = await response.json()

      // Handle error responses
      if (!response.ok || !data.success) {
        throw new BackendApiError(
          data.error?.message || `HTTP ${response.status}`,
          response.status,
          data.error?.code,
          data.error?.details,
          requestId
        )
      }

      // Add request ID to response meta if not present
      if (!data.meta) {
        data.meta = { timestamp: new Date().toISOString() }
      }
      if (!data.meta.request_id) {
        data.meta.request_id = requestId
      }

      return data

    } catch (error) {
      clearTimeout(timeoutId)

      if (error instanceof BackendApiError) {
        throw error
      }

      if (error instanceof Error && error.name === 'AbortError') {
        throw new BackendApiError('Request timeout', 408, 'TIMEOUT')
      }

      throw new BackendApiError(
        error instanceof Error ? error.message : 'Unknown error',
        0,
        'UNKNOWN_ERROR'
      )
    }
  }

  // ============================================
  // APPLICATIONS
  // ============================================

  /**
   * List applications with filters
   */
  async listApplications(params: {
    status?: string
    country_id?: string
    visa_type?: string
    search?: string
    page?: number
    limit?: number
    from?: string
    to?: string
  } = {}): Promise<ApiResponse<PaginatedResponse<Application>>> {
    const searchParams = new URLSearchParams()
    if (params.status) searchParams.set('status', params.status)
    if (params.country_id) searchParams.set('country_id', params.country_id)
    if (params.visa_type) searchParams.set('visa_type', params.visa_type)
    if (params.search) searchParams.set('search', params.search)
    if (params.page) searchParams.set('page', params.page.toString())
    if (params.limit) searchParams.set('limit', params.limit.toString())
    if (params.from) searchParams.set('from', params.from)
    if (params.to) searchParams.set('to', params.to)

    const query = searchParams.toString()
    return this.request<PaginatedResponse<Application>>(`/api/applications${query ? `?${query}` : ''}`)
  }

  /**
   * Get application by ID
   */
  async getApplication(id: string): Promise<ApiResponse<{ application: Application }>> {
    return this.request<{ application: Application }>(`/api/applications/${id}`)
  }

  /**
   * Create new application
   */
  async createApplication(data: Partial<Application>): Promise<ApiResponse<{ application: Application }>> {
    return this.request<{ application: Application }>('/api/applications', {
      method: 'POST',
      body: JSON.stringify(data),
    })
  }

  /**
   * Update application status
   */
  async updateApplicationStatus(
    id: string,
    status: string,
    reason?: string
  ): Promise<ApiResponse<{ application: Application }>> {
    return this.request<{ application: Application }>(`/api/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, reason }),
    })
  }

  /**
   * Add note to application
   */
  async addApplicationNote(
    id: string,
    note: string,
    isInternal: boolean = true
  ): Promise<ApiResponse<{ note: any }>> {
    return this.request<{ note: any }>(`/api/applications/${id}/notes`, {
      method: 'POST',
      body: JSON.stringify({ note, is_internal: isInternal }),
    })
  }

  // ============================================
  // COUNTRIES
  // ============================================

  /**
   * List countries
   */
  async listCountries(params: {
    isActive?: boolean
    search?: string
    page?: number
    limit?: number
  } = {}): Promise<ApiResponse<PaginatedResponse<Country>>> {
    const searchParams = new URLSearchParams()
    if (params.isActive !== undefined) searchParams.set('isActive', params.isActive.toString())
    if (params.search) searchParams.set('search', params.search)
    if (params.page) searchParams.set('page', params.page.toString())
    if (params.limit) searchParams.set('limit', params.limit.toString())

    const query = searchParams.toString()
    return this.request<PaginatedResponse<Country>>(`/api/countries${query ? `?${query}` : ''}`)
  }

  /**
   * Get country by ID
   */
  async getCountry(id: string): Promise<ApiResponse<{ country: Country }>> {
    return this.request<{ country: Country }>(`/api/countries/${id}`)
  }

  // ============================================
  // VISA TYPES
  // ============================================

  /**
   * List visa types
   */
  async listVisaTypes(params: {
    country_id?: string
    is_active?: boolean
    search?: string
    page?: number
    limit?: number
  } = {}): Promise<ApiResponse<{ visa_types: VisaType[] }>> {
    const searchParams = new URLSearchParams()
    if (params.country_id) searchParams.set('country_id', params.country_id)
    if (params.is_active !== undefined) searchParams.set('is_active', params.is_active.toString())
    if (params.search) searchParams.set('search', params.search)
    if (params.page) searchParams.set('page', params.page.toString())
    if (params.limit) searchParams.set('limit', params.limit.toString())

    const query = searchParams.toString()
    return this.request<{ visa_types: VisaType[] }>(`/api/visa-types${query ? `?${query}` : ''}`)
  }

  /**
   * Get visa type by ID
   */
  async getVisaType(id: string): Promise<ApiResponse<{ visa_type: VisaType }>> {
    return this.request<{ visa_type: VisaType }>(`/api/visa-types/${id}`)
  }

  // ============================================
  // DASHBOARD
  // ============================================

  /**
   * Get dashboard statistics
   */
  async getDashboardStats(): Promise<ApiResponse<{ stats: DashboardStats }>> {
    return this.request<{ stats: DashboardStats }>('/api/dashboard/stats')
  }

  // ============================================
  // HEALTH
  // ============================================

  /**
   * Check API health
   */
  async checkHealth(): Promise<{ status: string; timestamp: string }> {
    try {
      const response = await fetch(`${this.baseURL}/health`, {
        method: 'GET',
      })
      return response.json()
    } catch (error) {
      throw new BackendApiError('Health check failed', 0, 'HEALTH_CHECK_ERROR')
    }
  }
}

// Singleton instance
export const backendApiClient = new BackendApiClient()

// Export error class for use in components
export { BackendApiError }

// Types for React hooks
export interface ApiCallState<T> {
  data: T | null
  loading: boolean
  error: BackendApiError | null
}

export interface UseApiOptions {
  onSuccess?: (data: any) => void
  onError?: (error: BackendApiError) => void
}
