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
      contact_persoane: {
        Row: {
          id: number;
          nume: string;
          telefon: string;
          ordine: number;
          created_at: string;
        };
        Insert: {
          id?: never;
          nume: string;
          telefon: string;
          ordine?: number;
          created_at?: string;
        };
        Update: {
          id?: never;
          nume?: string;
          telefon?: string;
          ordine?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      contact_setari: {
        Row: {
          id: number;
          email_public: string;
          updated_at: string;
          whatsapp_persoana_id: number | null;
          whatsapp_mesaj: string;
        };
        Insert: {
          id?: number;
          email_public?: string;
          updated_at?: string;
          whatsapp_persoana_id?: number | null;
          whatsapp_mesaj?: string;
        };
        Update: {
          id?: number;
          email_public?: string;
          updated_at?: string;
          whatsapp_persoana_id?: number | null;
          whatsapp_mesaj?: string;
        };
        Relationships: [
          {
            foreignKeyName: "contact_setari_whatsapp_persoana_id_fkey";
            columns: ["whatsapp_persoana_id"];
            isOneToOne: false;
            referencedRelation: "contact_persoane";
            referencedColumns: ["id"];
          },
        ];
      };
      home_faq: {
        Row: {
          id: number;
          intrebare: string;
          raspuns: string;
          ordine: number;
          created_at: string;
        };
        Insert: {
          id?: never;
          intrebare: string;
          raspuns: string;
          ordine?: number;
          created_at?: string;
        };
        Update: {
          id?: never;
          intrebare?: string;
          raspuns?: string;
          ordine?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      home_sponsori: {
        Row: {
          id: number;
          nume: string;
          url: string | null;
          logo_url: string | null;
          ordine: number;
          created_at: string;
        };
        Insert: {
          id?: never;
          nume: string;
          url?: string | null;
          logo_url?: string | null;
          ordine?: number;
          created_at?: string;
        };
        Update: {
          id?: never;
          nume?: string;
          url?: string | null;
          logo_url?: string | null;
          ordine?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      contact_messages: {
        Row: {
          id: number;
          created_at: string;
          nume: string;
          email: string;
          mesaj: string;
          email_sent_at: string | null;
          email_error: string | null;
        };
        Insert: {
          id?: never;
          created_at?: string;
          nume: string;
          email: string;
          mesaj: string;
          email_sent_at?: string | null;
          email_error?: string | null;
        };
        Update: {
          id?: never;
          created_at?: string;
          nume?: string;
          email?: string;
          mesaj?: string;
          email_sent_at?: string | null;
          email_error?: string | null;
        };
        Relationships: [];
      };
      admins: {
        Row: {
          created_at: string;
          email: string;
          role: string;
        };
        Insert: {
          created_at?: string;
          email: string;
          role?: string;
        };
        Update: {
          created_at?: string;
          email?: string;
          role?: string;
        };
        Relationships: [];
      };
      discutii_comentarii: {
        Row: {
          continut: string;
          created_at: string;
          creat_de: string;
          id: number;
          tema_id: number;
        };
        Insert: {
          continut: string;
          created_at?: string;
          creat_de: string;
          id?: never;
          tema_id: number;
        };
        Update: {
          continut?: string;
          created_at?: string;
          creat_de?: string;
          id?: never;
          tema_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "discutii_comentarii_tema_id_fkey";
            columns: ["tema_id"];
            isOneToOne: false;
            referencedRelation: "discutii_teme";
            referencedColumns: ["id"];
          },
        ];
      };
      discutii_teme: {
        Row: {
          created_at: string;
          creat_de: string;
          descriere: string;
          id: number;
          titlu: string;
          ultimul_comentariu_la: string;
        };
        Insert: {
          created_at?: string;
          creat_de: string;
          descriere?: string;
          id?: never;
          titlu: string;
          ultimul_comentariu_la?: string;
        };
        Update: {
          created_at?: string;
          creat_de?: string;
          descriere?: string;
          id?: never;
          titlu?: string;
          ultimul_comentariu_la?: string;
        };
        Relationships: [];
      };
      articole_membru: {
        Row: {
          continut: string;
          created_at: string;
          creat_de: string;
          data_articol: string;
          galerie: string[];
          id: number;
          intocmit: string;
          referinte_text: string;
          sters_la: string | null;
          titlu: string;
          updated_at: string;
          videouri_youtube: Json;
        };
        Insert: {
          continut?: string;
          created_at?: string;
          creat_de: string;
          data_articol: string;
          galerie?: string[];
          id?: never;
          intocmit: string;
          referinte_text?: string;
          sters_la?: string | null;
          titlu: string;
          updated_at?: string;
          videouri_youtube?: Json;
        };
        Update: {
          continut?: string;
          created_at?: string;
          creat_de?: string;
          data_articol?: string;
          galerie?: string[];
          id?: never;
          intocmit?: string;
          referinte_text?: string;
          sters_la?: string | null;
          titlu?: string;
          updated_at?: string;
          videouri_youtube?: Json;
        };
        Relationships: [];
      };
      articole_membru_pesteri_club: {
        Row: {
          articol_id: number;
          pestera_club_id: number;
        };
        Insert: {
          articol_id: number;
          pestera_club_id: number;
        };
        Update: {
          articol_id?: number;
          pestera_club_id?: number;
        };
        Relationships: [
          {
            foreignKeyName: "articole_membru_pesteri_club_articol_id_fkey";
            columns: ["articol_id"];
            isOneToOne: false;
            referencedRelation: "articole_membru";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "articole_membru_pesteri_club_pestera_club_id_fkey";
            columns: ["pestera_club_id"];
            isOneToOne: false;
            referencedRelation: "pesteri_club";
            referencedColumns: ["id"];
          },
        ];
      };
      avize_ani: {
        Row: {
          an: number;
          created_at: string;
        };
        Insert: {
          an: number;
          created_at?: string;
        };
        Update: {
          an?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      avize_cavitati: {
        Row: {
          an: number;
          aria_naturala_protejata: string;
          created_at: string;
          denumire_cavitate: string;
          id: number;
          intrari_ramase: number;
          nr_intrari: number;
          nr_inventar: string;
          nr_pers: number;
          ordine: number;
          updated_at: string;
        };
        Insert: {
          an: number;
          aria_naturala_protejata: string;
          created_at?: string;
          denumire_cavitate: string;
          id?: never;
          intrari_ramase: number;
          nr_intrari: number;
          nr_inventar: string;
          nr_pers: number;
          ordine?: number;
          updated_at?: string;
        };
        Update: {
          an?: number;
          aria_naturala_protejata?: string;
          created_at?: string;
          denumire_cavitate?: string;
          id?: never;
          intrari_ramase?: number;
          nr_intrari?: number;
          nr_inventar?: string;
          nr_pers?: number;
          ordine?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "avize_cavitati_an_fkey";
            columns: ["an"];
            isOneToOne: false;
            referencedRelation: "avize_ani";
            referencedColumns: ["an"];
          },
        ];
      };
      avize_cereri: {
        Row: {
          an: number;
          autor: string;
          contacte: Json;
          destinatar: string;
          id: number;
          mesaj: string;
          request_token: string;
          resend_id: string | null;
          trimisa_de_email: string;
          trimisa_la: string;
        };
        Insert: {
          an: number;
          autor: string;
          contacte?: Json;
          destinatar: string;
          id?: never;
          mesaj: string;
          request_token: string;
          resend_id?: string | null;
          trimisa_de_email: string;
          trimisa_la?: string;
        };
        Update: {
          an?: number;
          autor?: string;
          contacte?: Json;
          destinatar?: string;
          id?: never;
          mesaj?: string;
          request_token?: string;
          resend_id?: string | null;
          trimisa_de_email?: string;
          trimisa_la?: string;
        };
        Relationships: [
          {
            foreignKeyName: "avize_cereri_an_fkey";
            columns: ["an"];
            isOneToOne: false;
            referencedRelation: "avize_ani";
            referencedColumns: ["an"];
          },
        ];
      };
      avize_cereri_cavitati: {
        Row: {
          aviz_cavitate_id: number;
          cerere_id: number;
          denumire_cavitate: string;
          intrari_dupa: number;
          intrari_inainte: number;
          nr_inventar: string;
        };
        Insert: {
          aviz_cavitate_id: number;
          cerere_id: number;
          denumire_cavitate: string;
          intrari_dupa: number;
          intrari_inainte: number;
          nr_inventar: string;
        };
        Update: {
          aviz_cavitate_id?: number;
          cerere_id?: number;
          denumire_cavitate?: string;
          intrari_dupa?: number;
          intrari_inainte?: number;
          nr_inventar?: string;
        };
        Relationships: [
          {
            foreignKeyName: "avize_cereri_cavitati_aviz_cavitate_id_fkey";
            columns: ["aviz_cavitate_id"];
            isOneToOne: false;
            referencedRelation: "avize_cavitati";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "avize_cereri_cavitati_cerere_id_fkey";
            columns: ["cerere_id"];
            isOneToOne: false;
            referencedRelation: "avize_cereri";
            referencedColumns: ["id"];
          },
        ];
      };
      membri: {
        Row: {
          id: string;
          user_id: string | null;
          email: string;
          status: string;
          cerut_la: string;
          aprobat_la: string | null;
          aprobat_de: string | null;
          respins_la: string | null;
          notes: string | null;
          nume: string | null;
          prenume: string | null;
          telefon: string | null;
          avatar_url: string | null;
          descriere: string | null;
        };
        Insert: {
          id?: string;
          user_id?: string | null;
          email: string;
          status?: string;
          cerut_la?: string;
          aprobat_la?: string | null;
          aprobat_de?: string | null;
          respins_la?: string | null;
          notes?: string | null;
          nume?: string | null;
          prenume?: string | null;
          telefon?: string | null;
          avatar_url?: string | null;
          descriere?: string | null;
        };
        Update: {
          id?: string;
          user_id?: string | null;
          email?: string;
          status?: string;
          cerut_la?: string;
          aprobat_la?: string | null;
          aprobat_de?: string | null;
          respins_la?: string | null;
          notes?: string | null;
          nume?: string | null;
          prenume?: string | null;
          telefon?: string | null;
          avatar_url?: string | null;
          descriere?: string | null;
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
      pagini_hero: {
        Row: {
          slug: string;
          publica: boolean;
          eticheta: string;
          titlu: string;
          titlu_linie2: string | null;
          titlu_sufix: string;
          descriere: string;
          cta_text: string;
          cta_href: string;
          cta2_text: string | null;
          cta2_href: string | null;
          footer_stanga: string;
          imagine_url: string | null;
          imagine_alt: string;
          card_eticheta: string | null;
          card_text: string | null;
          meta_title: string | null;
          meta_description: string | null;
          updated_at: string;
        };
        Insert: {
          slug: string;
          publica?: boolean;
          eticheta: string;
          titlu: string;
          titlu_linie2?: string | null;
          titlu_sufix?: string;
          descriere?: string;
          cta_text?: string;
          cta_href?: string;
          cta2_text?: string | null;
          cta2_href?: string | null;
          footer_stanga?: string;
          imagine_url?: string | null;
          imagine_alt?: string;
          card_eticheta?: string | null;
          card_text?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
          updated_at?: string;
        };
        Update: {
          slug?: string;
          publica?: boolean;
          eticheta?: string;
          titlu?: string;
          titlu_linie2?: string | null;
          titlu_sufix?: string;
          descriere?: string;
          cta_text?: string;
          cta_href?: string;
          cta2_text?: string | null;
          cta2_href?: string | null;
          footer_stanga?: string;
          imagine_url?: string | null;
          imagine_alt?: string;
          card_eticheta?: string | null;
          card_text?: string | null;
          meta_title?: string | null;
          meta_description?: string | null;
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
          videouri_youtube: Json;
          publicat: boolean;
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
          videouri_youtube?: Json;
          publicat?: boolean;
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
          videouri_youtube?: Json;
          publicat?: boolean;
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
          videouri_youtube: Json;
          dezvoltare_m: number | null;
          denivelare_total_m: number | null;
          denivelare_pozitiva_m: number | null;
          denivelare_negativa_m: number | null;
          extensie_m: number | null;
          altitudine_absoluta_m: number | null;
          altitudine_relativa_m: number | null;
          ordine: number;
          publicat: boolean;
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
          videouri_youtube?: Json;
          dezvoltare_m?: number | null;
          denivelare_total_m?: number | null;
          denivelare_pozitiva_m?: number | null;
          denivelare_negativa_m?: number | null;
          extensie_m?: number | null;
          altitudine_absoluta_m?: number | null;
          altitudine_relativa_m?: number | null;
          ordine?: number;
          publicat?: boolean;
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
          videouri_youtube?: Json;
          dezvoltare_m?: number | null;
          denivelare_total_m?: number | null;
          denivelare_pozitiva_m?: number | null;
          denivelare_negativa_m?: number | null;
          extensie_m?: number | null;
          altitudine_absoluta_m?: number | null;
          altitudine_relativa_m?: number | null;
          ordine?: number;
          publicat?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      pesteri_club: {
        Row: {
          id: number;
          nume: string;
          slug: string;
          fisa_echipare: string[] | null;
          harta: string[] | null;
          latitudine: number | null;
          longitudine: number | null;
          google_maps_url: string | null;
          sters_la: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: never;
          nume: string;
          slug: string;
          fisa_echipare?: string[] | null;
          harta?: string[] | null;
          latitudine?: number | null;
          longitudine?: number | null;
          google_maps_url?: string | null;
          sters_la?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: never;
          nume?: string;
          slug?: string;
          fisa_echipare?: string[] | null;
          harta?: string[] | null;
          latitudine?: number | null;
          longitudine?: number | null;
          google_maps_url?: string | null;
          sters_la?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      evenimente: {
        Row: {
          id: number;
          titlu: string;
          slug: string;
          data_inceput: string;
          ora_inceput: string;
          data_sfarsit: string | null;
          ora_sfarsit: string | null;
          locatie: string | null;
          rezumat: string | null;
          descriere: string;
          imagine_coperta: string | null;
          publicat: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: never;
          titlu: string;
          slug: string;
          data_inceput: string;
          ora_inceput?: string;
          data_sfarsit?: string | null;
          ora_sfarsit?: string | null;
          locatie?: string | null;
          rezumat?: string | null;
          descriere?: string;
          imagine_coperta?: string | null;
          publicat?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: never;
          titlu?: string;
          slug?: string;
          data_inceput?: string;
          ora_inceput?: string;
          data_sfarsit?: string | null;
          ora_sfarsit?: string | null;
          locatie?: string | null;
          rezumat?: string | null;
          descriere?: string;
          imagine_coperta?: string | null;
          publicat?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rapoarte_tura_pesteri_club: {
        Row: {
          raport_id: number;
          pestera_club_id: number;
          created_at: string;
        };
        Insert: {
          raport_id: number;
          pestera_club_id: number;
          created_at?: string;
        };
        Update: {
          raport_id?: number;
          pestera_club_id?: number;
          created_at?: string;
        };
        Relationships: [];
      };
      rapoarte_tura_completari: {
        Row: {
          id: number;
          raport_id: number;
          user_id: string;
          autor: string;
          completare: string;
          galerie: string[];
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: never;
          raport_id: number;
          user_id: string;
          autor: string;
          completare?: string;
          galerie?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: never;
          raport_id?: number;
          user_id?: string;
          autor?: string;
          completare?: string;
          galerie?: string[];
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      rapoarte_tura: {
        Row: {
          id: number;
          nr: number;
          nume: string;
          slug: string;
          intocmit: string;
          data_inceput: string;
          data_sfarsit: string | null;
          locul: string;
          participanti: string;
          scopul: string;
          loc_cazare: string | null;
          activitati_derulate: string;
          activitati_viitoare: string | null;
          echipament_utilizat: string | null;
          echipament_viitor: string | null;
          echipament_lasat_in_pestera: string | null;
          fisa_echipare: string | null;
          imagine_coperta: string | null;
          completare: string | null;
          completare_galerie: string[];
          completat_de: string | null;
          completat_la: string | null;
          galerie: string[];
          galerie_sedinta: string[];
          videouri_youtube: Json;
          drive_url: string | null;
          sters_la: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: never;
          nr: number;
          nume?: string;
          slug: string;
          intocmit?: string;
          data_inceput: string;
          data_sfarsit?: string | null;
          locul?: string;
          participanti?: string;
          scopul?: string;
          loc_cazare?: string | null;
          activitati_derulate?: string;
          activitati_viitoare?: string | null;
          echipament_utilizat?: string | null;
          echipament_viitor?: string | null;
          echipament_lasat_in_pestera?: string | null;
          fisa_echipare?: string | null;
          imagine_coperta?: string | null;
          completare?: string | null;
          completare_galerie?: string[];
          completat_de?: string | null;
          completat_la?: string | null;
          galerie?: string[];
          galerie_sedinta?: string[];
          videouri_youtube?: Json;
          drive_url?: string | null;
          sters_la?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: never;
          nr?: number;
          nume?: string;
          slug?: string;
          intocmit?: string;
          data_inceput?: string;
          data_sfarsit?: string | null;
          locul?: string;
          participanti?: string;
          scopul?: string;
          loc_cazare?: string | null;
          activitati_derulate?: string;
          activitati_viitoare?: string | null;
          echipament_utilizat?: string | null;
          echipament_viitor?: string | null;
          echipament_lasat_in_pestera?: string | null;
          fisa_echipare?: string | null;
          imagine_coperta?: string | null;
          completare?: string | null;
          completare_galerie?: string[];
          completat_de?: string | null;
          completat_la?: string | null;
          galerie?: string[];
          galerie_sedinta?: string[];
          videouri_youtube?: Json;
          drive_url?: string | null;
          sters_la?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      versiuni_continut: {
        Row: {
          id: number;
          entitate: string;
          entitate_id: number;
          snapshot: Json;
          creat_la: string;
          creat_de: string | null;
          creat_de_email: string | null;
        };
        Insert: {
          id?: never;
          entitate: string;
          entitate_id: number;
          snapshot: Json;
          creat_la?: string;
          creat_de?: string | null;
          creat_de_email?: string | null;
        };
        Update: {
          id?: never;
          entitate?: string;
          entitate_id?: number;
          snapshot?: Json;
          creat_la?: string;
          creat_de?: string | null;
          creat_de_email?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      aviz_cerere_inregistreaza: {
        Args: {
          p_autor: string;
          p_aviz_ids: number[];
          p_contacte: Json;
          p_destinatar: string;
          p_mesaj: string;
          p_request_token: string;
          p_resend_id?: string | null;
          p_trimisa_de_email: string;
        };
        Returns: number;
      };
      contact_mark_email_delivery: {
        Args: { p_id: number; p_sent: boolean; p_error?: string | null };
        Returns: undefined;
      };
      contact_rate_ok: { Args: { p_email: string }; Returns: boolean };
      arhiveaza_noutate_curenta: {
        Args: { p_id: number };
        Returns: undefined;
      };
      is_admin: { Args: never; Returns: boolean };
      is_administrator: { Args: never; Returns: boolean };
      membri_lista_pentru_rapoarte: {
        Args: never;
        Returns: {
          id: string;
          email: string;
          status: string;
          cerut_la: string;
          aprobat_la: string | null;
          nume: string | null;
          prenume: string | null;
          telefon: string | null;
        }[];
      };
      admins_roluri_pentru_lista_membri: {
        Args: never;
        Returns: { email: string; role: string }[];
      };
      membru_set_rol: {
        Args: { p_email: string; p_rol: string };
        Returns: undefined;
      };
      raport_tura_salveaza_completare: {
        Args: { p_raport_id: number; p_completare: string; p_galerie?: string[] };
        Returns: undefined;
      };
      raport_tura_sterge_completare: {
        Args: { p_raport_id: number };
        Returns: undefined;
      };
      membri_director_club: {
        Args: never;
        Returns: {
          id: string;
          user_id: string | null;
          prenume: string | null;
          nume: string | null;
          email: string;
          telefon: string | null;
          activ: boolean;
          avatar_url: string | null;
          descriere: string | null;
        }[];
      };
      membri_update_profil: {
        Args: { p_prenume: string; p_nume: string; p_telefon: string };
        Returns: undefined;
      };
      membri_salveaza_profil: {
        Args: { p_prenume: string; p_nume: string; p_telefon: string };
        Returns: undefined;
      };
      membri_profil_curent: {
        Args: never;
        Returns: {
          id: string;
          user_id: string | null;
          email: string;
          status: string;
          cerut_la: string;
          aprobat_la: string | null;
          nume: string | null;
          prenume: string | null;
          telefon: string | null;
          avatar_url: string | null;
          descriere: string | null;
        }[];
      };
      membri_salveaza_descriere: {
        Args: { p_descriere: string | null };
        Returns: undefined;
      };
      membri_salveaza_avatar: {
        Args: { p_avatar_url: string | null };
        Returns: undefined;
      };
      restaureaza_versiune_continut: {
        Args: { p_versiune_id: number };
        Returns: Json;
      };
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
