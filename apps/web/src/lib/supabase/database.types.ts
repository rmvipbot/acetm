// This is a placeholder - in production, generate this from Supabase CLI
// Run: npx supabase gen types typescript --project-id YOUR_PROJECT_ID > src/lib/supabase/database.types.ts

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          user_id: string;
          full_name: string;
          role: 'ADMIN' | 'STAFF';
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          full_name: string;
          role: 'ADMIN' | 'STAFF';
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          full_name?: string;
          role?: 'ADMIN' | 'STAFF';
          created_at?: string;
          updated_at?: string;
        };
      };
      projects: {
        Row: {
          id: string;
          client_name: string;
          project_name: string;
          address: string;
          city: string;
          type: 'signage' | 'facade' | 'letters' | 'other';
          status: 'new' | 'quoted' | 'approved' | 'in_production' | 'ready_for_install' | 'installing' | 'completed';
          expected_start_date: string | null;
          expected_end_date: string | null;
          notes: string | null;
          created_by: string;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_name: string;
          project_name: string;
          address: string;
          city: string;
          type: 'signage' | 'facade' | 'letters' | 'other';
          status?: 'new' | 'quoted' | 'approved' | 'in_production' | 'ready_for_install' | 'installing' | 'completed';
          expected_start_date?: string | null;
          expected_end_date?: string | null;
          notes?: string | null;
          created_by: string;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          client_name?: string;
          project_name?: string;
          address?: string;
          city?: string;
          type?: 'signage' | 'facade' | 'letters' | 'other';
          status?: 'new' | 'quoted' | 'approved' | 'in_production' | 'ready_for_install' | 'installing' | 'completed';
          expected_start_date?: string | null;
          expected_end_date?: string | null;
          notes?: string | null;
          created_by?: string;
          created_at?: string;
          updated_at?: string;
        };
      };
      project_assignments: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          created_at?: string;
        };
      };
      check_logs: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          type: 'check_in' | 'check_out';
          lat: number | null;
          lon: number | null;
          location_missing: boolean;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          type: 'check_in' | 'check_out';
          lat?: number | null;
          lon?: number | null;
          location_missing?: boolean;
          note?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          type?: 'check_in' | 'check_out';
          lat?: number | null;
          lon?: number | null;
          location_missing?: boolean;
          note?: string | null;
          created_at?: string;
        };
      };
      project_photos: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          category: 'site_photo' | 'measurement' | 'installation' | 'issue';
          storage_path: string;
          url: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          category: 'site_photo' | 'measurement' | 'installation' | 'issue';
          storage_path: string;
          url: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          category?: 'site_photo' | 'measurement' | 'installation' | 'issue';
          storage_path?: string;
          url?: string;
          created_at?: string;
        };
      };
      measurements: {
        Row: {
          id: string;
          project_id: string;
          user_id: string;
          label: string;
          value: number;
          unit: 'mm' | 'cm' | 'm';
          notes: string | null;
          approved_by: string | null;
          approved_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          user_id: string;
          label: string;
          value: number;
          unit: 'mm' | 'cm' | 'm';
          notes?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          user_id?: string;
          label?: string;
          value?: number;
          unit?: 'mm' | 'cm' | 'm';
          notes?: string | null;
          approved_by?: string | null;
          approved_at?: string | null;
          created_at?: string;
        };
      };
      issues: {
        Row: {
          id: string;
          project_id: string;
          created_by: string;
          title: string;
          description: string;
          severity: 'low' | 'medium' | 'high';
          category: 'materials' | 'access' | 'measurements' | 'client' | 'other';
          status: 'open' | 'resolved';
          resolved_by: string | null;
          resolved_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          project_id: string;
          created_by: string;
          title: string;
          description: string;
          severity: 'low' | 'medium' | 'high';
          category: 'materials' | 'access' | 'measurements' | 'client' | 'other';
          status?: 'open' | 'resolved';
          resolved_by?: string | null;
          resolved_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          project_id?: string;
          created_by?: string;
          title?: string;
          description?: string;
          severity?: 'low' | 'medium' | 'high';
          category?: 'materials' | 'access' | 'measurements' | 'client' | 'other';
          status?: 'open' | 'resolved';
          resolved_by?: string | null;
          resolved_at?: string | null;
          created_at?: string;
        };
      };
      inventory_items: {
        Row: {
          id: string;
          sku: string;
          name: string;
          category: 'acm_panel' | 'aluminum_profile' | 'led' | 'adhesive' | 'hardware' | 'other';
          unit: 'pcs' | 'm' | 'm2' | 'kg';
          min_stock: number;
          current_stock: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          sku: string;
          name: string;
          category: 'acm_panel' | 'aluminum_profile' | 'led' | 'adhesive' | 'hardware' | 'other';
          unit: 'pcs' | 'm' | 'm2' | 'kg';
          min_stock?: number;
          current_stock?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          sku?: string;
          name?: string;
          category?: 'acm_panel' | 'aluminum_profile' | 'led' | 'adhesive' | 'hardware' | 'other';
          unit?: 'pcs' | 'm' | 'm2' | 'kg';
          min_stock?: number;
          current_stock?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      inventory_movements: {
        Row: {
          id: string;
          item_id: string;
          project_id: string | null;
          type: 'in' | 'out' | 'adjust';
          quantity: number;
          note: string | null;
          created_by: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          item_id: string;
          project_id?: string | null;
          type: 'in' | 'out' | 'adjust';
          quantity: number;
          note?: string | null;
          created_by: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          item_id?: string;
          project_id?: string | null;
          type?: 'in' | 'out' | 'adjust';
          quantity?: number;
          note?: string | null;
          created_by?: string;
          created_at?: string;
        };
      };
    };
  };
}

