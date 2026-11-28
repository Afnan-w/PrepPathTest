import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Content-Type': 'application/json',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: cors });
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !anonKey || !serviceKey) return json({ error: 'Server not configured' }, 500);

    const authHeader = req.headers.get('Authorization') ?? '';
    const userClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: auth, error: authError } = await userClient.auth.getUser();
    if (authError || !auth.user) return json({ error: 'Unauthorized' }, 401);

    const service = createClient(supabaseUrl, serviceKey);
    const { data: role } = await service
      .from('user_roles')
      .select('role')
      .eq('user_id', auth.user.id)
      .maybeSingle();
    if (role?.role !== 'admin') return json({ error: 'Admin only' }, 403);

    const { action, payload } = await req.json();
    if (action === 'setDraftStatus') {
      const { error } = await service
        .from('content_drafts')
        .update({ status: payload.status })
        .eq('id', payload.id);
      if (error) throw error;
      return json({ ok: true });
    }
    if (action === 'setRole') {
      const { error } = await service
        .from('user_roles')
        .upsert({ user_id: payload.userId, role: payload.role });
      if (error) throw error;
      return json({ ok: true });
    }
    return json({ error: 'Unknown action' }, 400);
  } catch (error) {
    return json({ error: error instanceof Error ? error.message : String(error) }, 500);
  }
});
