import { createClient } from './supabase/server';
import { UserRole } from '@ace-tm/shared';

export async function getProfile() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', user.id)
    .single();

  return profile;
}

export async function requireAuth() {
  const profile = await getProfile();
  if (!profile) {
    throw new Error('Unauthorized');
  }
  return profile;
}

export async function requireAdmin() {
  const profile = await requireAuth();
  if (profile.role !== 'ADMIN') {
    throw new Error('Forbidden: Admin access required');
  }
  return profile;
}

export async function requireStaff() {
  const profile = await requireAuth();
  if (profile.role !== 'STAFF') {
    throw new Error('Forbidden: Staff access required');
  }
  return profile;
}

