/**
 * React Hooks for Backend API
 *
 * Custom React hooks for interacting with the backend API
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { backendApiClient, BackendApiError, ApiCallState, UseApiOptions } from './backend-client'

/**
 * Hook for fetching data from the backend API
 */
export function useBackendApi<T = any>(
  fetcher: () => Promise<T>,
  options: UseApiOptions = {}
): ApiCallState<T> {
  const [state, setState] = useState<ApiCallState<T>>({
    data: null,
    loading: true,
    error: null,
  })

  const fetchData = useCallback(async () => {
    setState({ data: null, loading: true, error: null })

    try {
      const result = await fetcher()
      setState({ data: result, loading: false, error: null })
      options.onSuccess?.(result)
    } catch (error) {
      const apiError = error instanceof BackendApiError ? error : new BackendApiError(
        error instanceof Error ? error.message : 'Unknown error',
        0
      )
      setState({ data: null, loading: false, error: apiError })
      options.onError?.(apiError)
    }
  }, [fetcher, options])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  return state
}

/**
 * Hook for fetching dashboard statistics
 */
export function useDashboardStats() {
  return useBackendApi(
    async () => {
      const response = await backendApiClient.getDashboardStats()
      return response.data?.stats
    }
  )
}

/**
 * Hook for fetching applications list
 */
export function useApplications(params: {
  status?: string
  country_id?: string
  visa_type?: string
  search?: string
  page?: number
  limit?: number
} = {}) {
  return useBackendApi(
    async () => {
      const response = await backendApiClient.listApplications(params)
      return response.data
    }
  )
}

/**
 * Hook for fetching countries
 */
export function useCountries(params: {
  isActive?: boolean
  search?: string
  page?: number
  limit?: number
} = {}) {
  return useBackendApi(
    async () => {
      const response = await backendApiClient.listCountries(params)
      return response.data
    }
  )
}

/**
 * Hook for creating an application with loading state
 */
export function useCreateApplication() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<BackendApiError | null>(null)

  const createApplication = useCallback(async (data: any) => {
    setLoading(true)
    setError(null)

    try {
      const response = await backendApiClient.createApplication(data)
      setLoading(false)
      return response.data?.application
    } catch (err) {
      const apiError = err instanceof BackendApiError ? err : new BackendApiError(
        err instanceof Error ? err.message : 'Unknown error',
        0
      )
      setError(apiError)
      setLoading(false)
      throw apiError
    }
  }, [])

  return { createApplication, loading, error }
}

/**
 * Hook for manual API calls with retry
 */
export function useApiCall() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<BackendApiError | null>(null)

  const execute = useCallback(async <T = any>(
    apiCall: () => Promise<T>,
    options: { retries?: number; delay?: number } = {}
  ): Promise<T | null> => {
    const { retries = 0, delay = 1000 } = options
    let lastError: BackendApiError | null = null

    for (let i = 0; i <= retries; i++) {
      setLoading(true)
      setError(null)

      try {
        const result = await apiCall()
        setLoading(false)
        return result
      } catch (err) {
        lastError = err instanceof BackendApiError ? err : new BackendApiError(
          err instanceof Error ? err.message : 'Unknown error',
          0
        )

        if (i < retries) {
          await new Promise(resolve => setTimeout(resolve, delay * (i + 1)))
        }
      }
    }

    setError(lastError)
    setLoading(false)
    return null
  }, [])

  return { execute, loading, error }
}

/**
 * Hook for paginated data with refetch
 */
export function usePaginatedData<T = any>(
  fetcher: (page: number, limit: number) => Promise<{
    items: T[]
    pagination: {
      page: number
      limit: number
      total: number
      total_pages: number
    }
  }>,
  initialPage: number = 1,
  itemsPerPage: number = 50
) {
  const [data, setData] = useState<T[]>([])
  const [page, setPage] = useState(initialPage)
  const [totalPages, setTotalPages] = useState(0)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<BackendApiError | null>(null)

  const fetchPage = useCallback(async (pageNum: number) => {
    setLoading(true)
    setError(null)

    try {
      const result = await fetcher(pageNum, itemsPerPage)
      setData(result.items)
      setPage(result.pagination.page)
      setTotalPages(result.pagination.total_pages)
      setTotal(result.pagination.total)
    } catch (err) {
      const apiError = err instanceof BackendApiError ? err : new BackendApiError(
        err instanceof Error ? err.message : 'Unknown error',
        0
      )
      setError(apiError)
    } finally {
      setLoading(false)
    }
  }, [fetcher, itemsPerPage])

  const nextPage = useCallback(() => {
    if (page < totalPages) {
      fetchPage(page + 1)
    }
  }, [page, totalPages, fetchPage])

  const prevPage = useCallback(() => {
    if (page > 1) {
      fetchPage(page - 1)
    }
  }, [page, fetchPage])

  const goToPage = useCallback((pageNum: number) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      fetchPage(pageNum)
    }
  }, [totalPages, fetchPage])

  const refetch = useCallback(() => {
    fetchPage(page)
  }, [page, fetchPage])

  useEffect(() => {
    fetchPage(initialPage)
  }, [initialPage, fetchPage])

  return {
    data,
    page,
    totalPages,
    total,
    loading,
    error,
    nextPage,
    prevPage,
    goToPage,
    refetch,
  }
}
