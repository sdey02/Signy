export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      documents: {
        Row: {
          id: string
          file_name: string
          file_size: number
          file_url: string
          created_at: string
          file_type: string
          b2_file_id: string
          user_id: string
        }
        Insert: {
          id?: string
          file_name: string
          file_size: number
          file_url: string
          created_at?: string
          file_type: string
          b2_file_id: string
          user_id: string
        }
        Update: {
          id?: string
          file_name?: string
          file_size?: number
          file_url?: string
          created_at?: string
          file_type?: string
          b2_file_id?: string
          user_id?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          entity_type: string
          entity_id: string | null
          ip_address: string | null
          user_agent: string | null
          metadata: Json | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          action: string
          entity_type: string
          entity_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          metadata?: Json | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          action?: string
          entity_type?: string
          entity_id?: string | null
          ip_address?: string | null
          user_agent?: string | null
          metadata?: Json | null
          created_at?: string
        }
      }
      user_consents: {
        Row: {
          id: string
          user_id: string
          consent_type: string
          consent_given: boolean
          consent_version: string
          ip_address: string | null
          user_agent: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          consent_type: string
          consent_given?: boolean
          consent_version: string
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          consent_type?: string
          consent_given?: boolean
          consent_version?: string
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      data_processing_activities: {
        Row: {
          id: string
          user_id: string
          activity_type: string
          purpose: string
          legal_basis: string
          data_categories: string[]
          retention_period: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          activity_type: string
          purpose: string
          legal_basis: string
          data_categories: string[]
          retention_period?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          activity_type?: string
          purpose?: string
          legal_basis?: string
          data_categories?: string[]
          retention_period?: string | null
          created_at?: string
        }
      }
      user_data_retention: {
        Row: {
          id: string
          user_id: string
          data_type: string
          retention_days: number
          last_accessed: string
          scheduled_deletion: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          data_type: string
          retention_days: number
          last_accessed?: string
          scheduled_deletion?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          data_type?: string
          retention_days?: number
          last_accessed?: string
          scheduled_deletion?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      file_shares: {
        Row: {
          id: string
          document_id: string
          shared_by: string
          shared_with: string | null
          access_token: string
          expires_at: string
          accessed_at: string | null
          access_count: number
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          shared_by: string
          shared_with?: string | null
          access_token: string
          expires_at: string
          accessed_at?: string | null
          access_count?: number
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          shared_by?: string
          shared_with?: string | null
          access_token?: string
          expires_at?: string
          accessed_at?: string | null
          access_count?: number
          created_at?: string
        }
      }
    }
    Views: {
      user_gdpr_summary: {
        Row: {
          user_id: string
          email: string | null
          account_created: string
          document_count: number
          share_count: number
          audit_log_count: number
          analytics_consent: boolean | null
          marketing_consent: boolean | null
          last_activity: string | null
        }
      }
    }
    Functions: {
      export_user_data: {
        Args: {
          target_user_id: string
        }
        Returns: Json
      }
      delete_user_data: {
        Args: {
          target_user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
    }
  }
}
