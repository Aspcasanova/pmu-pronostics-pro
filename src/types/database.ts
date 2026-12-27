export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      access_logs: {
        Row: {
          created_at: string
          device_id: string | null
          id: number
          race_id: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_id?: string | null
          id?: number
          race_id?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          device_id?: string | null
          id?: number
          race_id?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "access_logs_device_id_fkey"
            columns: ["device_id"]
            isOneToOne: false
            referencedRelation: "devices"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_logs_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "access_logs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          details: NonNullable<Json>
          id: string
          target_id: string | null
          target_type: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_type: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          details?: NonNullable<Json>
          id?: string
          target_id?: string | null
          target_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_log_actor_id_fkey"
            columns: ["actor_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      devices: {
        Row: {
          created_at: string
          fingerprint: string
          first_seen: string
          id: string
          label: string | null
          last_seen: string
          otp_verified: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          fingerprint: string
          first_seen?: string
          id?: string
          label?: string | null
          last_seen?: string
          otp_verified?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          fingerprint?: string
          first_seen?: string
          id?: string
          label?: string | null
          last_seen?: string
          otp_verified?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "devices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      horses: {
        Row: {
          birth_year: number | null
          career_stats: NonNullable<Json>
          country: string | null
          created_at: string
          id: string
          name: string
          profile_url: string | null
          recent_form: string | null
          sex: string | null
          source_horse_id: string
          source_key: string
          source_updated_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          birth_year?: number | null
          career_stats?: NonNullable<Json>
          country?: string | null
          created_at?: string
          id?: string
          name: string
          profile_url?: string | null
          recent_form?: string | null
          sex?: string | null
          source_horse_id: string
          source_key: string
          source_updated_at?: string | null
          updated_at?: string
        }
        Update: {
          birth_year?: number | null
          career_stats?: NonNullable<Json>
          country?: string | null
          created_at?: string
          id?: string
          name?: string
          profile_url?: string | null
          recent_form?: string | null
          sex?: string | null
          source_horse_id?: string
          source_key?: string
          source_updated_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount: number
          checkout_url: string | null
          created_at: string
          currency: string
          fee_charge_mode: string | null
          id: string
          provider: string
          provider_ref: string | null
          raw_payload: Json | null
          status: Database["public"]["Enums"]["pay_status"]
          subscription_id: string
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          amount: number
          checkout_url?: string | null
          created_at?: string
          currency?: string
          fee_charge_mode?: string | null
          id?: string
          provider?: string
          provider_ref?: string | null
          raw_payload?: Json | null
          status?: Database["public"]["Enums"]["pay_status"]
          subscription_id: string
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          amount?: number
          checkout_url?: string | null
          created_at?: string
          currency?: string
          fee_charge_mode?: string | null
          id?: string
          provider?: string
          provider_ref?: string | null
          raw_payload?: Json | null
          status?: Database["public"]["Enums"]["pay_status"]
          subscription_id?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          code: string
          created_at: string
          duration_days: number
          id: string
          label: string
          price_xof: number
          tier: Database["public"]["Enums"]["tip_tier"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          duration_days: number
          id?: string
          label: string
          price_xof: number
          tier: Database["public"]["Enums"]["tip_tier"]
          updated_at?: string
        }
        Update: {
          code?: string
          created_at?: string
          duration_days?: number
          id?: string
          label?: string
          price_xof?: number
          tier?: Database["public"]["Enums"]["tip_tier"]
          updated_at?: string
        }
        Relationships: []
      }
      race_participants: {
        Row: {
          created_at: string
          draw_number: number | null
          finish_position: number | null
          horse_id: string
          horse_number: number
          id: string
          jockey_id: string | null
          non_runner: boolean
          odds: number | null
          participant_stats: NonNullable<Json>
          race_id: string
          source_updated_at: string | null
          trainer_id: string | null
          updated_at: string
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          draw_number?: number | null
          finish_position?: number | null
          horse_id: string
          horse_number: number
          id?: string
          jockey_id?: string | null
          non_runner?: boolean
          odds?: number | null
          participant_stats?: NonNullable<Json>
          race_id: string
          source_updated_at?: string | null
          trainer_id?: string | null
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          created_at?: string
          draw_number?: number | null
          finish_position?: number | null
          horse_id?: string
          horse_number?: number
          id?: string
          jockey_id?: string | null
          non_runner?: boolean
          odds?: number | null
          participant_stats?: NonNullable<Json>
          race_id?: string
          source_updated_at?: string | null
          trainer_id?: string | null
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "race_participants_horse_id_fkey"
            columns: ["horse_id"]
            isOneToOne: false
            referencedRelation: "horses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_participants_jockey_id_fkey"
            columns: ["jockey_id"]
            isOneToOne: false
            referencedRelation: "racing_people"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_participants_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "race_participants_trainer_id_fkey"
            columns: ["trainer_id"]
            isOneToOne: false
            referencedRelation: "racing_people"
            referencedColumns: ["id"]
          },
        ]
      }
      race_programs: {
        Row: {
          created_at: string
          created_by: string | null
          document_path: string | null
          hippodrome: string | null
          id: string
          meeting_name: string
          published: boolean
          race_date: string
          source_label: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          document_path?: string | null
          hippodrome?: string | null
          id?: string
          meeting_name: string
          published?: boolean
          race_date: string
          source_label?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          document_path?: string | null
          hippodrome?: string | null
          id?: string
          meeting_name?: string
          published?: boolean
          race_date?: string
          source_label?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "race_programs_created_by_fkey"
            columns: ["created_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      races: {
        Row: {
          bet_types: string[]
          created_at: string
          discipline: string | null
          hippodrome: string | null
          id: string
          locked_at: string | null
          meeting_name: string
          official_arrival: number[] | null
          program_id: string | null
          published_at: string | null
          race_number: number
          race_time: string
          result_confirmed_at: string | null
          result_source: string | null
          result_state: Database["public"]["Enums"]["result_state"]
          source_key: string | null
          source_race_id: string | null
          source_updated_at: string | null
          status: Database["public"]["Enums"]["race_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bet_types?: string[]
          created_at?: string
          discipline?: string | null
          hippodrome?: string | null
          id?: string
          locked_at?: string | null
          meeting_name: string
          official_arrival?: number[] | null
          program_id?: string | null
          published_at?: string | null
          race_number: number
          race_time: string
          result_confirmed_at?: string | null
          result_source?: string | null
          result_state?: Database["public"]["Enums"]["result_state"]
          source_key?: string | null
          source_race_id?: string | null
          source_updated_at?: string | null
          status?: Database["public"]["Enums"]["race_status"]
          updated_at?: string
        }
        Update: {
          bet_types?: string[]
          created_at?: string
          discipline?: string | null
          hippodrome?: string | null
          id?: string
          locked_at?: string | null
          meeting_name?: string
          official_arrival?: number[] | null
          program_id?: string | null
          published_at?: string | null
          race_number?: number
          race_time?: string
          result_confirmed_at?: string | null
          result_source?: string | null
          result_state?: Database["public"]["Enums"]["result_state"]
          source_key?: string | null
          source_race_id?: string | null
          source_updated_at?: string | null
          status?: Database["public"]["Enums"]["race_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "races_program_id_fkey"
            columns: ["program_id"]
            isOneToOne: false
            referencedRelation: "race_programs"
            referencedColumns: ["id"]
          },
        ]
      }
      racing_people: {
        Row: {
          career_stats: NonNullable<Json>
          country: string | null
          created_at: string
          full_name: string
          id: string
          profile_url: string | null
          role: string
          source_key: string
          source_person_id: string
          source_updated_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          career_stats?: NonNullable<Json>
          country?: string | null
          created_at?: string
          full_name: string
          id?: string
          profile_url?: string | null
          role: string
          source_key: string
          source_person_id: string
          source_updated_at?: string | null
          updated_at?: string
        }
        Update: {
          career_stats?: NonNullable<Json>
          country?: string | null
          created_at?: string
          full_name?: string
          id?: string
          profile_url?: string | null
          role?: string
          source_key?: string
          source_person_id?: string
          source_updated_at?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      racing_source_runs: {
        Row: {
          created_at: string
          feed_kind: string
          id: string
          message: string | null
          outcome: string
          records_changed: number
          records_seen: number
          source_key: string
          source_timestamp: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          feed_kind: string
          id?: string
          message?: string | null
          outcome: string
          records_changed?: number
          records_seen?: number
          source_key: string
          source_timestamp?: string | null
        }
        Update: {
          created_at?: string
          feed_kind?: string
          id?: string
          message?: string | null
          outcome?: string
          records_changed?: number
          records_seen?: number
          source_key?: string
          source_timestamp?: string | null
        }
        Relationships: []
      }
      subscriptions: {
        Row: {
          created_at: string
          expires_at: string | null
          id: string
          plan_id: string
          started_at: string | null
          status: Database["public"]["Enums"]["sub_status"]
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["sub_status"]
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          expires_at?: string | null
          id?: string
          plan_id?: string
          started_at?: string | null
          status?: Database["public"]["Enums"]["sub_status"]
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      tip_selections: {
        Row: {
          created_at: string
          horse_name: string | null
          horse_number: number
          id: string
          position: number
          role: string
          tip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          horse_name?: string | null
          horse_number: number
          id?: string
          position: number
          role: string
          tip_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          horse_name?: string | null
          horse_number?: number
          id?: string
          position?: number
          role?: string
          tip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tip_selections_tip_id_fkey"
            columns: ["tip_id"]
            isOneToOne: false
            referencedRelation: "tips"
            referencedColumns: ["id"]
          },
        ]
      }
      tips: {
        Row: {
          analysis: string | null
          confidence: number | null
          created_at: string
          id: string
          image_url: string | null
          race_id: string
          tier: Database["public"]["Enums"]["tip_tier"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          analysis?: string | null
          confidence?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          race_id: string
          tier?: Database["public"]["Enums"]["tip_tier"]
          updated_at?: string
        }
        Update: {
          analysis?: string | null
          confidence?: number | null
          created_at?: string
          id?: string
          image_url?: string | null
          race_id?: string
          tier?: Database["public"]["Enums"]["tip_tier"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "tips_race_id_fkey"
            columns: ["race_id"]
            isOneToOne: false
            referencedRelation: "races"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          created_at: string
          display_name: string | null
          email: string
          id: string
          is_blocked: boolean
          phone: string | null
          role: Database["public"]["Enums"]["user_role"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string | null
          email: string
          id: string
          is_blocked?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string | null
          email?: string
          id?: string
          is_blocked?: boolean
          phone?: string | null
          role?: Database["public"]["Enums"]["user_role"]
          updated_at?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          created_at: string
          event: string
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          provider_ref: string | null
          received_at: string
          signature_valid: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event: string
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          provider_ref?: string | null
          received_at?: string
          signature_valid: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          event?: string
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          provider_ref?: string | null
          received_at?: string
          signature_valid?: boolean
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      pay_status: "pending" | "success" | "failed" | "cancelled"
      race_status: "draft" | "published" | "locked" | "settled"
      result_state: "pending" | "provisional" | "official"
      sub_status: "pending" | "active" | "expired" | "cancelled"
      tip_tier: "free" | "subscriber" | "vip"
      user_role: "user" | "admin"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      pay_status: ["pending", "success", "failed", "cancelled"],
      race_status: ["draft", "published", "locked", "settled"],
      result_state: ["pending", "provisional", "official"],
      sub_status: ["pending", "active", "expired", "cancelled"],
      tip_tier: ["free", "subscriber", "vip"],
      user_role: ["user", "admin"],
    },
  },
} as const
