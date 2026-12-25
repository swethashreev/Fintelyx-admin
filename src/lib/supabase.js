// Frontend-only mode: exports the local in-memory / localStorage mock client.
// No Supabase backend requests, keys, or network calls are made.
import { mockSupabase } from './mockSupabase'

export const isSupabaseConfigured = true
export const supabase = mockSupabase
