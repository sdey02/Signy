import { createClient } from '@supabase/supabase-js';
import { Database } from './database.types';
import { NextRequest } from 'next/server';

const supabase = createClient<Database>(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
    }
  }
);

export type AuditAction =
  | 'user_login'
  | 'user_logout'
  | 'user_signup'
  | 'document_upload'
  | 'document_view'
  | 'document_edit'
  | 'document_delete'
  | 'document_download'
  | 'document_share'
  | 'share_accessed'
  | 'labels_save'
  | 'labels_load'
  | 'consent_update'
  | 'data_export'
  | 'data_deletion_requested'
  | 'privacy_settings_update'
  | 'account_deleted';

export type EntityType =
  | 'user'
  | 'document'
  | 'share'
  | 'label'
  | 'consent'
  | 'settings';

interface AuditLogEntry {
  userId?: string | null;
  action: AuditAction;
  entityType: EntityType;
  entityId?: string | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  metadata?: Record<string, any>;
}

function getIpAddress(request: NextRequest): string | null {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
         request.headers.get('x-real-ip') ||
         null;
}

function getUserAgent(request: NextRequest): string | null {
  return request.headers.get('user-agent') || null;
}

export async function logAudit(entry: AuditLogEntry): Promise<void> {
  try {
    await supabase.from('audit_logs').insert({
      user_id: entry.userId,
      action: entry.action,
      entity_type: entry.entityType,
      entity_id: entry.entityId,
      ip_address: entry.ipAddress,
      user_agent: entry.userAgent,
      metadata: entry.metadata as any,
    });
  } catch (error) {
    console.error('Failed to log audit entry:', error);
  }
}

export async function logAuditFromRequest(
  request: NextRequest,
  entry: Omit<AuditLogEntry, 'ipAddress' | 'userAgent'>
): Promise<void> {
  await logAudit({
    ...entry,
    ipAddress: getIpAddress(request),
    userAgent: getUserAgent(request),
  });
}

export async function getUserAuditLogs(
  userId: string,
  limit: number = 100,
  offset: number = 0
) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) throw error;
  return data;
}

export async function getRecentAuditLogs(limit: number = 100) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data;
}

export async function getAuditLogsByEntity(
  entityType: EntityType,
  entityId: string,
  limit: number = 50
) {
  const { data, error } = await supabase
    .from('audit_logs')
    .select('*')
    .eq('entity_type', entityType)
    .eq('entity_id', entityId)
    .order('created_at', { ascending: false})
    .limit(limit);

  if (error) throw error;
  return data;
}
