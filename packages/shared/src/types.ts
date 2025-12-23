export type UserRole = 'ADMIN' | 'STAFF';

export type ProjectType = 'signage' | 'facade' | 'letters' | 'other';

export type ProjectStatus =
  | 'new'
  | 'quoted'
  | 'approved'
  | 'in_production'
  | 'ready_for_install'
  | 'installing'
  | 'completed';

export type PhotoCategory = 'site_photo' | 'measurement' | 'installation' | 'issue';

export type IssueSeverity = 'low' | 'medium' | 'high';

export type IssueCategory = 'materials' | 'access' | 'measurements' | 'client' | 'other';

export type IssueStatus = 'open' | 'resolved';

export type InventoryCategory =
  | 'acm_panel'
  | 'aluminum_profile'
  | 'led'
  | 'adhesive'
  | 'hardware'
  | 'other';

export type InventoryUnit = 'pcs' | 'm' | 'm2' | 'kg';

export type MovementType = 'in' | 'out' | 'adjust';

export type CheckLogType = 'check_in' | 'check_out';

export interface Profile {
  id: string;
  user_id: string;
  full_name: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Project {
  id: string;
  client_name: string;
  project_name: string;
  address: string;
  city: string;
  type: ProjectType;
  status: ProjectStatus;
  expected_start_date: string | null;
  expected_end_date: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  updated_at: string;
}

export interface ProjectAssignment {
  id: string;
  project_id: string;
  user_id: string;
  created_at: string;
}

export interface CheckLog {
  id: string;
  project_id: string;
  user_id: string;
  type: CheckLogType;
  lat: number | null;
  lon: number | null;
  location_missing: boolean;
  note: string | null;
  created_at: string;
}

export interface ProjectPhoto {
  id: string;
  project_id: string;
  user_id: string;
  category: PhotoCategory;
  storage_path: string;
  url: string;
  created_at: string;
}

export interface Measurement {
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
}

export interface Issue {
  id: string;
  project_id: string;
  created_by: string;
  title: string;
  description: string;
  severity: IssueSeverity;
  category: IssueCategory;
  status: IssueStatus;
  resolved_by: string | null;
  resolved_at: string | null;
  created_at: string;
}

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: InventoryCategory;
  unit: InventoryUnit;
  min_stock: number;
  current_stock: number;
  created_at: string;
  updated_at: string;
}

export interface InventoryMovement {
  id: string;
  item_id: string;
  project_id: string | null;
  type: MovementType;
  quantity: number;
  note: string | null;
  created_by: string;
  created_at: string;
}

