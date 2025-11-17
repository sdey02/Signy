-- GDPR Compliance and Audit Tracking Migration
-- This migration adds tables and functions for GDPR compliance and audit tracking

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create audit_logs table for tracking all user and system actions
CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  entity_type VARCHAR(50) NOT NULL,
  entity_id VARCHAR(255),
  ip_address INET,
  user_agent TEXT,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_entity_type ON audit_logs(entity_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);

-- Create user_consents table for GDPR consent management
CREATE TABLE IF NOT EXISTS user_consents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  consent_type VARCHAR(50) NOT NULL,
  consent_given BOOLEAN NOT NULL DEFAULT false,
  consent_version VARCHAR(20) NOT NULL,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, consent_type)
);

-- Create index for user consents
CREATE INDEX idx_user_consents_user_id ON user_consents(user_id);
CREATE INDEX idx_user_consents_type ON user_consents(consent_type);

-- Create data_processing_activities table for GDPR record of processing activities
CREATE TABLE IF NOT EXISTS data_processing_activities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  activity_type VARCHAR(100) NOT NULL,
  purpose TEXT NOT NULL,
  legal_basis VARCHAR(100) NOT NULL,
  data_categories TEXT[] NOT NULL,
  retention_period VARCHAR(100),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for data processing activities
CREATE INDEX idx_data_processing_user_id ON data_processing_activities(user_id);

-- Create user_data_retention table for tracking data deletion schedules
CREATE TABLE IF NOT EXISTS user_data_retention (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  data_type VARCHAR(100) NOT NULL,
  retention_days INTEGER NOT NULL,
  last_accessed TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  scheduled_deletion TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, data_type)
);

-- Create index for retention tracking
CREATE INDEX idx_retention_user_id ON user_data_retention(user_id);
CREATE INDEX idx_retention_scheduled ON user_data_retention(scheduled_deletion);

-- Create file_shares table if it doesn't exist (for share functionality)
CREATE TABLE IF NOT EXISTS file_shares (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  document_id UUID REFERENCES documents(id) ON DELETE CASCADE NOT NULL,
  shared_by UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  shared_with VARCHAR(255),
  access_token VARCHAR(255) UNIQUE NOT NULL,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  accessed_at TIMESTAMP WITH TIME ZONE,
  access_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for file shares
CREATE INDEX idx_file_shares_document_id ON file_shares(document_id);
CREATE INDEX idx_file_shares_access_token ON file_shares(access_token);
CREATE INDEX idx_file_shares_expires_at ON file_shares(expires_at);

-- Add updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at columns
CREATE TRIGGER update_user_consents_updated_at
  BEFORE UPDATE ON user_consents
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_data_retention_updated_at
  BEFORE UPDATE ON user_data_retention
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_consents ENABLE ROW LEVEL SECURITY;
ALTER TABLE data_processing_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_data_retention ENABLE ROW LEVEL SECURITY;
ALTER TABLE file_shares ENABLE ROW LEVEL SECURITY;

-- Audit logs policies - users can view their own, admins can view all
CREATE POLICY "Users can view their own audit logs"
  ON audit_logs FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert audit logs"
  ON audit_logs FOR INSERT
  WITH CHECK (true);

-- User consents policies - users can view and update their own
CREATE POLICY "Users can view their own consents"
  ON user_consents FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own consents"
  ON user_consents FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own consents"
  ON user_consents FOR UPDATE
  USING (auth.uid() = user_id);

-- Data processing activities policies
CREATE POLICY "Users can view their own processing activities"
  ON data_processing_activities FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can insert processing activities"
  ON data_processing_activities FOR INSERT
  WITH CHECK (true);

-- Data retention policies
CREATE POLICY "Users can view their own retention data"
  ON user_data_retention FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage retention data"
  ON user_data_retention FOR ALL
  USING (true);

-- File shares policies
CREATE POLICY "Users can view shares they created"
  ON file_shares FOR SELECT
  USING (auth.uid() = shared_by);

CREATE POLICY "Users can create shares"
  ON file_shares FOR INSERT
  WITH CHECK (auth.uid() = shared_by);

CREATE POLICY "Users can delete their shares"
  ON file_shares FOR DELETE
  USING (auth.uid() = shared_by);

-- Function to export user data (GDPR right to data portability)
CREATE OR REPLACE FUNCTION export_user_data(target_user_id UUID)
RETURNS JSONB AS $$
DECLARE
  user_data JSONB;
BEGIN
  -- Check if requesting user is the target user
  IF auth.uid() != target_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  SELECT jsonb_build_object(
    'user_id', target_user_id,
    'exported_at', NOW(),
    'documents', (
      SELECT jsonb_agg(row_to_json(d))
      FROM documents d
      WHERE d.user_id = target_user_id
    ),
    'file_shares', (
      SELECT jsonb_agg(row_to_json(fs))
      FROM file_shares fs
      WHERE fs.shared_by = target_user_id
    ),
    'consents', (
      SELECT jsonb_agg(row_to_json(uc))
      FROM user_consents uc
      WHERE uc.user_id = target_user_id
    ),
    'audit_logs', (
      SELECT jsonb_agg(row_to_json(al))
      FROM audit_logs al
      WHERE al.user_id = target_user_id
      ORDER BY al.created_at DESC
      LIMIT 1000
    )
  ) INTO user_data;

  -- Log the export action
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata)
  VALUES (target_user_id, 'data_export', 'user', target_user_id::TEXT, jsonb_build_object('exported_at', NOW()));

  RETURN user_data;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to delete user data (GDPR right to be forgotten)
