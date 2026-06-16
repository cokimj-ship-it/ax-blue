function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

function optional(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value : undefined;
}

export const env = {
  appUrl: optional('NEXT_PUBLIC_APP_URL') ?? 'http://localhost:3000',
  supabaseUrl: required('NEXT_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: required('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  supabaseServiceRoleKey: optional('SUPABASE_SERVICE_ROLE_KEY'),
  bizrouterApiKey: required('BIZROUTER_API_KEY'),
  bizrouterBaseUrl: optional('BIZROUTER_BASE_URL') ?? 'https://api.bizrouter.ai/v1',
  bizrouterModel: optional('BIZROUTER_MODEL') ?? 'openai/gpt-5.4.mini',
};
