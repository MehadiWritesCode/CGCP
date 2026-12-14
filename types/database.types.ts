export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15";
  };
  public: {
    Tables: {
      analytics_snapshots: {
        Row: {
          avg_resolution_hours: number | null;
          by_category: Json | null;
          by_department: Json | null;
          by_district: Json | null;
          created_at: string;
          emergency_count: number | null;
          id: string;
          pending_reports: number | null;
          resolution_rate: number | null;
          resolved_reports: number | null;
          snapshot_date: string;
          total_reports: number | null;
        };
        ComputedFields: never;
        Insert: {
          avg_resolution_hours?: number | null;
          by_category?: Json | null;
          by_department?: Json | null;
          by_district?: Json | null;
          created_at?: string;
          emergency_count?: number | null;
          id?: string;
          pending_reports?: number | null;
          resolution_rate?: number | null;
          resolved_reports?: number | null;
          snapshot_date: string;
          total_reports?: number | null;
        };
        Update: {
          avg_resolution_hours?: number | null;
          by_category?: Json | null;
          by_department?: Json | null;
          by_district?: Json | null;
          created_at?: string;
          emergency_count?: number | null;
          id?: string;
          pending_reports?: number | null;
          resolution_rate?: number | null;
          resolved_reports?: number | null;
          snapshot_date?: string;
          total_reports?: number | null;
        };
        Relationships: [];
      };
      analyzed_posts: {
        Row: {
          clickbait_score: number | null;
          created_at: string | null;
          id: string;
          is_harmful: boolean | null;
          post_text: string | null;
          session_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          clickbait_score?: number | null;
          created_at?: string | null;
          id: string;
          is_harmful?: boolean | null;
          post_text?: string | null;
          session_id: string;
          user_id: string;
        };
        Update: {
          clickbait_score?: number | null;
          created_at?: string | null;
          id?: string;
          is_harmful?: boolean | null;
          post_text?: string | null;
          session_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      bazar_dor: {
        Row: {
          avg_price: number | null;
          category: string;
          district: string | null;
          id: number;
          item_name: string;
          max_price: number | null;
          min_price: number | null;
          price_date: string | null;
          price_type: string | null;
          source: string | null;
          unit: string;
          wholesale_max_price: number | null;
          wholesale_min_price: number | null;
          wholesale_unit: string | null;
        };
        ComputedFields: never;
        Insert: {
          avg_price?: never;
          category: string;
          district?: string | null;
          id?: never;
          item_name: string;
          max_price?: number | null;
          min_price?: number | null;
          price_date?: string | null;
          price_type?: string | null;
          source?: string | null;
          unit: string;
          wholesale_max_price?: number | null;
          wholesale_min_price?: number | null;
          wholesale_unit?: string | null;
        };
        Update: {
          avg_price?: never;
          category?: string;
          district?: string | null;
          id?: never;
          item_name?: string;
          max_price?: number | null;
          min_price?: number | null;
          price_date?: string | null;
          price_type?: string | null;
          source?: string | null;
          unit?: string;
          wholesale_max_price?: number | null;
          wholesale_min_price?: number | null;
          wholesale_unit?: string | null;
        };
        Relationships: [];
      };
      chat_conversations: {
        Row: {
          citizen_id: string;
          created_at: string;
          department_id: string;
          id: string;
          last_message_at: string | null;
        };
        ComputedFields: never;
        Insert: {
          citizen_id: string;
          created_at?: string;
          department_id: string;
          id?: string;
          last_message_at?: string | null;
        };
        Update: {
          citizen_id?: string;
          created_at?: string;
          department_id?: string;
          id?: string;
          last_message_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "chat_conversations_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_conversations_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_conversations_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_messages: {
        Row: {
          content: string | null;
          conversation_id: string;
          created_at: string;
          id: string;
          is_read: boolean;
          media_type: string | null;
          media_url: string | null;
          report_id: string | null;
          sender_id: string;
          sender_role: string;
        };
        ComputedFields: never;
        Insert: {
          content?: string | null;
          conversation_id: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          media_type?: string | null;
          media_url?: string | null;
          report_id?: string | null;
          sender_id: string;
          sender_role: string;
        };
        Update: {
          content?: string | null;
          conversation_id?: string;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          media_type?: string | null;
          media_url?: string | null;
          report_id?: string | null;
          sender_id?: string;
          sender_role?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_messages_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "chat_conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_messages_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_messages_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "v_reports_masked";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_messages_sender_id_fkey";
            columns: ["sender_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_sessions: {
        Row: {
          created_at: string;
          id: string;
          messages: NonNullable<Json>;
          title: string | null;
          token_count: number | null;
          topic: Database["public"]["Enums"]["chat_topic"];
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          messages?: NonNullable<Json>;
          title?: string | null;
          token_count?: number | null;
          topic?: Database["public"]["Enums"]["chat_topic"];
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          messages?: NonNullable<Json>;
          title?: string | null;
          token_count?: number | null;
          topic?: Database["public"]["Enums"]["chat_topic"];
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_sessions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      chat_typing_status: {
        Row: {
          conversation_id: string;
          is_typing: boolean;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          conversation_id: string;
          is_typing?: boolean;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          conversation_id?: string;
          is_typing?: boolean;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "chat_typing_status_conversation_id_fkey";
            columns: ["conversation_id"];
            isOneToOne: false;
            referencedRelation: "chat_conversations";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_typing_status_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "chat_typing_status_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      complaints: {
        Row: {
          against_dept_id: string | null;
          body: string;
          citizen_id: string;
          created_at: string;
          id: string;
          report_id: string | null;
          review_note: string | null;
          reviewed_at: string | null;
          reviewed_by: string | null;
          status: Database["public"]["Enums"]["complaint_status"];
          subject: string;
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          against_dept_id?: string | null;
          body: string;
          citizen_id: string;
          created_at?: string;
          id?: string;
          report_id?: string | null;
          review_note?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["complaint_status"];
          subject: string;
          updated_at?: string;
        };
        Update: {
          against_dept_id?: string | null;
          body?: string;
          citizen_id?: string;
          created_at?: string;
          id?: string;
          report_id?: string | null;
          review_note?: string | null;
          reviewed_at?: string | null;
          reviewed_by?: string | null;
          status?: Database["public"]["Enums"]["complaint_status"];
          subject?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "complaints_against_dept_id_fkey";
            columns: ["against_dept_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "v_reports_masked";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "complaints_reviewed_by_fkey";
            columns: ["reviewed_by"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      departments: {
        Row: {
          address: string | null;
          created_at: string;
          district: string | null;
          division: string | null;
          head_email: string | null;
          head_name: string | null;
          head_phone: string | null;
          id: string;
          is_active: boolean;
          name: string;
          type: Database["public"]["Enums"]["department_type"];
          updated_at: string;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          created_at?: string;
          district?: string | null;
          division?: string | null;
          head_email?: string | null;
          head_name?: string | null;
          head_phone?: string | null;
          id?: string;
          is_active?: boolean;
          name: string;
          type: Database["public"]["Enums"]["department_type"];
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          created_at?: string;
          district?: string | null;
          division?: string | null;
          head_email?: string | null;
          head_name?: string | null;
          head_phone?: string | null;
          id?: string;
          is_active?: boolean;
          name?: string;
          type?: Database["public"]["Enums"]["department_type"];
          updated_at?: string;
        };
        Relationships: [];
      };
      hospital_reviews: {
        Row: {
          comment: string | null;
          created_at: string | null;
          hospital_id: string;
          id: string;
          rating: number;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          comment?: string | null;
          created_at?: string | null;
          hospital_id: string;
          id?: string;
          rating: number;
          user_id: string;
        };
        Update: {
          comment?: string | null;
          created_at?: string | null;
          hospital_id?: string;
          id?: string;
          rating?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "hospital_reviews_hospital_id_fkey";
            columns: ["hospital_id"];
            isOneToOne: false;
            referencedRelation: "hospitals";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hospital_reviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "hospital_reviews_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      hospitals: {
        Row: {
          address: string | null;
          beds: number | null;
          created_at: string;
          district: string | null;
          division: string | null;
          emergency_phone: string | null;
          has_emergency: boolean | null;
          id: string;
          is_active: boolean | null;
          latitude: number | null;
          location: unknown;
          longitude: number | null;
          name: string;
          phone: string | null;
          type: string | null;
          upazila: string | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          beds?: number | null;
          created_at?: string;
          district?: string | null;
          division?: string | null;
          emergency_phone?: string | null;
          has_emergency?: boolean | null;
          id?: string;
          is_active?: boolean | null;
          latitude?: number | null;
          location?: unknown;
          longitude?: number | null;
          name: string;
          phone?: string | null;
          type?: string | null;
          upazila?: string | null;
        };
        Update: {
          address?: string | null;
          beds?: number | null;
          created_at?: string;
          district?: string | null;
          division?: string | null;
          emergency_phone?: string | null;
          has_emergency?: boolean | null;
          id?: string;
          is_active?: boolean | null;
          latitude?: number | null;
          location?: unknown;
          longitude?: number | null;
          name?: string;
          phone?: string | null;
          type?: string | null;
          upazila?: string | null;
        };
        Relationships: [];
      };
      law_documents: {
        Row: {
          content: string | null;
          embedding: string | null;
          id: number;
          source_file: string | null;
          source_url: string | null;
          title: string | null;
        };
        ComputedFields: never;
        Insert: {
          content?: string | null;
          embedding?: string | null;
          id?: number;
          source_file?: string | null;
          source_url?: string | null;
          title?: string | null;
        };
        Update: {
          content?: string | null;
          embedding?: string | null;
          id?: number;
          source_file?: string | null;
          source_url?: string | null;
          title?: string | null;
        };
        Relationships: [];
      };
      mood_tracking: {
        Row: {
          created_at: string | null;
          date: string | null;
          id: string;
          mood_score: number | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          date?: string | null;
          id: string;
          mood_score?: number | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          date?: string | null;
          id?: string;
          mood_score?: number | null;
          user_id?: string;
        };
        Relationships: [];
      };
      notifications: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          is_read: boolean;
          report_id: string | null;
          title: string;
          type: Database["public"]["Enums"]["notification_type"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          report_id?: string | null;
          title: string;
          type: Database["public"]["Enums"]["notification_type"];
          user_id: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          is_read?: boolean;
          report_id?: string | null;
          title?: string;
          type?: Database["public"]["Enums"]["notification_type"];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "notifications_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "v_reports_masked";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "notifications_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          birth_registration: string | null;
          created_at: string;
          date_of_birth: string | null;
          department_id: string | null;
          designation: string | null;
          district: string | null;
          division: string | null;
          email: string;
          employee_id: string | null;
          full_name: string;
          gender: Database["public"]["Enums"]["gender_type"] | null;
          id: string;
          is_active: boolean;
          is_profile_complete: boolean;
          is_verified: boolean;
          last_seen_at: string | null;
          national_id: string | null;
          phone: string | null;
          postal_code: string | null;
          road_or_house: string | null;
          role: Database["public"]["Enums"]["user_role"];
          thana: string | null;
          total_reports: number;
          union_or_ward: string | null;
          upazila: string | null;
          updated_at: string;
          village_or_area: string | null;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          birth_registration?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          department_id?: string | null;
          designation?: string | null;
          district?: string | null;
          division?: string | null;
          email: string;
          employee_id?: string | null;
          full_name: string;
          gender?: Database["public"]["Enums"]["gender_type"] | null;
          id: string;
          is_active?: boolean;
          is_profile_complete?: boolean;
          is_verified?: boolean;
          last_seen_at?: string | null;
          national_id?: string | null;
          phone?: string | null;
          postal_code?: string | null;
          road_or_house?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          thana?: string | null;
          total_reports?: number;
          union_or_ward?: string | null;
          upazila?: string | null;
          updated_at?: string;
          village_or_area?: string | null;
        };
        Update: {
          avatar_url?: string | null;
          birth_registration?: string | null;
          created_at?: string;
          date_of_birth?: string | null;
          department_id?: string | null;
          designation?: string | null;
          district?: string | null;
          division?: string | null;
          email?: string;
          employee_id?: string | null;
          full_name?: string;
          gender?: Database["public"]["Enums"]["gender_type"] | null;
          id?: string;
          is_active?: boolean;
          is_profile_complete?: boolean;
          is_verified?: boolean;
          last_seen_at?: string | null;
          national_id?: string | null;
          phone?: string | null;
          postal_code?: string | null;
          road_or_house?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          thana?: string | null;
          total_reports?: number;
          union_or_ward?: string | null;
          upazila?: string | null;
          updated_at?: string;
          village_or_area?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
        ];
      };
      push_subscriptions: {
        Row: {
          auth: string;
          created_at: string | null;
          endpoint: string;
          id: string;
          p256dh: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auth: string;
          created_at?: string | null;
          endpoint: string;
          id?: string;
          p256dh: string;
          user_id: string;
        };
        Update: {
          auth?: string;
          created_at?: string | null;
          endpoint?: string;
          id?: string;
          p256dh?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "push_subscriptions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "push_subscriptions_user_id_fkey";
            columns: ["user_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      report_media: {
        Row: {
          ai_confidence: number | null;
          ai_flags: string[] | null;
          ai_verified: boolean | null;
          file_size_kb: number | null;
          id: string;
          media_type: Database["public"]["Enums"]["media_type"];
          mime_type: string | null;
          public_url: string;
          report_id: string;
          storage_path: string;
          uploaded_at: string;
          uploaded_by: string;
        };
        ComputedFields: never;
        Insert: {
          ai_confidence?: number | null;
          ai_flags?: string[] | null;
          ai_verified?: boolean | null;
          file_size_kb?: number | null;
          id?: string;
          media_type: Database["public"]["Enums"]["media_type"];
          mime_type?: string | null;
          public_url: string;
          report_id: string;
          storage_path: string;
          uploaded_at?: string;
          uploaded_by: string;
        };
        Update: {
          ai_confidence?: number | null;
          ai_flags?: string[] | null;
          ai_verified?: boolean | null;
          file_size_kb?: number | null;
          id?: string;
          media_type?: Database["public"]["Enums"]["media_type"];
          mime_type?: string | null;
          public_url?: string;
          report_id?: string;
          storage_path?: string;
          uploaded_at?: string;
          uploaded_by?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_media_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_media_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "v_reports_masked";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_media_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_media_uploaded_by_fkey";
            columns: ["uploaded_by"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      report_updates: {
        Row: {
          created_at: string;
          id: string;
          is_public: boolean;
          new_status: Database["public"]["Enums"]["report_status"];
          note: string | null;
          old_status: Database["public"]["Enums"]["report_status"] | null;
          report_id: string;
          updated_by: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          is_public?: boolean;
          new_status: Database["public"]["Enums"]["report_status"];
          note?: string | null;
          old_status?: Database["public"]["Enums"]["report_status"] | null;
          report_id: string;
          updated_by: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_public?: boolean;
          new_status?: Database["public"]["Enums"]["report_status"];
          note?: string | null;
          old_status?: Database["public"]["Enums"]["report_status"] | null;
          report_id?: string;
          updated_by?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_updates_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_updates_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "v_reports_masked";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_updates_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_updates_updated_by_fkey";
            columns: ["updated_by"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      report_upvotes: {
        Row: {
          citizen_id: string;
          created_at: string;
          id: string;
          report_id: string;
        };
        ComputedFields: never;
        Insert: {
          citizen_id: string;
          created_at?: string;
          id?: string;
          report_id: string;
        };
        Update: {
          citizen_id?: string;
          created_at?: string;
          id?: string;
          report_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "report_upvotes_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_upvotes_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_upvotes_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "report_upvotes_report_id_fkey";
            columns: ["report_id"];
            isOneToOne: false;
            referencedRelation: "v_reports_masked";
            referencedColumns: ["id"];
          },
        ];
      };
      reports: {
        Row: {
          address: string | null;
          ai_checked_at: string | null;
          ai_confidence_score: number | null;
          ai_verdict: string | null;
          ai_verified: boolean | null;
          assigned_at: string | null;
          assigned_by: string | null;
          assigned_dept_id: string | null;
          citizen_id: string;
          created_at: string;
          description: string;
          district: string | null;
          division: string | null;
          id: string;
          is_anonymous: boolean;
          is_emergency: boolean;
          latitude: number | null;
          location: unknown;
          longitude: number | null;
          matched_report_id: string | null;
          resolution_note: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: Database["public"]["Enums"]["report_status"];
          sub_category: string | null;
          thana: string | null;
          title: string;
          union_or_ward: string | null;
          upazila: string | null;
          updated_at: string;
          upvote_count: number;
          view_count: number;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          ai_checked_at?: string | null;
          ai_confidence_score?: number | null;
          ai_verdict?: string | null;
          ai_verified?: boolean | null;
          assigned_at?: string | null;
          assigned_by?: string | null;
          assigned_dept_id?: string | null;
          citizen_id: string;
          created_at?: string;
          description: string;
          district?: string | null;
          division?: string | null;
          id?: string;
          is_anonymous?: boolean;
          is_emergency?: boolean;
          latitude?: number | null;
          location?: unknown;
          longitude?: number | null;
          matched_report_id?: string | null;
          resolution_note?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["report_status"];
          sub_category?: string | null;
          thana?: string | null;
          title: string;
          union_or_ward?: string | null;
          upazila?: string | null;
          updated_at?: string;
          upvote_count?: number;
          view_count?: number;
        };
        Update: {
          address?: string | null;
          ai_checked_at?: string | null;
          ai_confidence_score?: number | null;
          ai_verdict?: string | null;
          ai_verified?: boolean | null;
          assigned_at?: string | null;
          assigned_by?: string | null;
          assigned_dept_id?: string | null;
          citizen_id?: string;
          created_at?: string;
          description?: string;
          district?: string | null;
          division?: string | null;
          id?: string;
          is_anonymous?: boolean;
          is_emergency?: boolean;
          latitude?: number | null;
          location?: unknown;
          longitude?: number | null;
          matched_report_id?: string | null;
          resolution_note?: string | null;
          resolved_at?: string | null;
          resolved_by?: string | null;
          status?: Database["public"]["Enums"]["report_status"];
          sub_category?: string | null;
          thana?: string | null;
          title?: string;
          union_or_ward?: string | null;
          upazila?: string | null;
          updated_at?: string;
          upvote_count?: number;
          view_count?: number;
        };
        Relationships: [
          {
            foreignKeyName: "reports_assigned_by_fkey";
            columns: ["assigned_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_assigned_by_fkey";
            columns: ["assigned_by"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_assigned_dept_id_fkey";
            columns: ["assigned_dept_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_citizen_id_fkey";
            columns: ["citizen_id"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_matched_report_id_fkey";
            columns: ["matched_report_id"];
            isOneToOne: false;
            referencedRelation: "reports";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_matched_report_id_fkey";
            columns: ["matched_report_id"];
            isOneToOne: false;
            referencedRelation: "v_reports_masked";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reports_resolved_by_fkey";
            columns: ["resolved_by"];
            isOneToOne: false;
            referencedRelation: "v_public_profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      sessions: {
        Row: {
          created_at: string | null;
          end_time: string | null;
          harmful_posts_count: number | null;
          id: string;
          posts_analyzed: number | null;
          start_time: string | null;
          total_screen_time: number | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          end_time?: string | null;
          harmful_posts_count?: number | null;
          id: string;
          posts_analyzed?: number | null;
          start_time?: string | null;
          total_screen_time?: number | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          end_time?: string | null;
          harmful_posts_count?: number | null;
          id?: string;
          posts_analyzed?: number | null;
          start_time?: string | null;
          total_screen_time?: number | null;
          user_id?: string;
        };
        Relationships: [];
      };
      spatial_ref_sys: {
        Row: {
          auth_name: string | null;
          auth_srid: number | null;
          proj4text: string | null;
          srid: number;
          srtext: string | null;
        };
        ComputedFields: never;
        Insert: {
          auth_name?: string | null;
          auth_srid?: number | null;
          proj4text?: string | null;
          srid: number;
          srtext?: string | null;
        };
        Update: {
          auth_name?: string | null;
          auth_srid?: number | null;
          proj4text?: string | null;
          srid?: number;
          srtext?: string | null;
        };
        Relationships: [];
      };
      user_settings: {
        Row: {
          auto_analyze: boolean | null;
          created_at: string | null;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auto_analyze?: boolean | null;
          created_at?: string | null;
          id: string;
          user_id: string;
        };
        Update: {
          auto_analyze?: boolean | null;
          created_at?: string | null;
          id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      users: {
        Row: {
          created_at: string | null;
          id: string;
          username: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          id: string;
          username?: string | null;
        };
        Update: {
          created_at?: string | null;
          id?: string;
          username?: string | null;
        };
        Relationships: [];
      };
      weekly_reports: {
        Row: {
          created_at: string | null;
          harmful_content_detected: number | null;
          id: string;
          total_posts_analyzed: number | null;
          user_id: string;
          week_start: string | null;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string | null;
          harmful_content_detected?: number | null;
          id: string;
          total_posts_analyzed?: number | null;
          user_id: string;
          week_start?: string | null;
        };
        Update: {
          created_at?: string | null;
          harmful_content_detected?: number | null;
          id?: string;
          total_posts_analyzed?: number | null;
          user_id?: string;
          week_start?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      geography_columns: {
        Row: {
          coord_dimension: number | null;
          f_geography_column: unknown;
          f_table_catalog: unknown;
          f_table_name: unknown;
          f_table_schema: unknown;
          srid: number | null;
          type: string | null;
        };
        ComputedFields: never;
        Relationships: [];
      };
      geometry_columns: {
        Row: {
          coord_dimension: number | null;
          f_geometry_column: unknown;
          f_table_catalog: string | null;
          f_table_name: unknown;
          f_table_schema: unknown;
          srid: number | null;
          type: string | null;
        };
        ComputedFields: never;
        Insert: {
          coord_dimension?: number | null;
          f_geometry_column?: unknown;
          f_table_catalog?: string | null;
          f_table_name?: unknown;
          f_table_schema?: unknown;
          srid?: number | null;
          type?: string | null;
        };
        Update: {
          coord_dimension?: number | null;
          f_geometry_column?: unknown;
          f_table_catalog?: string | null;
          f_table_name?: unknown;
          f_table_schema?: unknown;
          srid?: number | null;
          type?: string | null;
        };
        Relationships: [];
      };
      v_public_profiles: {
        Row: {
          avatar_url: string | null;
          created_at: string | null;
          department_id: string | null;
          designation: string | null;
          district: string | null;
          division: string | null;
          full_name: string | null;
          id: string | null;
          is_verified: boolean | null;
          role: Database["public"]["Enums"]["user_role"] | null;
        };
        ComputedFields: never;
        Insert: {
          avatar_url?: string | null;
          created_at?: string | null;
          department_id?: string | null;
          designation?: string | null;
          district?: string | null;
          division?: string | null;
          full_name?: string | null;
          id?: string | null;
          is_verified?: boolean | null;
          role?: Database["public"]["Enums"]["user_role"] | null;
        };
        Update: {
          avatar_url?: string | null;
          created_at?: string | null;
          department_id?: string | null;
          designation?: string | null;
          district?: string | null;
          division?: string | null;
          full_name?: string | null;
          id?: string | null;
          is_verified?: boolean | null;
          role?: Database["public"]["Enums"]["user_role"] | null;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_department_id_fkey";
            columns: ["department_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
        ];
      };
      v_reports_masked: {
        Row: {
          address: string | null;
          ai_confidence_score: number | null;
          ai_verdict: string | null;
          ai_verified: boolean | null;
          assigned_at: string | null;
          assigned_dept_id: string | null;
          citizen_id: string | null;
          created_at: string | null;
          description: string | null;
          district: string | null;
          division: string | null;
          id: string | null;
          is_anonymous: boolean | null;
          is_emergency: boolean | null;
          latitude: number | null;
          longitude: number | null;
          resolution_note: string | null;
          resolved_at: string | null;
          status: Database["public"]["Enums"]["report_status"] | null;
          sub_category: string | null;
          title: string | null;
          union_or_ward: string | null;
          upazila: string | null;
          updated_at: string | null;
          upvote_count: number | null;
          view_count: number | null;
        };
        ComputedFields: never;
        Insert: {
          address?: string | null;
          ai_confidence_score?: number | null;
          ai_verdict?: string | null;
          ai_verified?: boolean | null;
          assigned_at?: string | null;
          assigned_dept_id?: string | null;
          citizen_id?: never;
          created_at?: string | null;
          description?: string | null;
          district?: string | null;
          division?: string | null;
          id?: string | null;
          is_anonymous?: boolean | null;
          is_emergency?: boolean | null;
          latitude?: number | null;
          longitude?: number | null;
          resolution_note?: string | null;
          resolved_at?: string | null;
          status?: Database["public"]["Enums"]["report_status"] | null;
          sub_category?: string | null;
          title?: string | null;
          union_or_ward?: string | null;
          upazila?: string | null;
          updated_at?: string | null;
          upvote_count?: number | null;
          view_count?: number | null;
        };
        Update: {
          address?: string | null;
          ai_confidence_score?: number | null;
          ai_verdict?: string | null;
          ai_verified?: boolean | null;
          assigned_at?: string | null;
          assigned_dept_id?: string | null;
          citizen_id?: never;
          created_at?: string | null;
          description?: string | null;
          district?: string | null;
          division?: string | null;
          id?: string | null;
          is_anonymous?: boolean | null;
          is_emergency?: boolean | null;
          latitude?: number | null;
          longitude?: number | null;
          resolution_note?: string | null;
          resolved_at?: string | null;
          status?: Database["public"]["Enums"]["report_status"] | null;
          sub_category?: string | null;
          title?: string | null;
          union_or_ward?: string | null;
          upazila?: string | null;
          updated_at?: string | null;
          upvote_count?: number | null;
          view_count?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "reports_assigned_dept_id_fkey";
            columns: ["assigned_dept_id"];
            isOneToOne: false;
            referencedRelation: "departments";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Functions: {
      _postgis_deprecate: {
        Args: { newname: string; oldname: string; version: string };
        Returns: undefined;
      };
      _postgis_index_extent: {
        Args: { col: string; tbl: unknown };
        Returns: unknown;
      };
      _postgis_pgsql_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      _postgis_scripts_pgsql_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      _postgis_selectivity: {
        Args: { att_name: string; geom: unknown; mode?: string; tbl: unknown };
        Returns: number;
      };
      _postgis_stats: {
        Args: { ""?: string; att_name: string; tbl: unknown };
        Returns: string;
      };
      _st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_contains: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      _st_crosses: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_dwithin: {
        Args: {
          geog1: unknown;
          geog2: unknown;
          tolerance: number;
          use_spheroid?: boolean;
        };
        Returns: boolean;
      };
      _st_equals: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_intersects: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown };
        Returns: number;
      };
      _st_longestline: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      _st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      _st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_overlaps: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_sortablehash: { Args: { geom: unknown }; Returns: number };
      _st_touches: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      _st_voronoi: {
        Args: {
          clip?: unknown;
          g1: unknown;
          return_polygons?: boolean;
          tolerance?: number;
        };
        Returns: unknown;
      };
      _st_within: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      addauth: { Args: { "": string }; Returns: boolean };
      addgeometrycolumn:
        | {
            Args: {
              catalog_name: string;
              column_name: string;
              new_dim: number;
              new_srid_in: number;
              new_type: string;
              schema_name: string;
              table_name: string;
              use_typmod?: boolean;
            };
            Returns: string;
          }
        | {
            Args: {
              column_name: string;
              new_dim: number;
              new_srid: number;
              new_type: string;
              schema_name: string;
              table_name: string;
              use_typmod?: boolean;
            };
            Returns: string;
          }
        | {
            Args: {
              column_name: string;
              new_dim: number;
              new_srid: number;
              new_type: string;
              table_name: string;
              use_typmod?: boolean;
            };
            Returns: string;
          };
      disablelongtransactions: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      dropgeometrycolumn:
        | {
            Args: {
              catalog_name: string;
              column_name: string;
              schema_name: string;
              table_name: string;
            };
            Returns: string;
          }
        | {
            Args: {
              column_name: string;
              schema_name: string;
              table_name: string;
            };
            Returns: string;
          }
        | {
            Args: { column_name: string; table_name: string };
            Returns: string;
          };
      dropgeometrytable:
        | {
            Args: {
              catalog_name: string;
              schema_name: string;
              table_name: string;
            };
            Returns: string;
          }
        | { Args: { schema_name: string; table_name: string }; Returns: string }
        | { Args: { table_name: string }; Returns: string };
      enablelongtransactions: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      fn_admin_analytics: { Args: Record<PropertyKey, never>; Returns: Json };
      fn_get_my_profile: {
        Args: Record<PropertyKey, never>;
        Returns: {
          avatar_url: string | null;
          birth_registration: string | null;
          created_at: string;
          date_of_birth: string | null;
          department_id: string | null;
          designation: string | null;
          district: string | null;
          division: string | null;
          email: string;
          employee_id: string | null;
          full_name: string;
          gender: Database["public"]["Enums"]["gender_type"] | null;
          id: string;
          is_active: boolean;
          is_profile_complete: boolean;
          is_verified: boolean;
          last_seen_at: string | null;
          national_id: string | null;
          phone: string | null;
          postal_code: string | null;
          road_or_house: string | null;
          role: Database["public"]["Enums"]["user_role"];
          thana: string | null;
          total_reports: number;
          union_or_ward: string | null;
          upazila: string | null;
          updated_at: string;
          village_or_area: string | null;
        }[];
        SetofOptions: {
          from: "*";
          to: "profiles";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      fn_get_public_stats: { Args: Record<PropertyKey, never>; Returns: Json };
      geometry: { Args: { "": string }; Returns: unknown };
      geometry_above: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_below: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_cmp: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      geometry_contained_3d: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_contains: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_contains_3d: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_distance_box: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      geometry_distance_centroid: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      geometry_eq: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_ge: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_gt: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_le: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_left: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_lt: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_overabove: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_overbelow: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_overlaps: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_overlaps_3d: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_overleft: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_overright: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_right: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_same: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_same_3d: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geometry_within: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      geomfromewkt: { Args: { "": string }; Returns: unknown };
      get_conversation_previews: {
        Args: { p_conversation_ids: string[] };
        Returns: {
          conversation_id: string;
          last_message_preview: string;
          unread_count: number;
        }[];
      };
      get_my_department: { Args: Record<PropertyKey, never>; Returns: string };
      get_my_role: { Args: Record<PropertyKey, never>; Returns: string };
      gettransactionid: { Args: Record<PropertyKey, never>; Returns: unknown };
      increment_report_view: {
        Args: { report_id: string };
        Returns: undefined;
      };
      is_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      longtransactionsenabled: {
        Args: Record<PropertyKey, never>;
        Returns: boolean;
      };
      match_laws: {
        Args: {
          match_count: number;
          match_threshold: number;
          query_embedding: string;
        };
        Returns: {
          content: string;
          id: number;
          similarity: number;
          source_file: string;
          title: string;
        }[];
      };
      nearby_hospitals: {
        Args: {
          emergency_only?: boolean;
          page_limit?: number;
          page_offset?: number;
          search_term?: string;
          user_lat: number;
          user_lng: number;
        };
        Returns: {
          address: string;
          beds: number;
          distance: number;
          district: string;
          division: string;
          emergency_phone: string;
          has_emergency: boolean;
          id: string;
          is_active: boolean;
          latitude: number;
          longitude: number;
          name: string;
          phone: string;
          type: string;
          upazila: string;
        }[];
      };
      nearby_reports: {
        Args: { lat: number; lng: number; radius_meters: number };
        Returns: {
          address: string | null;
          ai_checked_at: string | null;
          ai_confidence_score: number | null;
          ai_verdict: string | null;
          ai_verified: boolean | null;
          assigned_at: string | null;
          assigned_by: string | null;
          assigned_dept_id: string | null;
          citizen_id: string;
          created_at: string;
          description: string;
          district: string | null;
          division: string | null;
          id: string;
          is_anonymous: boolean;
          is_emergency: boolean;
          latitude: number | null;
          location: unknown;
          longitude: number | null;
          matched_report_id: string | null;
          resolution_note: string | null;
          resolved_at: string | null;
          resolved_by: string | null;
          status: Database["public"]["Enums"]["report_status"];
          sub_category: string | null;
          thana: string | null;
          title: string;
          union_or_ward: string | null;
          upazila: string | null;
          updated_at: string;
          upvote_count: number;
          view_count: number;
        }[];
        SetofOptions: {
          from: "*";
          to: "reports";
          isOneToOne: false;
          isSetofReturn: true;
        };
      };
      populate_geometry_columns:
        | { Args: { tbl_oid: unknown; use_typmod?: boolean }; Returns: number }
        | { Args: { use_typmod?: boolean }; Returns: string };
      postgis_constraint_dims: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string };
        Returns: number;
      };
      postgis_constraint_srid: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string };
        Returns: number;
      };
      postgis_constraint_type: {
        Args: { geomcolumn: string; geomschema: string; geomtable: string };
        Returns: string;
      };
      postgis_extensions_upgrade: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_full_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_geos_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_lib_build_date: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_lib_revision: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_lib_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_libjson_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_liblwgeom_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_libprotobuf_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_libxml_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_proj_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_scripts_build_date: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_scripts_installed: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_scripts_released: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_svn_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      postgis_type_name: {
        Args: {
          coord_dimension: number;
          geomname: string;
          use_new_name?: boolean;
        };
        Returns: string;
      };
      postgis_version: { Args: Record<PropertyKey, never>; Returns: string };
      postgis_wagyu_version: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      st_3dclosestpoint: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_3ddistance: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      st_3dintersects: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_3dlongestline: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_3dmakebox: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_3dmaxdistance: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      st_3dshortestline: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_addpoint: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_angle:
        | { Args: { line1: unknown; line2: unknown }; Returns: number }
        | {
            Args: { pt1: unknown; pt2: unknown; pt3: unknown; pt4?: unknown };
            Returns: number;
          };
      st_area:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number };
      st_asencodedpolyline: {
        Args: { geom: unknown; nprecision?: number };
        Returns: string;
      };
      st_asewkt: { Args: { "": string }; Returns: string };
      st_asgeojson:
        | {
            Args: {
              geog: unknown;
              maxdecimaldigits?: number;
              options?: number;
            };
            Returns: string;
          }
        | {
            Args: {
              geom: unknown;
              maxdecimaldigits?: number;
              options?: number;
            };
            Returns: string;
          }
        | {
            Args: {
              geom_column?: string;
              maxdecimaldigits?: number;
              pretty_bool?: boolean;
              r: Record<string, unknown>;
            };
            Returns: string;
          }
        | { Args: { "": string }; Returns: string };
      st_asgml:
        | {
            Args: {
              geog: unknown;
              id?: string;
              maxdecimaldigits?: number;
              nprefix?: string;
              options?: number;
            };
            Returns: string;
          }
        | {
            Args: {
              geom: unknown;
              maxdecimaldigits?: number;
              options?: number;
            };
            Returns: string;
          }
        | { Args: { "": string }; Returns: string }
        | {
            Args: {
              geog: unknown;
              id?: string;
              maxdecimaldigits?: number;
              nprefix?: string;
              options?: number;
              version: number;
            };
            Returns: string;
          }
        | {
            Args: {
              geom: unknown;
              id?: string;
              maxdecimaldigits?: number;
              nprefix?: string;
              options?: number;
              version: number;
            };
            Returns: string;
          };
      st_askml:
        | {
            Args: {
              geog: unknown;
              maxdecimaldigits?: number;
              nprefix?: string;
            };
            Returns: string;
          }
        | {
            Args: {
              geom: unknown;
              maxdecimaldigits?: number;
              nprefix?: string;
            };
            Returns: string;
          }
        | { Args: { "": string }; Returns: string };
      st_aslatlontext: {
        Args: { geom: unknown; tmpl?: string };
        Returns: string;
      };
      st_asmarc21: {
        Args: { format?: string; geom: unknown };
        Returns: string;
      };
      st_asmvtgeom: {
        Args: {
          bounds: unknown;
          buffer?: number;
          clip_geom?: boolean;
          extent?: number;
          geom: unknown;
        };
        Returns: unknown;
      };
      st_assvg:
        | {
            Args: { geog: unknown; maxdecimaldigits?: number; rel?: number };
            Returns: string;
          }
        | {
            Args: { geom: unknown; maxdecimaldigits?: number; rel?: number };
            Returns: string;
          }
        | { Args: { "": string }; Returns: string };
      st_astext: { Args: { "": string }; Returns: string };
      st_astwkb:
        | {
            Args: {
              geom: unknown;
              prec?: number;
              prec_m?: number;
              prec_z?: number;
              with_boxes?: boolean;
              with_sizes?: boolean;
            };
            Returns: string;
          }
        | {
            Args: {
              geom: unknown[];
              ids: number[];
              prec?: number;
              prec_m?: number;
              prec_z?: number;
              with_boxes?: boolean;
              with_sizes?: boolean;
            };
            Returns: string;
          };
      st_asx3d: {
        Args: { geom: unknown; maxdecimaldigits?: number; options?: number };
        Returns: string;
      };
      st_azimuth:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: number }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_boundingdiagonal: {
        Args: { fits?: boolean; geom: unknown };
        Returns: unknown;
      };
      st_buffer:
        | {
            Args: { geom: unknown; options?: string; radius: number };
            Returns: unknown;
          }
        | {
            Args: { geom: unknown; quadsegs: number; radius: number };
            Returns: unknown;
          };
      st_centroid: { Args: { "": string }; Returns: unknown };
      st_clipbybox2d: {
        Args: { box: unknown; geom: unknown };
        Returns: unknown;
      };
      st_closestpoint: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_collect: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_concavehull: {
        Args: {
          param_allow_holes?: boolean;
          param_geom: unknown;
          param_pctconvex: number;
        };
        Returns: unknown;
      };
      st_contains: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_containsproperly: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_coorddim: { Args: { geometry: unknown }; Returns: number };
      st_coveredby:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_covers:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_crosses: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_curvetoline: {
        Args: { flags?: number; geom: unknown; tol?: number; toltype?: number };
        Returns: unknown;
      };
      st_delaunaytriangles: {
        Args: { flags?: number; g1: unknown; tolerance?: number };
        Returns: unknown;
      };
      st_difference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number };
        Returns: unknown;
      };
      st_disjoint: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_distance:
        | {
            Args: { geog1: unknown; geog2: unknown; use_spheroid?: boolean };
            Returns: number;
          }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number };
      st_distancesphere:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: number }
        | {
            Args: { geom1: unknown; geom2: unknown; radius: number };
            Returns: number;
          };
      st_distancespheroid: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      st_dwithin: {
        Args: {
          geog1: unknown;
          geog2: unknown;
          tolerance: number;
          use_spheroid?: boolean;
        };
        Returns: boolean;
      };
      st_equals: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_expand:
        | { Args: { box: unknown; dx: number; dy: number }; Returns: unknown }
        | {
            Args: { box: unknown; dx: number; dy: number; dz?: number };
            Returns: unknown;
          }
        | {
            Args: {
              dm?: number;
              dx: number;
              dy: number;
              dz?: number;
              geom: unknown;
            };
            Returns: unknown;
          };
      st_force3d: {
        Args: { geom: unknown; zvalue?: number };
        Returns: unknown;
      };
      st_force3dm: {
        Args: { geom: unknown; mvalue?: number };
        Returns: unknown;
      };
      st_force3dz: {
        Args: { geom: unknown; zvalue?: number };
        Returns: unknown;
      };
      st_force4d: {
        Args: { geom: unknown; mvalue?: number; zvalue?: number };
        Returns: unknown;
      };
      st_generatepoints:
        | { Args: { area: unknown; npoints: number }; Returns: unknown }
        | {
            Args: { area: unknown; npoints: number; seed: number };
            Returns: unknown;
          };
      st_geogfromtext: { Args: { "": string }; Returns: unknown };
      st_geographyfromtext: { Args: { "": string }; Returns: unknown };
      st_geohash:
        | { Args: { geog: unknown; maxchars?: number }; Returns: string }
        | { Args: { geom: unknown; maxchars?: number }; Returns: string };
      st_geomcollfromtext: { Args: { "": string }; Returns: unknown };
      st_geometricmedian: {
        Args: {
          fail_if_not_converged?: boolean;
          g: unknown;
          max_iter?: number;
          tolerance?: number;
        };
        Returns: unknown;
      };
      st_geometryfromtext: { Args: { "": string }; Returns: unknown };
      st_geomfromewkt: { Args: { "": string }; Returns: unknown };
      st_geomfromgeojson:
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": Json }; Returns: unknown }
        | { Args: { "": string }; Returns: unknown };
      st_geomfromgml: { Args: { "": string }; Returns: unknown };
      st_geomfromkml: { Args: { "": string }; Returns: unknown };
      st_geomfrommarc21: { Args: { marc21xml: string }; Returns: unknown };
      st_geomfromtext: { Args: { "": string }; Returns: unknown };
      st_gmltosql: { Args: { "": string }; Returns: unknown };
      st_hasarc: { Args: { geometry: unknown }; Returns: boolean };
      st_hausdorffdistance: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      st_hexagon: {
        Args: {
          cell_i: number;
          cell_j: number;
          origin?: unknown;
          size: number;
        };
        Returns: unknown;
      };
      st_hexagongrid: {
        Args: { bounds: unknown; size: number };
        Returns: Record<string, unknown>[];
      };
      st_interpolatepoint: {
        Args: { line: unknown; point: unknown };
        Returns: number;
      };
      st_intersection: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number };
        Returns: unknown;
      };
      st_intersects:
        | { Args: { geog1: unknown; geog2: unknown }; Returns: boolean }
        | { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_isvaliddetail: {
        Args: { flags?: number; geom: unknown };
        Returns: Database["public"]["CompositeTypes"]["valid_detail"];
        SetofOptions: {
          from: "*";
          to: "valid_detail";
          isOneToOne: true;
          isSetofReturn: false;
        };
      };
      st_length:
        | { Args: { geog: unknown; use_spheroid?: boolean }; Returns: number }
        | { Args: { "": string }; Returns: number };
      st_letters: { Args: { font?: Json; letters: string }; Returns: unknown };
      st_linecrossingdirection: {
        Args: { line1: unknown; line2: unknown };
        Returns: number;
      };
      st_linefromencodedpolyline: {
        Args: { nprecision?: number; txtin: string };
        Returns: unknown;
      };
      st_linefromtext: { Args: { "": string }; Returns: unknown };
      st_linelocatepoint: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      st_linetocurve: { Args: { geometry: unknown }; Returns: unknown };
      st_locatealong: {
        Args: { geometry: unknown; leftrightoffset?: number; measure: number };
        Returns: unknown;
      };
      st_locatebetween: {
        Args: {
          frommeasure: number;
          geometry: unknown;
          leftrightoffset?: number;
          tomeasure: number;
        };
        Returns: unknown;
      };
      st_locatebetweenelevations: {
        Args: { fromelevation: number; geometry: unknown; toelevation: number };
        Returns: unknown;
      };
      st_longestline: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_makebox2d: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_makeline: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_makevalid: {
        Args: { geom: unknown; params: string };
        Returns: unknown;
      };
      st_maxdistance: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: number;
      };
      st_minimumboundingcircle: {
        Args: { inputgeom: unknown; segs_per_quarter?: number };
        Returns: unknown;
      };
      st_mlinefromtext: { Args: { "": string }; Returns: unknown };
      st_mpointfromtext: { Args: { "": string }; Returns: unknown };
      st_mpolyfromtext: { Args: { "": string }; Returns: unknown };
      st_multilinestringfromtext: { Args: { "": string }; Returns: unknown };
      st_multipointfromtext: { Args: { "": string }; Returns: unknown };
      st_multipolygonfromtext: { Args: { "": string }; Returns: unknown };
      st_node: { Args: { g: unknown }; Returns: unknown };
      st_normalize: { Args: { geom: unknown }; Returns: unknown };
      st_offsetcurve: {
        Args: { distance: number; line: unknown; params?: string };
        Returns: unknown;
      };
      st_orderingequals: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_overlaps: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_perimeter: {
        Args: { geog: unknown; use_spheroid?: boolean };
        Returns: number;
      };
      st_pointfromtext: { Args: { "": string }; Returns: unknown };
      st_pointm: {
        Args: {
          mcoordinate: number;
          srid?: number;
          xcoordinate: number;
          ycoordinate: number;
        };
        Returns: unknown;
      };
      st_pointz: {
        Args: {
          srid?: number;
          xcoordinate: number;
          ycoordinate: number;
          zcoordinate: number;
        };
        Returns: unknown;
      };
      st_pointzm: {
        Args: {
          mcoordinate: number;
          srid?: number;
          xcoordinate: number;
          ycoordinate: number;
          zcoordinate: number;
        };
        Returns: unknown;
      };
      st_polyfromtext: { Args: { "": string }; Returns: unknown };
      st_polygonfromtext: { Args: { "": string }; Returns: unknown };
      st_project: {
        Args: { azimuth: number; distance: number; geog: unknown };
        Returns: unknown;
      };
      st_quantizecoordinates: {
        Args: {
          g: unknown;
          prec_m?: number;
          prec_x: number;
          prec_y?: number;
          prec_z?: number;
        };
        Returns: unknown;
      };
      st_reduceprecision: {
        Args: { geom: unknown; gridsize: number };
        Returns: unknown;
      };
      st_relate: { Args: { geom1: unknown; geom2: unknown }; Returns: string };
      st_removerepeatedpoints: {
        Args: { geom: unknown; tolerance?: number };
        Returns: unknown;
      };
      st_segmentize: {
        Args: { geog: unknown; max_segment_length: number };
        Returns: unknown;
      };
      st_setsrid:
        | { Args: { geog: unknown; srid: number }; Returns: unknown }
        | { Args: { geom: unknown; srid: number }; Returns: unknown };
      st_sharedpaths: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_shortestline: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_simplifypolygonhull: {
        Args: { geom: unknown; is_outer?: boolean; vertex_fraction: number };
        Returns: unknown;
      };
      st_split: { Args: { geom1: unknown; geom2: unknown }; Returns: unknown };
      st_square: {
        Args: {
          cell_i: number;
          cell_j: number;
          origin?: unknown;
          size: number;
        };
        Returns: unknown;
      };
      st_squaregrid: {
        Args: { bounds: unknown; size: number };
        Returns: Record<string, unknown>[];
      };
      st_srid:
        | { Args: { geog: unknown }; Returns: number }
        | { Args: { geom: unknown }; Returns: number };
      st_subdivide: {
        Args: { geom: unknown; gridsize?: number; maxvertices?: number };
        Returns: unknown[];
      };
      st_swapordinates: {
        Args: { geom: unknown; ords: unknown };
        Returns: unknown;
      };
      st_symdifference: {
        Args: { geom1: unknown; geom2: unknown; gridsize?: number };
        Returns: unknown;
      };
      st_symmetricdifference: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: unknown;
      };
      st_tileenvelope: {
        Args: {
          bounds?: unknown;
          margin?: number;
          x: number;
          y: number;
          zoom: number;
        };
        Returns: unknown;
      };
      st_touches: {
        Args: { geom1: unknown; geom2: unknown };
        Returns: boolean;
      };
      st_transform:
        | {
            Args: { from_proj: string; geom: unknown; to_proj: string };
            Returns: unknown;
          }
        | {
            Args: { from_proj: string; geom: unknown; to_srid: number };
            Returns: unknown;
          }
        | { Args: { geom: unknown; to_proj: string }; Returns: unknown };
      st_triangulatepolygon: { Args: { g1: unknown }; Returns: unknown };
      st_union:
        | { Args: { geom1: unknown; geom2: unknown }; Returns: unknown }
        | {
            Args: { geom1: unknown; geom2: unknown; gridsize: number };
            Returns: unknown;
          };
      st_voronoilines: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number };
        Returns: unknown;
      };
      st_voronoipolygons: {
        Args: { extend_to?: unknown; g1: unknown; tolerance?: number };
        Returns: unknown;
      };
      st_within: { Args: { geom1: unknown; geom2: unknown }; Returns: boolean };
      st_wkbtosql: { Args: { wkb: string }; Returns: unknown };
      st_wkttosql: { Args: { "": string }; Returns: unknown };
      st_wrapx: {
        Args: { geom: unknown; move: number; wrap: number };
        Returns: unknown;
      };
      unlockrows: { Args: { "": string }; Returns: number };
      updategeometrysrid: {
        Args: {
          catalogn_name: string;
          column_name: string;
          new_srid_in: number;
          schema_name: string;
          table_name: string;
        };
        Returns: string;
      };
    };
    Enums: {
      chat_topic: "law" | "health" | "farming" | "education" | "general";
      complaint_status: "submitted" | "under_review" | "resolved" | "rejected";
      department_type:
        | "police"
        | "urban_local"
        | "fire_service"
        | "health"
        | "education";
      gender_type: "male" | "female" | "other";
      media_type: "image" | "video";
      notification_type:
        | "report_submitted"
        | "report_verified"
        | "report_assigned"
        | "report_updated"
        | "report_resolved"
        | "report_reopened"
        | "complaint_update"
        | "system";
      report_category:
        | "murder"
        | "robbery"
        | "theft"
        | "rape"
        | "assault"
        | "threat"
        | "kidnapping"
        | "fraud"
        | "drug"
        | "vandalism"
        | "crime_other"
        | "road_damage"
        | "traffic_light"
        | "street_light"
        | "footpath"
        | "bridge_damage"
        | "drainage"
        | "garbage"
        | "public_property"
        | "water_supply"
        | "gas_supply"
        | "urban_other"
        | "fire"
        | "flood"
        | "accident"
        | "building_collapse"
        | "gas_leak"
        | "emergency_other"
        | "health_hazard"
        | "epidemic"
        | "hospital_issue"
        | "health_other"
        | "air_pollution"
        | "water_pollution"
        | "noise_pollution"
        | "tree_cutting"
        | "environment_other"
        | "power_outage"
        | "power_other"
        | "other";
      report_status:
        | "pending"
        | "ai_rejected"
        | "ai_verified"
        | "assigned"
        | "in_progress"
        | "resolved"
        | "closed"
        | "reopened";
      user_role:
        | "citizen"
        | "admin"
        | "police"
        | "urban_local"
        | "fire_service"
        | "health"
        | "education";
    };
    CompositeTypes: {
      geometry_dump: {
        path: number[] | null;
        geom: unknown;
      };
      valid_detail: {
        valid: boolean | null;
        reason: string | null;
        location: unknown;
      };
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      chat_topic: ["law", "health", "farming", "education", "general"],
      complaint_status: ["submitted", "under_review", "resolved", "rejected"],
      department_type: [
        "police",
        "urban_local",
        "fire_service",
        "health",
        "education",
      ],
      gender_type: ["male", "female", "other"],
      media_type: ["image", "video"],
      notification_type: [
        "report_submitted",
        "report_verified",
        "report_assigned",
        "report_updated",
        "report_resolved",
        "report_reopened",
        "complaint_update",
        "system",
      ],
      report_category: [
        "murder",
        "robbery",
        "theft",
        "rape",
        "assault",
        "threat",
        "kidnapping",
        "fraud",
        "drug",
        "vandalism",
        "crime_other",
        "road_damage",
        "traffic_light",
        "street_light",
        "footpath",
        "bridge_damage",
        "drainage",
        "garbage",
        "public_property",
        "water_supply",
        "gas_supply",
        "urban_other",
        "fire",
        "flood",
        "accident",
        "building_collapse",
        "gas_leak",
        "emergency_other",
        "health_hazard",
        "epidemic",
        "hospital_issue",
        "health_other",
        "air_pollution",
        "water_pollution",
        "noise_pollution",
        "tree_cutting",
        "environment_other",
        "power_outage",
        "power_other",
        "other",
      ],
      report_status: [
        "pending",
        "ai_rejected",
        "ai_verified",
        "assigned",
        "in_progress",
        "resolved",
        "closed",
        "reopened",
      ],
      user_role: [
        "citizen",
        "admin",
        "police",
        "urban_local",
        "fire_service",
        "health",
        "education",
      ],
    },
  },
} as const;
