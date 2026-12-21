import axios, { AxiosError, type AxiosInstance } from 'axios'
import type { ProblemDetails } from '../types'

export const TOKEN_KEY = 'nour.accessToken'
export const ACCOUNT_KEY = 'nour.account'

/**
 * The single configured Axios instance. Every API module imports this and nothing else, so
 * the base URL, the token header and the error shape are defined once.
 */
export const http: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? '',
  headers: { 'Content-Type': 'application/json' },
  timeout: 25000,
})

/** Thrown for every non-2xx response, carrying the API's ProblemDetails. */
export class ApiError extends Error {
  readonly status: number
  readonly problem?: ProblemDetails

  constructor(status: number, message: string, problem?: ProblemDetails) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
  }
}

function readProblemMessage(problem?: ProblemDetails): string | undefined {
  if (!problem) return undefined
  if (problem.errors) {
    const first = Object.values(problem.errors).flat()[0]
    if (first) return first
  }
  return problem.detail ?? problem.title
}

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ProblemDetails>) => {
    const status = error.response?.status ?? 0
    const problem = error.response?.data
    const message =
      readProblemMessage(problem) ??
      (status === 0 ? 'The store could not be reached. Check your connection and try again.' : error.message)

    if (status === 401) {
      window.dispatchEvent(new CustomEvent('nour:unauthorized'))
    }

    return Promise.reject(new ApiError(status, message, problem))
  },
)
