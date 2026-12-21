import { http } from './client'
import type { Country } from '../types'

export const countryApi = {
  all: () => http.get<Country[]>('/api/country').then((r) => r.data),
  byId: (id: number) => http.get<Country>(`/api/country/${id}`).then((r) => r.data),
}
