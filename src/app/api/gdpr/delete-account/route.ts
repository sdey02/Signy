import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { deleteUserData } from '@/lib/gdpr-utils';
import { logAuditFromRequest } from '@/lib/audit-log';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      persistSession: false,
    }
  }
);

export async function POST(request: NextRequest) {
  try {
    const { userId, confirmation } = await request.json();

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId' },
        { status: 400 }
      );
    }

    if (confirmation !== 'DELETE') {
      return NextResponse.json(
        { error: 'Invalid confirmation. Please type DELETE to confirm.' },
        { status: 400 }
      );
    }

    await logAuditFromRequest(request, {
      userId,
      action: 'data_deletion_requested',
      entityType: 'user',
      entityId: userId,
      metadata: {
        requested_at: new Date().toISOString(),
      },
    });

    await deleteUserData(userId);

    const { error: authError } = await supabase.auth.admin.deleteUser(userId);
    if (authError) {
      console.error('Error deleting auth user:', authError);
    }

    return NextResponse.json({
      success: true,
      message: 'Account and all associated data have been deleted.',
    });
  } catch (error: any) {
    console.error('Delete account error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete account' },
      { status: 500 }
    );
  }
}
