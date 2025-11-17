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

export type ConsentType = 'essential' | 'analytics' | 'marketing' | 'preferences';

export const CONSENT_VERSION = '1.0.0';

interface ConsentRecord {
  consentType: ConsentType;
  consentGiven: boolean;
  ipAddress?: string | null;
  userAgent?: string | null;
}

function getIpAddress(request: NextRequest): string | null {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
         request.headers.get('x-real-ip') ||
         null;
}

function getUserAgent(request: NextRequest): string | null {
  return request.headers.get('user-agent') || null;
}

export async function recordConsent(
  userId: string,
  consents: ConsentRecord[]
): Promise<void> {
  const records = consents.map(consent => ({
    user_id: userId,
    consent_type: consent.consentType,
    consent_given: consent.consentGiven,
    consent_version: CONSENT_VERSION,
    ip_address: consent.ipAddress,
    user_agent: consent.userAgent,
  }));

  await supabase.from('user_consents').upsert(records, {
    onConflict: 'user_id,consent_type',
  });
}

export async function recordConsentFromRequest(
  request: NextRequest,
  userId: string,
  consents: Omit<ConsentRecord, 'ipAddress' | 'userAgent'>[]
): Promise<void> {
  const ipAddress = getIpAddress(request);
  const userAgent = getUserAgent(request);

  const consentRecords: ConsentRecord[] = consents.map(c => ({
    ...c,
    ipAddress,
    userAgent,
  }));

  await recordConsent(userId, consentRecords);
}

export async function getUserConsents(userId: string) {
  const { data, error } = await supabase
    .from('user_consents')
    .select('*')
    .eq('user_id', userId);

  if (error) throw error;
  return data;
}

export async function checkConsent(
  userId: string,
  consentType: ConsentType
): Promise<boolean> {
  const { data, error } = await supabase
    .from('user_consents')
    .select('consent_given')
    .eq('user_id', userId)
    .eq('consent_type', consentType)
    .single();

  if (error || !data) return false;
  return data.consent_given;
}

export async function exportUserData(userId: string) {
  const { data, error } = await supabase.rpc('export_user_data', {
    target_user_id: userId,
  });

  if (error) throw error;
  return data;
}

export async function deleteUserData(userId: string) {
  const { data, error } = await supabase.rpc('delete_user_data', {
    target_user_id: userId,
  });

  if (error) throw error;
  return data;
}

export async function recordDataProcessingActivity(
  userId: string,
  activityType: string,
  purpose: string,
  legalBasis: string,
  dataCategories: string[],
  retentionPeriod?: string
): Promise<void> {
  await supabase.from('data_processing_activities').insert({
    user_id: userId,
    activity_type: activityType,
    purpose,
    legal_basis: legalBasis,
    data_categories: dataCategories,
    retention_period: retentionPeriod,
  });
}

export async function updateDataRetention(
  userId: string,
  dataType: string,
  retentionDays: number
): Promise<void> {
  const scheduledDeletion = new Date();
  scheduledDeletion.setDate(scheduledDeletion.getDate() + retentionDays);

  await supabase.from('user_data_retention').upsert({
    user_id: userId,
    data_type: dataType,
    retention_days: retentionDays,
    last_accessed: new Date().toISOString(),
    scheduled_deletion: scheduledDeletion.toISOString(),
  }, {
    onConflict: 'user_id,data_type',
  });
}

export async function getGDPRSummary(userId: string) {
  const { data, error } = await supabase
    .from('user_gdpr_summary')
    .select('*')
    .eq('user_id', userId)
    .single();

  if (error) throw error;
  return data;
}
