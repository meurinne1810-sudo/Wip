import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL!,
  import.meta.env.VITE_SUPABASE_ANON_KEY!,
);

async function testConnection() {
  const { data, error } = await supabase
    .from("auth.users")
    .select("*")
    .limit(1);
  console.log("✅ Conectado a Supabase:", data || error);
}

testConnection();
