import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey)

const unavailableError = {
  code: 'SUPABASE_NOT_CONFIGURED',
  details: '',
  hint: 'Configure Supabase environment variables to enable database features.',
  message: 'Supabase is not configured. Database requests are unavailable.',
}

function createUnavailableQuery() {
  const result = Promise.resolve({ data: null, error: unavailableError })
  const query = new Proxy({} as Record<string, unknown>, {
    get(_target, property) {
      if (property === 'then') return result.then.bind(result)
      if (property === 'catch') return result.catch.bind(result)
      if (property === 'finally') return result.finally.bind(result)
      return () => query
    },
  })
  return query
}

const unavailableClient = {
  from: () => createUnavailableQuery(),
  storage: {
    from: () => ({
      upload: async () => ({ data: null, error: unavailableError }),
      remove: async () => ({ data: null, error: unavailableError }),
      getPublicUrl: () => ({ data: { publicUrl: '' }, error: unavailableError }),
    }),
  },
} as unknown as SupabaseClient

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : unavailableClient
