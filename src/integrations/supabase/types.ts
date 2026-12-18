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
      allowed_emails: {
        Row: {
          created_at: string
          email: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email: string
        }
        Update: {
          created_at?: string
          email?: string
        }
        Relationships: []
      }
      card_machines: {
        Row: {
          id: string
          name: string
          note: string
          position: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          name?: string
          note?: string
          position?: number
        }
        Update: {
          id?: string
          name?: string
          note?: string
          position?: number
        }
        Relationships: []
      }
      card_rates: {
        Row: {
          brand: string
          credit_1x_pct: number | null
          credit_2_6_pct: number | null
          credit_7_12_pct: number | null
          debit_pct: number | null
          id: string
          machine_id: string
          position: number
        }
        ComputedFields: never
        Insert: {
          brand?: string
          credit_1x_pct?: number | null
          credit_2_6_pct?: number | null
          credit_7_12_pct?: number | null
          debit_pct?: number | null
          id?: string
          machine_id: string
          position?: number
        }
        Update: {
          brand?: string
          credit_1x_pct?: number | null
          credit_2_6_pct?: number | null
          credit_7_12_pct?: number | null
          debit_pct?: number | null
          id?: string
          machine_id?: string
          position?: number
        }
        Relationships: [
          {
            foreignKeyName: "card_rates_machine_id_fkey"
            columns: ["machine_id"]
            isOneToOne: false
            referencedRelation: "card_machines"
            referencedColumns: ["id"]
          },
        ]
      }
      fixed_expenses: {
        Row: {
          category: string
          created_at: string
          description: string
          id: string
          monthly_value: number
          note: string
          position: number
          review: boolean
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          monthly_value?: number
          note?: string
          position?: number
          review?: boolean
        }
        Update: {
          category?: string
          created_at?: string
          description?: string
          id?: string
          monthly_value?: number
          note?: string
          position?: number
          review?: boolean
        }
        Relationships: []
      }
      parameters: {
        Row: {
          card_fee_pct: number | null
          chair_hours_month: number | null
          commission_pct: number | null
          id: number
          target_margin_pct: number | null
          tax_pct: number | null
        }
        ComputedFields: never
        Insert: {
          card_fee_pct?: number | null
          chair_hours_month?: number | null
          commission_pct?: number | null
          id?: number
          target_margin_pct?: number | null
          tax_pct?: number | null
        }
        Update: {
          card_fee_pct?: number | null
          chair_hours_month?: number | null
          commission_pct?: number | null
          id?: number
          target_margin_pct?: number | null
          tax_pct?: number | null
        }
        Relationships: []
      }
      procedures: {
        Row: {
          chair_hours: number
          created_at: string
          current_price: number | null
          id: string
          manual_supply_cost: number | null
          name: string
          position: number
          sheet_id: string | null
        }
        ComputedFields: never
        Insert: {
          chair_hours?: number
          created_at?: string
          current_price?: number | null
          id?: string
          manual_supply_cost?: number | null
          name?: string
          position?: number
          sheet_id?: string | null
        }
        Update: {
          chair_hours?: number
          created_at?: string
          current_price?: number | null
          id?: string
          manual_supply_cost?: number | null
          name?: string
          position?: number
          sheet_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "procedures_sheet_id_fkey"
            columns: ["sheet_id"]
            isOneToOne: false
            referencedRelation: "tech_sheets"
            referencedColumns: ["id"]
          },
        ]
      }
      supplies: {
        Row: {
          category: string
          created_at: string
          id: string
          name: string
          note: string
          position: number
          supplier: string
          unit: string
          unit_cost: number | null
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          id?: string
          name?: string
          note?: string
          position?: number
          supplier?: string
          unit?: string
          unit_cost?: number | null
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          name?: string
          note?: string
          position?: number
          supplier?: string
          unit?: string
          unit_cost?: number | null
        }
        Relationships: []
      }
      tech_sheet_items: {
        Row: {
          id: string
          position: number
          quantity: number
          sheet_id: string
          supply_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          position?: number
          quantity?: number
          sheet_id: string
          supply_id: string
        }
        Update: {
          id?: string
          position?: number
          quantity?: number
          sheet_id?: string
          supply_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "tech_sheet_items_sheet_id_fkey"
            columns: ["sheet_id"]
            isOneToOne: false
            referencedRelation: "tech_sheets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "tech_sheet_items_supply_id_fkey"
            columns: ["supply_id"]
            isOneToOne: false
            referencedRelation: "supplies"
            referencedColumns: ["id"]
          },
        ]
      }
      tech_sheets: {
        Row: {
          created_at: string
          id: string
          name: string
          position: number
          sheet_date: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: string
          position?: number
          sheet_date?: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          position?: number
          sheet_date?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      is_allowed: { Args: Record<PropertyKey, never>; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