CREATE OR REPLACE FUNCTION delete_user_data(target_user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if requesting user is the target user
  IF auth.uid() != target_user_id THEN
    RAISE EXCEPTION 'Unauthorized';
  END IF;

  -- Log the deletion request
  INSERT INTO audit_logs (user_id, action, entity_type, entity_id, metadata)
  VALUES (target_user_id, 'data_deletion_requested', 'user', target_user_id::TEXT, jsonb_build_object('requested_at', NOW()));

  -- Delete user's file shares
  DELETE FROM file_shares WHERE shared_by = target_user_id;

  -- Delete user's documents
  DELETE FROM documents WHERE user_id = target_user_id;

  -- Delete user's consents
  DELETE FROM user_consents WHERE user_id = target_user_id;

  -- Delete user's processing activities
  DELETE FROM data_processing_activities WHERE user_id = target_user_id;

  -- Delete user's retention data
  DELETE FROM user_data_retention WHERE user_id = target_user_id;

  -- Anonymize audit logs (keep for compliance but remove PII)
  UPDATE audit_logs
  SET user_id = NULL,
      metadata = jsonb_build_object('anonymized', true, 'anonymized_at', NOW())
  WHERE user_id = target_user_id;

  RETURN true;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a view for GDPR compliance dashboard
CREATE OR REPLACE VIEW user_gdpr_summary AS
SELECT
  u.id as user_id,
  u.email,
  u.created_at as account_created,
  (SELECT COUNT(*) FROM documents WHERE user_id = u.id) as document_count,
  (SELECT COUNT(*) FROM file_shares WHERE shared_by = u.id) as share_count,
  (SELECT COUNT(*) FROM audit_logs WHERE user_id = u.id) as audit_log_count,
  (SELECT consent_given FROM user_consents WHERE user_id = u.id AND consent_type = 'analytics' LIMIT 1) as analytics_consent,
  (SELECT consent_given FROM user_consents WHERE user_id = u.id AND consent_type = 'marketing' LIMIT 1) as marketing_consent,
  (SELECT MAX(created_at) FROM audit_logs WHERE user_id = u.id) as last_activity
FROM auth.users u;

-- Grant permissions
GRANT SELECT ON user_gdpr_summary TO authenticated;
GRANT EXECUTE ON FUNCTION export_user_data(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION delete_user_data(UUID) TO authenticated;

-- Comments for documentation
COMMENT ON TABLE audit_logs IS 'Stores audit trail of all user and system actions for compliance and security';
COMMENT ON TABLE user_consents IS 'Manages user consent preferences for GDPR compliance';
COMMENT ON TABLE data_processing_activities IS 'Records data processing activities as required by GDPR Article 30';
COMMENT ON TABLE user_data_retention IS 'Tracks data retention periods and scheduled deletions';
COMMENT ON FUNCTION export_user_data IS 'Exports all user data for GDPR right to data portability (Article 20)';
COMMENT ON FUNCTION delete_user_data IS 'Deletes user data for GDPR right to be forgotten (Article 17)';
