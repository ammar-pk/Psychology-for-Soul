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
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      appointments: {
        Row: {
          cancel_reason: string
          client_id: string
          created_at: string
          created_by: string | null
          duration_min: number
          id: string
          number: number
          psychologist_id: string
          reschedule_note: string
          reschedule_requested: boolean
          session_type: string
          slot_id: string | null
          starts_at: string
          status: Database["public"]["Enums"]["appointment_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          cancel_reason?: string
          client_id: string
          created_at?: string
          created_by?: string | null
          duration_min?: number
          id?: string
          number?: never
          psychologist_id: string
          reschedule_note?: string
          reschedule_requested?: boolean
          session_type?: string
          slot_id?: string | null
          starts_at: string
          status?: Database["public"]["Enums"]["appointment_status"]
          updated_at?: string
        }
        Update: {
          cancel_reason?: string
          client_id?: string
          created_at?: string
          created_by?: string | null
          duration_min?: number
          id?: string
          number?: never
          psychologist_id?: string
          reschedule_note?: string
          reschedule_requested?: boolean
          session_type?: string
          slot_id?: string | null
          starts_at?: string
          status?: Database["public"]["Enums"]["appointment_status"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_slot_id_fkey"
            columns: ["slot_id"]
            isOneToOne: false
            referencedRelation: "availability_slots"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_logs: {
        Row: {
          action: string
          actor_id: string | null
          actor_role: string | null
          created_at: string
          entity: string
          entity_id: string | null
          id: string
          summary: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          entity: string
          entity_id?: string | null
          id?: string
          summary?: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          entity?: string
          entity_id?: string | null
          id?: string
          summary?: string
        }
        Relationships: []
      }
      availability_slots: {
        Row: {
          created_at: string
          duration_min: number
          id: string
          is_booked: boolean
          psychologist_id: string
          starts_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_min?: number
          id?: string
          is_booked?: boolean
          psychologist_id: string
          starts_at: string
        }
        Update: {
          created_at?: string
          duration_min?: number
          id?: string
          is_booked?: boolean
          psychologist_id?: string
          starts_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "availability_slots_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
        ]
      }
      client_records: {
        Row: {
          admin_note: string
          client_id: string
          created_at: string
          onboarding_status: string
          psychologist_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string
          client_id: string
          created_at?: string
          onboarding_status?: string
          psychologist_id?: string | null
          updated_at?: string
        }
        Update: {
          admin_note?: string
          client_id?: string
          created_at?: string
          onboarding_status?: string
          psychologist_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_records_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_access_requests: {
        Row: {
          admin_user_id: string
          client_id: string
          created_at: string
          decided_at: string | null
          expires_at: string | null
          id: string
          psychologist_id: string
          reason: string
          status: string
        }
        ComputedFields: never
        Insert: {
          admin_user_id: string
          client_id: string
          created_at?: string
          decided_at?: string | null
          expires_at?: string | null
          id?: string
          psychologist_id: string
          reason: string
          status?: string
        }
        Update: {
          admin_user_id?: string
          client_id?: string
          created_at?: string
          decided_at?: string | null
          expires_at?: string | null
          id?: string
          psychologist_id?: string
          reason?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinical_access_requests_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
        ]
      }
      clinical_notes: {
        Row: {
          appointment_id: string
          body: string
          client_id: string
          created_at: string
          id: string
          progress: number | null
          psychologist_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          body: string
          client_id: string
          created_at?: string
          id?: string
          progress?: number | null
          psychologist_id: string
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          body?: string
          client_id?: string
          created_at?: string
          id?: string
          progress?: number | null
          psychologist_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "clinical_notes_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: false
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "clinical_notes_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
        ]
      }
      invitations: {
        Row: {
          created_at: string
          email: string
          id: string
          invited_by: string | null
          psychologist_id: string | null
          role: Database["public"]["Enums"]["app_role"]
          used_at: string | null
          used_by: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
          id?: string
          invited_by?: string | null
          psychologist_id?: string | null
          role: Database["public"]["Enums"]["app_role"]
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          created_at?: string
          email?: string
          id?: string
          invited_by?: string | null
          psychologist_id?: string | null
          role?: Database["public"]["Enums"]["app_role"]
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "invitations_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          body: string
          created_at: string
          id: string
          read_at: string | null
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          title: string
          user_id: string
        }
        Update: {
          body?: string
          created_at?: string
          id?: string
          read_at?: string | null
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      payments: {
        Row: {
          appointment_id: string
          centre_share: number
          client_id: string
          created_at: string
          exchange_rate: number
          id: string
          number: number
          original_amount: number
          original_currency: string
          pkr_equivalent: number
          proof_path: string | null
          psychologist_fee: number
          psychologist_id: string
          reference: string
          refund_amount: number
          reviewed_at: string | null
          reviewed_by: string | null
          settlement_id: string | null
          status: Database["public"]["Enums"]["payment_status"]
          submitted_at: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          appointment_id: string
          centre_share: number
          client_id: string
          created_at?: string
          exchange_rate?: number
          id?: string
          number?: never
          original_amount: number
          original_currency: string
          pkr_equivalent: number
          proof_path?: string | null
          psychologist_fee: number
          psychologist_id: string
          reference?: string
          refund_amount?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          settlement_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          submitted_at?: string | null
          updated_at?: string
        }
        Update: {
          appointment_id?: string
          centre_share?: number
          client_id?: string
          created_at?: string
          exchange_rate?: number
          id?: string
          number?: never
          original_amount?: number
          original_currency?: string
          pkr_equivalent?: number
          proof_path?: string | null
          psychologist_fee?: number
          psychologist_id?: string
          reference?: string
          refund_amount?: number
          reviewed_at?: string | null
          reviewed_by?: string | null
          settlement_id?: string | null
          status?: Database["public"]["Enums"]["payment_status"]
          submitted_at?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "payments_appointment_id_fkey"
            columns: ["appointment_id"]
            isOneToOne: true
            referencedRelation: "appointments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "payments_settlement_id_fkey"
            columns: ["settlement_id"]
            isOneToOne: false
            referencedRelation: "settlements"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          country: string
          created_at: string
          currency: string
          email: string | null
          full_name: string
          id: string
          phone: string
          phone_country_code: string
          timezone: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          country?: string
          created_at?: string
          currency?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string
          phone_country_code?: string
          timezone?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          country?: string
          created_at?: string
          currency?: string
          email?: string | null
          full_name?: string
          id?: string
          phone?: string
          phone_country_code?: string
          timezone?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      psychologists: {
        Row: {
          bio: string
          created_at: string
          fee_pkr: number
          focus_area: string
          id: string
          is_active: boolean
          languages: string
          name: string
          updated_at: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          bio?: string
          created_at?: string
          fee_pkr?: number
          focus_area?: string
          id?: string
          is_active?: boolean
          languages?: string
          name: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bio?: string
          created_at?: string
          fee_pkr?: number
          focus_area?: string
          id?: string
          is_active?: boolean
          languages?: string
          name?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      settings: {
        Row: {
          bank_details: string
          cancellation_policy: string
          centre_share_percent: number
          exchange_rates: NonNullable<Json>
          id: boolean
          min_booking_hours: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          bank_details?: string
          cancellation_policy?: string
          centre_share_percent?: number
          exchange_rates?: NonNullable<Json>
          id?: boolean
          min_booking_hours?: number
          updated_at?: string
        }
        Update: {
          bank_details?: string
          cancellation_policy?: string
          centre_share_percent?: number
          exchange_rates?: NonNullable<Json>
          id?: boolean
          min_booking_hours?: number
          updated_at?: string
        }
        Relationships: []
      }
      settlements: {
        Row: {
          created_at: string
          id: string
          number: number
          paid_at: string | null
          prepared_by: string | null
          psychologist_id: string
          reviewed_at: string | null
          reviewed_by: string | null
          session_count: number
          status: Database["public"]["Enums"]["settlement_status"]
          total_pkr: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          number?: never
          paid_at?: string | null
          prepared_by?: string | null
          psychologist_id: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_count?: number
          status?: Database["public"]["Enums"]["settlement_status"]
          total_pkr?: number
        }
        Update: {
          created_at?: string
          id?: string
          number?: never
          paid_at?: string | null
          prepared_by?: string | null
          psychologist_id?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          session_count?: number
          status?: Database["public"]["Enums"]["settlement_status"]
          total_pkr?: number
        }
        Relationships: [
          {
            foreignKeyName: "settlements_psychologist_id_fkey"
            columns: ["psychologist_id"]
            isOneToOne: false
            referencedRelation: "psychologists"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      _create_appointment: {
        Args: { _client: string; _slot: string; _type: string }
        Returns: string
      }
      _notify: {
        Args: { _body: string; _title: string; _user: string }
        Returns: undefined
      }
      _notify_staff: {
        Args: { _body: string; _title: string }
        Returns: undefined
      }
      book_appointment: {
        Args: { _session_type: string; _slot_id: string }
        Returns: string
      }
      cancel_appointment: {
        Args: { _appointment_id: string; _reason: string }
        Returns: undefined
      }
      decide_clinical_access: {
        Args: { _approve: boolean; _request_id: string }
        Returns: undefined
      }
      handle_sign_in: {
        Args: { _email: string; _name: string; _user_id: string }
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_staff: { Args: Record<PropertyKey, never>; Returns: boolean }
      my_client_ids: { Args: Record<PropertyKey, never>; Returns: string[] }
      my_psychologist_id: { Args: Record<PropertyKey, never>; Returns: string }
      my_role: {
        Args: Record<PropertyKey, never>
        Returns: Database["public"]["Enums"]["app_role"]
      }
      prepare_settlement: {
        Args: { _psychologist_id: string }
        Returns: string
      }
      record_session_outcome: {
        Args: {
          _appointment_id: string
          _outcome: Database["public"]["Enums"]["appointment_status"]
        }
        Returns: undefined
      }
      request_reschedule: {
        Args: { _appointment_id: string; _note: string }
        Returns: undefined
      }
      reschedule_appointment: {
        Args: { _appointment_id: string; _slot_id: string }
        Returns: undefined
      }
      review_payment: {
        Args: {
          _payment_id: string
          _status: Database["public"]["Enums"]["payment_status"]
        }
        Returns: undefined
      }
      review_settlement: {
        Args: {
          _settlement_id: string
          _status: Database["public"]["Enums"]["settlement_status"]
        }
        Returns: undefined
      }
      set_user_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: undefined
      }
      staff_schedule_appointment: {
        Args: { _client_id: string; _session_type: string; _slot_id: string }
        Returns: string
      }
      submit_payment_proof: {
        Args: { _payment_id: string; _proof_path: string; _reference: string }
        Returns: undefined
      }
    }
    Enums: {
      app_role: "admin" | "operations" | "psychologist" | "client"
      appointment_status:
        | "Requested"
        | "Awaiting Payment"
        | "Confirmed"
        | "Completed"
        | "Cancelled"
        | "No-show"
      payment_status:
        | "Awaiting Payment"
        | "Payment Submitted"
        | "Under Verification"
        | "Confirmed / Paid"
        | "Rejected"
        | "Refunded"
      settlement_status: "Prepared" | "Approved" | "Paid" | "Rejected"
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
      app_role: ["admin", "operations", "psychologist", "client"],
      appointment_status: [
        "Requested",
        "Awaiting Payment",
        "Confirmed",
        "Completed",
        "Cancelled",
        "No-show",
      ],
      payment_status: [
        "Awaiting Payment",
        "Payment Submitted",
        "Under Verification",
        "Confirmed / Paid",
        "Rejected",
        "Refunded",
      ],
      settlement_status: ["Prepared", "Approved", "Paid", "Rejected"],
    },
  },
} as const
