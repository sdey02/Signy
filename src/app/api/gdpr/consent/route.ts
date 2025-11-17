import { NextRequest, NextResponse } from 'next/server';
import { recordConsentFromRequest, getUserConsents } from '@/lib/gdpr-utils';
import { logAuditFromRequest } from '@/lib/audit-log';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const { userId, consents } = await request.json();

    if (!userId || !consents) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    await recordConsentFromRequest(request, userId, consents);

    await logAuditFromRequest(request, {
      userId,
      action: 'consent_update',
      entityType: 'consent',
      entityId: userId,
      metadata: {
        consents: consents.map((c: any) => ({
          type: c.consentType,
          given: c.consentGiven,
        })),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Consent preferences updated successfully',
    });
  } catch (error: any) {
    console.error('Consent update error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update consent preferences' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get('userId');

    if (!userId) {
      return NextResponse.json(
        { error: 'Missing userId' },
        { status: 400 }
      );
    }

    const consents = await getUserConsents(userId);

    return NextResponse.json({ consents });
  } catch (error: any) {
    console.error('Get consents error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get consent preferences' },
      { status: 500 }
    );
  }
}
