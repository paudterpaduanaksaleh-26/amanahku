import type { AppState } from '@/lib/data/types';
import { getSupabaseClient } from './client';

export type SharedFamilyState = Omit<AppState, 'currentUserId'>;

export function getActiveFamilyKey(fallbackPairingCode: string): string {
  const envKey = (import.meta.env.VITE_SUPABASE_FAMILY_KEY as string | undefined)?.trim();
  if (envKey) return envKey;
  if (typeof window !== 'undefined') {
    const saved = window.localStorage.getItem('amanahku_family_key')?.trim();
    if (saved) return saved;
  }
  return fallbackPairingCode || 'AMN-7429';
}

export function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj)
    .filter((k) => obj[k] !== undefined)
    .sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

export function extractSharedState(state: AppState): SharedFamilyState {
  const { currentUserId: _ignored, ...shared } = state;
  return shared;
}

export function mergeSharedState(localState: AppState, remoteShared: Partial<SharedFamilyState>): AppState {
  return {
    ...localState,
    ...remoteShared,
    family: {
      ...localState.family,
      ...(remoteShared.family ?? {}),
    },
    // Pertahankan sesi login perangkat masing-masing (Ortu di laptop, Anak di HP)
    currentUserId: localState.currentUserId,
  };
}

export async function fetchCloudFamilyState(familyKey: string): Promise<Partial<SharedFamilyState> | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from('family_states')
    .select('state_json')
    .eq('family_key', familyKey)
    .maybeSingle();

  if (error) {
    throw error;
  }
  return (data?.state_json as Partial<SharedFamilyState> | undefined) ?? null;
}

export async function pushCloudFamilyState(familyKey: string, state: AppState): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const shared = extractSharedState(state);
  const { error } = await supabase.from('family_states').upsert(
    {
      family_key: familyKey,
      state_json: shared,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'family_key' },
  );

  if (error) {
    throw error;
  }
}

export function subscribeCloudFamilyState(
  familyKey: string,
  onRemoteState: (remoteShared: Partial<SharedFamilyState>) => void,
): () => void {
  const supabase = getSupabaseClient();
  if (!supabase) return () => {};

  const channel = supabase
    .channel(`family-state-${familyKey}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'family_states',
        filter: `family_key=eq.${familyKey}`,
      },
      (payload) => {
        const record = payload.new as { state_json?: Partial<SharedFamilyState> } | undefined;
        if (record?.state_json) {
          onRemoteState(record.state_json);
        }
      },
    )
    .subscribe();

  return () => {
    void supabase.removeChannel(channel);
  };
}
