import { createClient } from "@supabase/supabase-js"

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_API_KEY;

console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Key exists:', !!supabaseKey);

if(!supabaseUrl || !supabaseKey){
	throw new Error("Missing supabase url or key")
}

export const supabase = createClient(supabaseUrl, supabaseKey)
