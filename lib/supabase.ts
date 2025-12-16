
import { createClient } from '@supabase/supabase-js';

// ⚠️ REMPLACEZ CES VALEURS PAR CELLES DE VOTRE DASHBOARD SUPABASE ⚠️
// Dans un vrai projet, utilisez import.meta.env.VITE_SUPABASE_URL
const SUPABASE_URL = 'https://votre-projet.supabase.co';
const SUPABASE_ANON_KEY = 'votre-cle-publique-anon';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
