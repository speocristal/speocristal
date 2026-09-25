// Generat din schema Supabase (Supabase MCP → generate_typescript_types).
// Regenerează după fiecare migrare de schemă.

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      admins: {
        Row: {
          created_at: string;
          email: string;
        };
        Insert: {
          created_at?: string;
          email: string;
        };
        Update: {
          created_at?: string;
          email?: string;
        };
        Relationships: [];
      };
      istorie_club: {
        Row: {
          an: number;
          an_sfarsit: number | null;
          created_at: string;
          descriere: string;
          galerie: string[];
          id: number;
          updated_at: string;
        };
        Insert: {
          an: number;
          an_sfarsit?: number | null;
          created_at?: string;
          descriere: string;
          galerie?: string[];
          id?: never;
          updated_at?: string;
        };
        Update: {
          an?: number;
          an_sfarsit?: number | null;
          created_at?: string;
          descriere?: string;
          galerie?: string[];
          id?: never;
          updated_at?: string;
        };
        Relationships: [];
      };
      noutati_pesteri: {
        Row: {
          created_at: string;
          noutate_id: number;
          pestera_id: number;
        };
        Insert: {
          created_at?: string;
          noutate_id: number;
          pestera_id: number;
        };
        Update: {
          created_at?: string;
          noutate_id?: number;
          pestera_id?: number;
        };
        Relationships: [];
      };
      noutati: {
        Row: {
          id: number;
          titlu: string;
          slug: string;
          subtitlu: string | null;
          etichete: string[];
          data_afisata: string | null;
          rezumat: string | null;
          continut: string;
          imagine_coperta: string | null;
          galerie: string[];
          videouri_youtube: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: never;
          titlu: string;
          slug: string;
          subtitlu?: string | null;
          etichete?: string[];
          data_afisata?: string | null;
          rezumat?: string | null;
          continut?: string;
          imagine_coperta?: string | null;
          galerie?: string[];
          videouri_youtube?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: never;
          titlu?: string;
          slug?: string;
          subtitlu?: string | null;
          etichete?: string[];
          data_afisata?: string | null;
          rezumat?: string | null;
          continut?: string;
          imagine_coperta?: string | null;
          galerie?: string[];
          videouri_youtube?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      pesteri: {
        Row: {
          id: number;
          titlu: string;
          slug: string;
          rezumat: string | null;
          locatie: string | null;
          descriere: string;
          imagine_coperta: string | null;
          galerie: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: never;
          titlu: string;
          slug: string;
          rezumat?: string | null;
          locatie?: string | null;
          descriere?: string;
          imagine_coperta?: string | null;
          galerie?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: never;
          titlu?: string;
          slug?: string;
          rezumat?: string | null;
          locatie?: string | null;
          descriere?: string;
          imagine_coperta?: string | null;
          galerie?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_admin: { Args: never; Returns: boolean };
      slugify_titlu: { Args: { input: string }; Returns: string };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];
export type TablesInsert<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Update"];
