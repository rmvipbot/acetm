-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE check_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE project_photos ENABLE ROW LEVEL SECURITY;
ALTER TABLE measurements ENABLE ROW LEVEL SECURITY;
ALTER TABLE issues ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;

-- Helper function to check if user is admin
CREATE OR REPLACE FUNCTION is_admin(user_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM profiles
    WHERE profiles.user_id = is_admin.user_id
    AND profiles.role = 'ADMIN'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is assigned to project
CREATE OR REPLACE FUNCTION is_assigned_to_project(user_id UUID, project_id UUID)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM project_assignments
    WHERE project_assignments.user_id = is_assigned_to_project.user_id
    AND project_assignments.project_id = is_assigned_to_project.project_id
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Profiles RLS
CREATE POLICY "Users can read own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can read all profiles"
  ON profiles FOR SELECT
  USING (is_admin(auth.uid()));

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = user_id);

-- Projects RLS
CREATE POLICY "Admins can do all operations on projects"
  ON projects FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Staff can view assigned projects"
  ON projects FOR SELECT
  USING (
    is_assigned_to_project(auth.uid(), id)
    OR created_by = auth.uid()
  );

-- Project assignments RLS
CREATE POLICY "Admins can do all operations on assignments"
  ON project_assignments FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Staff can view own assignments"
  ON project_assignments FOR SELECT
  USING (user_id = auth.uid());

-- Check logs RLS
CREATE POLICY "Staff can create check logs for assigned projects"
  ON check_logs FOR INSERT
  WITH CHECK (
    is_assigned_to_project(auth.uid(), project_id)
    AND user_id = auth.uid()
  );

CREATE POLICY "Staff can view check logs for assigned projects"
  ON check_logs FOR SELECT
  USING (
    is_assigned_to_project(auth.uid(), project_id)
    OR is_admin(auth.uid())
  );

-- Project photos RLS
CREATE POLICY "Staff can create photos for assigned projects"
  ON project_photos FOR INSERT
  WITH CHECK (
    is_assigned_to_project(auth.uid(), project_id)
    AND user_id = auth.uid()
  );

CREATE POLICY "Staff can view photos for assigned projects"
  ON project_photos FOR SELECT
  USING (
    is_assigned_to_project(auth.uid(), project_id)
    OR is_admin(auth.uid())
  );

-- Measurements RLS
CREATE POLICY "Staff can create measurements for assigned projects"
  ON measurements FOR INSERT
  WITH CHECK (
    is_assigned_to_project(auth.uid(), project_id)
    AND user_id = auth.uid()
  );

CREATE POLICY "Staff can view measurements for assigned projects"
  ON measurements FOR SELECT
  USING (
    is_assigned_to_project(auth.uid(), project_id)
    OR is_admin(auth.uid())
  );

CREATE POLICY "Admins can update measurements"
  ON measurements FOR UPDATE
  USING (is_admin(auth.uid()));

-- Issues RLS
CREATE POLICY "Staff can create issues for assigned projects"
  ON issues FOR INSERT
  WITH CHECK (
    is_assigned_to_project(auth.uid(), project_id)
    AND created_by = auth.uid()
  );

CREATE POLICY "Staff can view issues for assigned projects"
  ON issues FOR SELECT
  USING (
    is_assigned_to_project(auth.uid(), project_id)
    OR is_admin(auth.uid())
  );

CREATE POLICY "Admins can update issues"
  ON issues FOR UPDATE
  USING (is_admin(auth.uid()));

-- Inventory items RLS
CREATE POLICY "Admins can do all operations on inventory items"
  ON inventory_items FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Staff can read inventory items"
  ON inventory_items FOR SELECT
  USING (true);

-- Inventory movements RLS
CREATE POLICY "Admins can do all operations on movements"
  ON inventory_movements FOR ALL
  USING (is_admin(auth.uid()));

CREATE POLICY "Staff can create OUT movements"
  ON inventory_movements FOR INSERT
  WITH CHECK (
    type = 'out'
    AND created_by = auth.uid()
    AND (
      project_id IS NULL
      OR is_assigned_to_project(auth.uid(), project_id)
    )
  );

CREATE POLICY "Staff can view movements"
  ON inventory_movements FOR SELECT
  USING (true);

