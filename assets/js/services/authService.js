/* ==========================================================================
   Mahabir Furniture — Admin Authentication Service (Supabase Auth + Demo Mode)
   ========================================================================== */

import { getSupabaseClient, isSupabaseConfigured } from '../supabaseClient.js';

const DEMO_SESSION_KEY = 'mahabir_demo_admin_session';

export async function getAdminSession() {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) return { authenticated: false, mode: 'supabase', user: null };

      // Verify user exists in public.admin_users under RLS
      const { data: adminRow, error } = await supabase
        .from('admin_users')
        .select('user_id, email, full_name')
        .eq('user_id', session.user.id)
        .maybeSingle();

      if (error || !adminRow) {
        return {
          authenticated: false,
          mode: 'supabase',
          user: session.user,
          error: 'Signed-in account is not authorized in admin_users.',
        };
      }
      return {
        authenticated: true,
        mode: 'supabase',
        user: { ...session.user, full_name: adminRow.full_name || session.user.email },
      };
    }
  }

  const demoUser = localStorage.getItem(DEMO_SESSION_KEY);
  return {
    authenticated: Boolean(demoUser),
    mode: 'local_showcase',
    user: demoUser ? { email: demoUser, full_name: 'Showroom Curator (Local Preview)' } : null,
  };
}

export async function signInAdmin(email, password) {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (!supabase) throw new Error('Supabase client could not be loaded.');

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;

    const { data: adminRow, error: adminErr } = await supabase
      .from('admin_users')
      .select('user_id, email, full_name')
      .eq('user_id', data.user.id)
      .maybeSingle();

    if (adminErr) {
      await supabase.auth.signOut();
      throw new Error(`Admin check failed: ${adminErr.message}`);
    }
    if (!adminRow) {
      await supabase.auth.signOut();
      throw new Error('Access denied: this user is not listed in public.admin_users.');
    }
    return { mode: 'supabase', user: adminRow };
  }

  // Local showcase mode allows previewing the dashboard cleanly without fake security claims
  if (!email || !password || password.length < 4) {
    throw new Error('Enter an email and passphrase (min 4 characters) for local showcase preview.');
  }
  localStorage.setItem(DEMO_SESSION_KEY, email.trim());
  return { mode: 'local_showcase', user: { email: email.trim(), full_name: 'Showroom Curator' } };
}

export async function signOutAdmin() {
  if (isSupabaseConfigured()) {
    const supabase = await getSupabaseClient();
    if (supabase) await supabase.auth.signOut();
  }
  localStorage.removeItem(DEMO_SESSION_KEY);
}
