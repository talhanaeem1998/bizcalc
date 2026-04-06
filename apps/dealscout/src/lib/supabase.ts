import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Only create client if env vars are set (allows app to work without Supabase during dev)
export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

export function isAuthEnabled(): boolean {
  return supabase !== null;
}

// Auth helpers
export async function signUp(email: string, password: string) {
  if (!supabase) throw new Error("Auth not configured");
  return supabase.auth.signUp({ email, password });
}

export async function signIn(email: string, password: string) {
  if (!supabase) throw new Error("Auth not configured");
  return supabase.auth.signInWithPassword({ email, password });
}

export async function signOut() {
  if (!supabase) throw new Error("Auth not configured");
  return supabase.auth.signOut();
}

export async function getUser() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function getSession() {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  return data.session;
}

// Database helpers for saved deals (when Supabase is connected)
export async function saveDealtoDB(deal: {
  name: string;
  financials: Record<string, unknown>;
  dealInputs: Record<string, unknown>;
}) {
  if (!supabase) return null;
  const user = await getUser();
  if (!user) return null;

  return supabase.from("deals").upsert({
    user_id: user.id,
    name: deal.name,
    financials: deal.financials,
    deal_inputs: deal.dealInputs,
    updated_at: new Date().toISOString(),
  });
}

export async function getDealsFromDB() {
  if (!supabase) return [];
  const user = await getUser();
  if (!user) return [];

  const { data } = await supabase
    .from("deals")
    .select("*")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  return data || [];
}

export async function deleteDealFromDB(id: string) {
  if (!supabase) return;
  return supabase.from("deals").delete().eq("id", id);
}
