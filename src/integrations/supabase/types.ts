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
      champion_matchups: {
        Row: {
          bad_against: string[]
          champion_key: string
          good_against: string[]
        }
        ComputedFields: never
        Insert: {
          bad_against?: string[]
          champion_key: string
          good_against?: string[]
        }
        Update: {
          bad_against?: string[]
          champion_key?: string
          good_against?: string[]
        }
        Relationships: []
      }
      moderator_invite: {
        Row: {
          code_hash: string
          expires_at: string
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          expires_at: string
          singleton?: boolean
        }
        Update: {
          code_hash?: string
          expires_at?: string
          singleton?: boolean
        }
        Relationships: []
      }
      moderator_sessions: {
        Row: {
          code_hash: string
          session_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code_hash: string
          session_id: string
          user_id: string
        }
        Update: {
          code_hash?: string
          session_id?: string
          user_id?: string
        }
        Relationships: []
      }
      profiles: {
        Row: {
          nick: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          nick: string
          user_id: string
        }
        Update: {
          nick?: string
          user_id?: string
        }
        Relationships: []
      }
      scrims: {
        Row: {
          created_at: string
          enemy_bans: string[]
          enemy_picks: string[]
          format: string
          game_number: number
          id: string
          image_path: string | null
          notes: string
          opponent: string
          our_bans: string[]
          our_picks: string[]
          played_on: string | null
          player_nicks: string[]
          player_stats: NonNullable<Json>
          result: string
          series_id: string | null
          side: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enemy_bans?: string[]
          enemy_picks?: string[]
          format?: string
          game_number?: number
          id?: string
          image_path?: string | null
          notes?: string
          opponent?: string
          our_bans?: string[]
          our_picks?: string[]
          played_on?: string | null
          player_nicks?: string[]
          player_stats?: NonNullable<Json>
          result?: string
          series_id?: string | null
          side?: string
          team_id?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          enemy_bans?: string[]
          enemy_picks?: string[]
          format?: string
          game_number?: number
          id?: string
          image_path?: string | null
          notes?: string
          opponent?: string
          our_bans?: string[]
          our_picks?: string[]
          played_on?: string | null
          player_nicks?: string[]
          player_stats?: NonNullable<Json>
          result?: string
          series_id?: string | null
          side?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "scrims_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_access_requests: {
        Row: {
          approved_at: string | null
          email: string
          requested_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved_at?: string | null
          email: string
          requested_at?: string
          user_id: string
        }
        Update: {
          approved_at?: string | null
          email?: string
          requested_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_matchups: {
        Row: {
          bad_against: string[]
          champion_key: string
          good_against: string[]
          team_id: string
        }
        ComputedFields: never
        Insert: {
          bad_against?: string[]
          champion_key: string
          good_against?: string[]
          team_id: string
        }
        Update: {
          bad_against?: string[]
          champion_key?: string
          good_against?: string[]
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_matchups_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_members: {
        Row: {
          role: string
          team_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          role: string
          team_id: string
          user_id: string
        }
        Update: {
          role?: string
          team_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_members_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_roster: {
        Row: {
          created_at: string
          id: string
          lane: string
          nick: string
          team_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          lane?: string
          nick: string
          team_id: string
        }
        Update: {
          created_at?: string
          id?: string
          lane?: string
          nick?: string
          team_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "team_roster_team_id_fkey"
            columns: ["team_id"]
            isOneToOne: false
            referencedRelation: "teams"
            referencedColumns: ["id"]
          },
        ]
      }
      team_settings: {
        Row: {
          bans_since: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          bans_since: string
          owner_id?: string
        }
        Update: {
          bans_since?: string
          owner_id?: string
        }
        Relationships: []
      }
      teams: {
        Row: {
          bans_since: string
          created_at: string
          id: string
          name: string
          owner_id: string
          tag: string
        }
        ComputedFields: never
        Insert: {
          bans_since?: string
          created_at?: string
          id?: string
          name: string
          owner_id: string
          tag: string
        }
        Update: {
          bans_since?: string
          created_at?: string
          id?: string
          name?: string
          owner_id?: string
          tag?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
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
      approve_team_member: {
        Args: { request_user_id: string }
        Returns: boolean
      }
      can_manage_team: { Args: { target_team_id: string }; Returns: boolean }
      can_read_team: { Args: { target_team_id: string }; Returns: boolean }
      create_team: {
        Args: { local_id?: string; team_name: string; team_tag: string }
        Returns: string
      }
      enter_team_as_member: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      generate_moderator_invite: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      list_team_people: {
        Args: { page_offset?: number }
        Returns: {
          approved: boolean
          nick: string
          requested_at: string
          user_id: string
        }[]
      }
      redeem_moderator_invite: {
        Args: { invite_code: string }
        Returns: boolean
      }
      set_moderator_code: { Args: { new_code: string }; Returns: undefined }
      team_meta_stats: {
        Args: Record<PropertyKey, never>
        Returns: {
          champion_key: string
          champion_name: string
          enemy_games: number
          enemy_losses: number
          games_appeared: number
          games_banned: number
          our_picks: number
          our_wins: number
          total_games: number
        }[]
      }
      team_meta_stats_for_team: {
        Args: { target_team_id: string }
        Returns: {
          champion_key: string
          champion_name: string
          enemy_games: number
          enemy_losses: number
          games_appeared: number
          games_banned: number
          our_picks: number
          our_wins: number
          total_games: number
        }[]
      }
      team_people_page: {
        Args: { page_offset?: number; pending_only?: boolean }
        Returns: {
          approved: boolean
          nick: string
          requested_at: string
          user_id: string
        }[]
      }
      team_player_rankings: {
        Args: Record<PropertyKey, never>
        Returns: {
          assists: number
          deaths: number
          games: number
          kda: number
          kills: number
          nick: string
          wins: number
        }[]
      }
      team_player_rankings_for_team: {
        Args: { target_team_id: string }
        Returns: {
          assists: number
          deaths: number
          games: number
          kda: number
          kills: number
          nick: string
          wins: number
        }[]
      }
      valid_fpp_player_stats: { Args: { stats: Json }; Returns: boolean }
    }
    Enums: {
      app_role: "moderator" | "member"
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
      app_role: ["moderator", "member"],
    },
  },
} as const
