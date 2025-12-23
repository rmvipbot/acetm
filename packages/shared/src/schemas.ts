import { z } from 'zod';

export const createProjectSchema = z.object({
  client_name: z.string().min(1),
  project_name: z.string().min(1),
  address: z.string().min(1),
  city: z.string().min(1),
  type: z.enum(['signage', 'facade', 'letters', 'other']),
  status: z.enum([
    'new',
    'quoted',
    'approved',
    'in_production',
    'ready_for_install',
    'installing',
    'completed',
  ]),
  expected_start_date: z.string().nullable().optional(),
  expected_end_date: z.string().nullable().optional(),
  notes: z.string().nullable().optional(),
});

export const updateProjectSchema = createProjectSchema.partial();

export const assignStaffSchema = z.object({
  project_id: z.string().uuid(),
  user_ids: z.array(z.string().uuid()),
});

export const checkInSchema = z.object({
  project_id: z.string().uuid(),
  lat: z.number().nullable().optional(),
  lon: z.number().nullable().optional(),
  location_missing: z.boolean().optional(),
  note: z.string().nullable().optional(),
});

export const checkOutSchema = checkInSchema;

export const uploadPhotoSchema = z.object({
  project_id: z.string().uuid(),
  category: z.enum(['site_photo', 'measurement', 'installation', 'issue']),
});

export const createIssueSchema = z.object({
  project_id: z.string().uuid(),
  title: z.string().min(1),
  description: z.string().min(1),
  severity: z.enum(['low', 'medium', 'high']),
  category: z.enum(['materials', 'access', 'measurements', 'client', 'other']),
});

export const createMeasurementSchema = z.object({
  project_id: z.string().uuid(),
  label: z.string().min(1),
  value: z.number().positive(),
  unit: z.enum(['mm', 'cm', 'm']),
  notes: z.string().nullable().optional(),
});

export const createInventoryItemSchema = z.object({
  sku: z.string().min(1),
  name: z.string().min(1),
  category: z.enum(['acm_panel', 'aluminum_profile', 'led', 'adhesive', 'hardware', 'other']),
  unit: z.enum(['pcs', 'm', 'm2', 'kg']),
  min_stock: z.number().min(0),
  current_stock: z.number().min(0),
});

export const createInventoryMovementSchema = z.object({
  item_id: z.string().uuid(),
  project_id: z.string().uuid().nullable().optional(),
  type: z.enum(['in', 'out', 'adjust']),
  quantity: z.number().positive(),
  note: z.string().nullable().optional(),
});

export const resolveIssueSchema = z.object({
  issue_id: z.string().uuid(),
});

