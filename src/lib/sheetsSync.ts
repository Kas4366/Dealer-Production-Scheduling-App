import { supabase } from './supabase';

export interface SheetsConfig {
  endpointUrl: string;
  sheetId: string;
}

export function getSheetsConfig(): SheetsConfig | null {
  const endpointUrl = localStorage.getItem('sheets_url');
  const sheetId = localStorage.getItem('sheets_id');
  if (!endpointUrl || !sheetId) return null;
  return { endpointUrl, sheetId };
}

export async function getPendingSyncCount(): Promise<number> {
  const { count } = await supabase
    .from('visit_records')
    .select('id', { count: 'exact', head: true })
    .eq('synced_to_sheets', false);
  return count ?? 0;
}

export interface SyncResult {
  ok: boolean;
  message: string;
  count: number;
}

// No recordIds: the sync endpoint sweeps ALL records flagged as pending —
// used for the catch-up on app open and the "Sync All Pending" button.
export async function syncPendingRecords(recordIds?: string[]): Promise<SyncResult> {
  const config = getSheetsConfig();
  if (!config) {
    return { ok: false, message: 'Google Sheets is not configured. Check Settings.', count: 0 };
  }

  const body = recordIds && recordIds.length > 0
    ? { sheet_id: config.sheetId, record_ids: recordIds }
    : { sheet_id: config.sheetId };

  try {
    const res = await fetch(config.endpointUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => null);
    if (!res.ok) {
      return { ok: false, message: data?.error ?? 'Sync failed. Check your configuration.', count: 0 };
    }
    return { ok: true, message: data?.message ?? 'Synced successfully', count: data?.count ?? 0 };
  } catch {
    return { ok: false, message: 'Could not reach the sync service. Check your internet connection.', count: 0 };
  }
}
