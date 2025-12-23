# Supabase Setup

## Storage Buckets

Create the following storage bucket in your Supabase dashboard:

1. **project-photos** (private bucket)
   - Go to Storage > Create Bucket
   - Name: `project-photos`
   - Public: No (private)
   - File size limit: 10MB
   - Allowed MIME types: image/jpeg, image/png, image/webp

## Storage Policies

After creating the bucket, add these RLS policies in the Supabase SQL editor:

```sql
-- Allow authenticated users to upload photos for assigned projects
CREATE POLICY "Staff can upload photos for assigned projects"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'project-photos'
  AND (storage.foldername(name))[1] IN (
    SELECT id::text FROM projects
    WHERE EXISTS (
      SELECT 1 FROM project_assignments
      WHERE project_assignments.project_id = projects.id
      AND project_assignments.user_id = auth.uid()
    )
  )
);

-- Allow authenticated users to view photos for assigned projects
CREATE POLICY "Staff can view photos for assigned projects"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'project-photos'
  AND (
    (storage.foldername(name))[1] IN (
      SELECT id::text FROM projects
      WHERE EXISTS (
        SELECT 1 FROM project_assignments
        WHERE project_assignments.project_id = projects.id
        AND project_assignments.user_id = auth.uid()
      )
    )
    OR is_admin(auth.uid())
  )
);
```

## Applying Migrations

### Using Supabase CLI (Local)

```bash
supabase db reset
```

### Using Supabase Dashboard

1. Go to SQL Editor in your Supabase dashboard
2. Copy and paste the contents of `001_initial_schema.sql`
3. Run it
4. Copy and paste the contents of `002_rls_policies.sql`
5. Run it

