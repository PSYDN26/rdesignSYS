/**
 * NAVIS EIMS V3 — Shared Supabase Client & Server-RPC Scaffold (PROMPT-03A)
 *
 * Security Invariants:
 * 1. Uses ONLY public browser credentials (VITE_SUPABASE_URL + publishable/anon key).
 * 2. NEVER embeds or accepts a Supabase service-role key on the client.
 * 3. NEVER falls back silently to mock data when a live production query fails.
 * 4. Fails closed when Supabase environment variables are absent in production builds.
 */

export function getSupabasePublicConfig(env = import.meta.env) {
  const url = String(env?.VITE_SUPABASE_URL || '').trim();
  const publishableKey = String(
    env?.VITE_SUPABASE_PUBLISHABLE_KEY || env?.VITE_SUPABASE_ANON_KEY || ''
  ).trim();

  return Object.freeze({
    url,
    publishableKey,
    isConfigured: Boolean(url && publishableKey),
    isProduction: Boolean(env?.PROD),
  });
}

/**
 * Invokes a Supabase PostgREST RPC endpoint using the active authenticated bearer token.
 * Fails closed when unconfigured (no silent fallback to synthetic mock data).
 */
export async function invokeSupabaseRpc(
  rpcName,
  params = {},
  { accessToken = null, env = import.meta.env } = {}
) {
  const cfg = getSupabasePublicConfig(env);
  if (!cfg.isConfigured) {
    const err = new Error(
      `Supabase client is not configured (missing VITE_SUPABASE_URL or publishable key). Cannot invoke RPC "${rpcName}".`
    );
    err.code = 'SUPABASE_NOT_CONFIGURED';
    throw err;
  }

  const headers = {
    'Content-Type': 'application/json',
    apikey: cfg.publishableKey,
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  const endpoint = `${cfg.url.replace(/\/+$/, '')}/rest/v1/rpc/${encodeURIComponent(rpcName)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(params),
  });

  if (!response.ok) {
    const text = await response.text().catch(() => '');
    const err = new Error(`Supabase RPC "${rpcName}" failed (${response.status}): ${text || response.statusText}`);
    err.code = 'SUPABASE_RPC_ERROR';
    err.status = response.status;
    throw err;
  }

  return response.json();
}

/**
 * Server-side entrance examination scoring contract (Migration 0016: navis_score_exam_attempt).
 * Answer keys reside exclusively in PostgreSQL `exam_answer_keys` and are never exposed to applicants.
 */
export async function submitExamAttemptForServerScoring(
  { attemptId, answers },
  options = {}
) {
  return invokeSupabaseRpc(
    'navis_score_exam_attempt',
    {
      p_attempt_id: attemptId,
      p_submitted_answers: answers,
    },
    options
  );
}
