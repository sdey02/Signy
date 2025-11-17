# GDPR Compliance & Audit Tracking

This document outlines the GDPR compliance features and audit tracking system implemented in Signy.

## Overview

Signy is fully compliant with the General Data Protection Regulation (GDPR) and implements comprehensive audit tracking for all user and system actions.

## Features Implemented

### 1. Database Schema

The following tables have been added to support GDPR compliance:

#### `audit_logs`
Stores audit trails of all user and system actions:
- User actions (login, logout, upload, delete, etc.)
- Document operations
- Sharing activities
- Data export and deletion requests

#### `user_consents`
Manages user consent preferences:
- Essential cookies (always required)
- Analytics cookies
- Marketing cookies
- Preference cookies

Each consent record includes:
- Consent type
- Consent given (boolean)
- Consent version
- IP address (for legal compliance)
- User agent
- Timestamps

#### `data_processing_activities`
Records data processing activities as required by GDPR Article 30:
- Activity type
- Purpose
- Legal basis
- Data categories
- Retention period

#### `user_data_retention`
Tracks data retention periods and scheduled deletions:
- Data type
- Retention days
- Last accessed timestamp
- Scheduled deletion date

#### `file_shares`
Manages document sharing with:
- Access tokens
- Expiration dates
- Access tracking
- Shared with information

### 2. User Rights (GDPR Articles 15-22)

#### Right to Access (Article 15)
Users can view all their data through the settings page.

#### Right to Data Portability (Article 20)
- **Endpoint**: `/api/gdpr/export-data`
- **Function**: `export_user_data(userId)`
- Users can export all their data in JSON format including:
  - Documents
  - File shares
  - Consents
  - Audit logs (last 1000 entries)

#### Right to Erasure / Right to be Forgotten (Article 17)
- **Endpoint**: `/api/gdpr/delete-account`
- **Function**: `delete_user_data(userId)`
- Permanently deletes:
  - All documents
  - File shares
  - User consents
  - Processing activities
  - Retention data
  - Anonymizes audit logs (keeps for compliance but removes PII)
  - Deletes authentication account

#### Right to Rectification (Article 16)
Users can update their information through account settings.

#### Right to Restrict Processing (Article 18)
Users can control data processing through consent management.

#### Right to Object (Article 21)
Users can object to data processing by revoking consent.

#### Right to Withdraw Consent (Article 7)
Users can withdraw consent at any time through the settings page.

### 3. Consent Management

#### Cookie Consent Banner
- Displayed on first visit
- Allows users to:
  - Accept all cookies
  - Accept only essential cookies
  - Customize cookie preferences

#### Consent Types
1. **Essential** - Always active (required for site functionality)
2. **Analytics** - Optional (helps improve service)
3. **Marketing** - Optional (for relevant content)
4. **Preferences** - Optional (remembers settings)

#### API Endpoints
- `POST /api/gdpr/consent` - Update consent preferences
- `GET /api/gdpr/consent?userId={id}` - Get current consents

### 4. Audit Logging

All significant actions are logged automatically:

#### Logged Actions
- `user_login` - User authentication
- `user_logout` - User sign out
- `user_signup` - New account creation
- `document_upload` - File upload
- `document_view` - Document access
- `document_edit` - Document modification
- `document_delete` - File deletion
- `document_download` - PDF download
- `document_share` - Share creation
- `share_accessed` - Shared link access
- `labels_save` - Label data saved
- `labels_load` - Label data loaded
- `consent_update` - Consent preference change
- `data_export` - User data export
- `data_deletion_requested` - Account deletion request
- `privacy_settings_update` - Settings change
- `account_deleted` - Account removal

#### Audit Log Fields
- User ID (nullable for anonymized logs)
- Action type
- Entity type (user, document, share, label, consent, settings)
- Entity ID
- IP address
- User agent
- Metadata (JSON)
- Timestamp

#### Audit Functions
```typescript
import { logAudit, logAuditFromRequest } from '@/lib/audit-log';

// Log an audit entry
await logAudit({
  userId: 'user-id',
  action: 'document_upload',
  entityType: 'document',
  entityId: 'doc-id',
  metadata: { fileName: 'example.pdf' }
});

// Log from API request (auto-captures IP and user agent)
await logAuditFromRequest(request, {
  userId: 'user-id',
  action: 'document_view',
  entityType: 'document',
  entityId: 'doc-id'
});
```

### 5. Privacy Pages

#### Privacy Policy (`/privacy`)
Comprehensive privacy policy covering:
- Data collection
- Data usage
- Legal basis for processing
- User rights
- Data retention
- Security measures
- Third-party services
- International data transfers
- Contact information

