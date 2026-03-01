import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const publicAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const serverFunctionName = import.meta.env.VITE_SERVER_FUNCTION_NAME;

export const supabase = createClient(supabaseUrl, publicAnonKey);
export const serverUrl = `${supabaseUrl}/functions/v1/${serverFunctionName}`;
