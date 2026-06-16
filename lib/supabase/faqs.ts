import { createSupabaseServerClient } from '@/lib/supabase/server';

export type FaqRow = {
  id: number;
  category: string | null;
  question: string | null;
  answer: string | null;
  source: string | null;
};

export async function getFaqs(limit = 3): Promise<FaqRow[]> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from('faqs')
    .select('id, category, question, answer, source')
    .order('id', { ascending: true })
    .limit(limit);

  if (error) {
    throw error;
  }

  return data ?? [];
}