#### Terms of Service (`/terms`)
Terms of service covering:
- Service description
- User obligations
- Acceptable use
- Electronic signatures
- Disclaimers
- Liability limitations

### 6. User Settings Page (`/settings`)

Users can manage:
- Cookie preferences
- Data export
- Account deletion
- View privacy policy and terms

### 7. Data Protection Measures

#### Security
- All data encrypted in transit (HTTPS)
- Documents stored securely in BackBlaze B2
- Password hashing with Supabase Auth
- Row-level security (RLS) policies
- Service role key for backend operations

#### Data Retention
- Documents: Retained while account is active
- Audit logs: Retained indefinitely (anonymized after account deletion)
- User data: Deleted within 30 days of account deletion request

#### Access Controls
- Row-level security policies
- Users can only access their own data
- Service role for backend operations
- API endpoints validate user ownership

## Implementation Guide

### Running the Migration

To set up the GDPR compliance tables:

```bash
# Apply the migration to your Supabase database
psql $DATABASE_URL -f supabase/migrations/20250117_gdpr_audit_tracking.sql
```

### Using Audit Logging

1. Import the audit logging functions:
```typescript
import { logAuditFromRequest } from '@/lib/audit-log';
```

2. Add audit logging to your API routes:
```typescript
await logAuditFromRequest(request, {
  userId: user.id,
  action: 'document_upload',
  entityType: 'document',
  entityId: documentId,
  metadata: { fileName: 'example.pdf' }
});
```

### Managing Consents

1. Update user consents:
```typescript
import { recordConsentFromRequest } from '@/lib/gdpr-utils';

await recordConsentFromRequest(request, userId, [
  { consentType: 'analytics', consentGiven: true },
  { consentType: 'marketing', consentGiven: false }
]);
```

2. Check consent:
```typescript
import { checkConsent } from '@/lib/gdpr-utils';

const hasAnalyticsConsent = await checkConsent(userId, 'analytics');
```

## Compliance Checklist

- [x] Privacy Policy published
- [x] Terms of Service published
- [x] Cookie consent banner
- [x] Consent management system
- [x] Data export functionality (Article 20)
- [x] Right to be forgotten (Article 17)
- [x] Audit logging system
- [x] Data processing records (Article 30)
- [x] Data retention policies
- [x] User privacy settings page
- [x] Secure data storage
- [x] Row-level security
- [x] Anonymization on deletion
- [x] Legal basis documentation

## API Endpoints Summary

### GDPR Endpoints
- `POST /api/gdpr/export-data` - Export user data
- `POST /api/gdpr/delete-account` - Delete account
- `POST /api/gdpr/consent` - Update consents
- `GET /api/gdpr/consent` - Get consents

### Regular Endpoints (with audit logging)
- `POST /api/upload` - Upload document (logged)
- `POST /api/delete` - Delete document (logged)
- `POST /api/b2/save-labels` - Save labels
- `GET /api/b2/get-labels` - Get labels
- `GET /api/b2/download-pdf` - Download PDF

## Monitoring & Compliance

### Audit Log Queries

View recent activity:
```sql
SELECT * FROM audit_logs
ORDER BY created_at DESC
LIMIT 100;
```

View user activity:
```sql
SELECT * FROM audit_logs
WHERE user_id = 'user-id'
ORDER BY created_at DESC;
```

View specific action type:
```sql
SELECT * FROM audit_logs
WHERE action = 'document_upload'
ORDER BY created_at DESC;
```

### GDPR Summary View

Check compliance status for a user:
```sql
SELECT * FROM user_gdpr_summary
WHERE user_id = 'user-id';
```

## Data Protection Officer Contact

For GDPR-related inquiries:
- Email: dpo@signy.app
- Privacy inquiries: privacy@signy.app
- Legal inquiries: legal@signy.app

## Regulatory Compliance

This implementation complies with:
- **GDPR** (EU General Data Protection Regulation)
- **CCPA** (California Consumer Privacy Act) - compatible
- **ePrivacy Directive** (Cookie Law)

## Updates and Maintenance

- Review consent versions annually
- Update privacy policy when data processing changes
- Audit logs reviewed quarterly
- Data retention policies reviewed annually
- Security measures reviewed continuously

## Notes for Developers

1. Always use `logAuditFromRequest` in API routes to capture IP and user agent
2. Record data processing activities for new features
3. Update privacy policy when adding new data collection
4. Test GDPR flows before deployment
5. Never hard-delete audit logs (anonymize instead)
6. Respect user consent preferences in analytics

## Support

For technical questions about the GDPR implementation, refer to:
- `/src/lib/audit-log.ts` - Audit logging functions
- `/src/lib/gdpr-utils.ts` - GDPR utility functions
- `/supabase/migrations/20250117_gdpr_audit_tracking.sql` - Database schema
