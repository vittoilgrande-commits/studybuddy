export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type MaterialStatus = "pending" | "processing" | "ready" | "error";
export type MaterialType = "pdf" | "text" | "image" | "youtube";
export type SessionType = "chat" | "quiz" | "exam" | "live" | "focus";
export type MessageRole = "user" | "assistant";
export type SubscriptionPlanId = "trial" | "monthly" | "quarterly" | "annual";
export type SubscriptionStatus = "trialing" | "active" | "past_due" | "canceled" | "expired";
export type AiUsageOperation =
  | "material_embedding"
  | "material_ocr"
  | "rag_retrieval"
  | "chat_message"
  | "quiz_generation"
  | "flashcard_generation"
  | "oral_exam_turn"
  | "voice_stt"
  | "voice_tts"
  | "realtime_session";

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
        };
        Update: {
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          user_id: string;
          avatar_name: string | null;
          avatar_personality: string | null;
          avatar_voice: string | null;
          avatar_style: string;
          avatar_outfit: string;
          avatar_accessory: string;
          avatar_room: string;
          avatar_palette: string;
          onboarding_completed: boolean;
          study_goal: string | null;
          difficulty_level: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          avatar_name?: string | null;
          avatar_personality?: string | null;
          avatar_voice?: string | null;
          avatar_style?: string;
          avatar_outfit?: string;
          avatar_accessory?: string;
          avatar_room?: string;
          avatar_palette?: string;
          onboarding_completed?: boolean;
          study_goal?: string | null;
          difficulty_level?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          avatar_name?: string | null;
          avatar_personality?: string | null;
          avatar_voice?: string | null;
          avatar_style?: string;
          avatar_outfit?: string;
          avatar_accessory?: string;
          avatar_room?: string;
          avatar_palette?: string;
          onboarding_completed?: boolean;
          study_goal?: string | null;
          difficulty_level?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      materials: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          type: MaterialType;
          storage_path: string | null;
          status: MaterialStatus;
          error_message: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          title: string;
          type: MaterialType;
          storage_path?: string | null;
          status?: MaterialStatus;
          error_message?: string | null;
          created_at?: string;
        };
        Update: {
          title?: string;
          storage_path?: string | null;
          status?: MaterialStatus;
          error_message?: string | null;
        };
        Relationships: [];
      };
      chunks: {
        Row: {
          id: string;
          material_id: string;
          content: string;
          embedding: string;
          chunk_index: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          material_id: string;
          content: string;
          embedding: number[] | string;
          chunk_index: number;
          created_at?: string;
        };
        Update: {
          content?: string;
          embedding?: number[] | string;
          chunk_index?: number;
        };
        Relationships: [];
      };
      sessions: {
        Row: {
          id: string;
          user_id: string;
          material_id: string | null;
          type: SessionType;
          started_at: string;
          ended_at: string | null;
          score: number | null;
        };
        Insert: {
          id?: string;
          user_id: string;
          material_id?: string | null;
          type: SessionType;
          started_at?: string;
          ended_at?: string | null;
          score?: number | null;
        };
        Update: {
          ended_at?: string | null;
          score?: number | null;
        };
        Relationships: [];
      };
      messages: {
        Row: {
          id: string;
          session_id: string;
          role: MessageRole;
          content: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          session_id: string;
          role: MessageRole;
          content: string;
          created_at?: string;
        };
        Update: {
          content?: string;
        };
        Relationships: [];
      };
      voice_usage: {
        Row: {
          id: string;
          user_id: string;
          usage_date: string;
          stt_seconds: number;
          tts_characters: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          usage_date?: string;
          stt_seconds?: number;
          tts_characters?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          stt_seconds?: number;
          tts_characters?: number;
          updated_at?: string;
        };
        Relationships: [];
      };
      subscriptions: {
        Row: {
          id: string;
          user_id: string;
          plan_id: SubscriptionPlanId;
          status: SubscriptionStatus;
          current_period_start: string;
          current_period_end: string;
          provider: string;
          provider_customer_id: string | null;
          provider_subscription_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          plan_id: SubscriptionPlanId;
          status?: SubscriptionStatus;
          current_period_start: string;
          current_period_end: string;
          provider?: string;
          provider_customer_id?: string | null;
          provider_subscription_id?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          plan_id?: SubscriptionPlanId;
          status?: SubscriptionStatus;
          current_period_start?: string;
          current_period_end?: string;
          provider?: string;
          provider_customer_id?: string | null;
          provider_subscription_id?: string | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      ai_usage_events: {
        Row: {
          id: string;
          user_id: string;
          subscription_id: string | null;
          operation: AiUsageOperation;
          estimated_cost_cents: number;
          units: number;
          metadata: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          subscription_id?: string | null;
          operation: AiUsageOperation;
          estimated_cost_cents?: number;
          units?: number;
          metadata?: Json;
          created_at?: string;
        };
        Update: {
          subscription_id?: string | null;
          operation?: AiUsageOperation;
          estimated_cost_cents?: number;
          units?: number;
          metadata?: Json;
        };
        Relationships: [];
      };
      quiz_attempts: {
        Row: {
          id: string;
          user_id: string;
          material_id: string;
          mode: "practice" | "exam";
          questions: Json;
          answers: Json;
          score: number;
          total_questions: number;
          weak_topics: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          material_id: string;
          mode: "practice" | "exam";
          questions: Json;
          answers?: Json;
          score?: number;
          total_questions?: number;
          weak_topics?: string[];
          created_at?: string;
        };
        Update: {
          answers?: Json;
          score?: number;
          total_questions?: number;
          weak_topics?: string[];
        };
        Relationships: [];
      };
      flashcards: {
        Row: {
          id: string;
          user_id: string;
          material_id: string;
          front: string;
          back: string;
          topic: string | null;
          mastery: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          material_id: string;
          front: string;
          back: string;
          topic?: string | null;
          mastery?: number;
          created_at?: string;
        };
        Update: {
          front?: string;
          back?: string;
          topic?: string | null;
          mastery?: number;
        };
        Relationships: [];
      };
      notes: {
        Row: {
          id: string;
          user_id: string;
          material_id: string;
          content: string;
          page_number: number | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          material_id: string;
          content: string;
          page_number?: number | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          content?: string;
          page_number?: number | null;
          updated_at?: string;
        };
        Relationships: [];
      };
      highlights: {
        Row: {
          id: string;
          user_id: string;
          material_id: string;
          excerpt: string;
          note: string | null;
          page_number: number | null;
          color: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          material_id: string;
          excerpt: string;
          note?: string | null;
          page_number?: number | null;
          color?: string;
          created_at?: string;
        };
        Update: {
          excerpt?: string;
          note?: string | null;
          page_number?: number | null;
          color?: string;
        };
        Relationships: [];
      };
      oral_exam_attempts: {
        Row: {
          id: string;
          user_id: string;
          material_id: string;
          turns: Json;
          score: number;
          passed: boolean;
          weak_topics: string[];
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          material_id: string;
          turns?: Json;
          score?: number;
          passed?: boolean;
          weak_topics?: string[];
          created_at?: string;
        };
        Update: {
          turns?: Json;
          score?: number;
          passed?: boolean;
          weak_topics?: string[];
        };
        Relationships: [];
      };
      progression_state: {
        Row: {
          id: string;
          user_id: string;
          level: number;
          xp: number;
          mastery_score: number;
          unlocked_games: string[];
          weak_topics: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          level?: number;
          xp?: number;
          mastery_score?: number;
          unlocked_games?: string[];
          weak_topics?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          level?: number;
          xp?: number;
          mastery_score?: number;
          unlocked_games?: string[];
          weak_topics?: string[];
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: {
      match_chunks: {
        Args: {
          query_embedding: number[] | string;
          match_material_id: string;
          match_count?: number;
        };
        Returns: {
          id: string;
          material_id: string;
          content: string;
          chunk_index: number;
          similarity: number;
        }[];
      };
    };
    Enums: {
      material_type: MaterialType;
      material_status: MaterialStatus;
      study_session_type: SessionType;
      message_role: MessageRole;
    };
    CompositeTypes: Record<string, never>;
  };
}
