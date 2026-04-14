import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || '/api'

const api = axios.create({ baseURL: BASE, timeout: 30000 })

export const analyzeJob = (text) =>
  api.post('/analyze', { text }).then((r) => r.data)

export const fetchHistory = (limit = 20) =>
  api.get('/history', { params: { limit } }).then((r) => r.data)

export const fetchDemoExamples = () =>
  api.get('/demo/examples').then((r) => r.data)

export const clearHistory = () =>
  api.delete('/history').then((r) => r.data)
