const rawApiBase = import.meta.env.VITE_API_BASE || 'http://localhost:8000'
export const API_BASE = rawApiBase.replace(/\/+$/, '')

const derivedWsBase = API_BASE.replace(/^http/, 'ws')
const rawWsBase = import.meta.env.VITE_WS_BASE || derivedWsBase
export const WS_BASE = rawWsBase.replace(/\/+$/, '')
