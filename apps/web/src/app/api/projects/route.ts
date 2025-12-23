import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth';
import { createProjectSchema } from '@ace-tm/shared';

export async function GET(request: NextRequest) {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();

    if (profile.role === 'ADMIN') {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      return NextResponse.json(data);
    } else {
      // Staff: only assigned projects
      const { data, error } = await supabase
        .from('project_assignments')
        .select('projects(*)')
        .eq('user_id', profile.user_id);

      if (error) throw error;
      const projects = data?.map((assignment: any) => assignment.projects).filter(Boolean) || [];
      return NextResponse.json(projects);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const body = await request.json();
    const validated = createProjectSchema.parse(body);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) throw new Error('Unauthorized');

    const { data, error } = await supabase
      .from('projects')
      .insert({
        ...validated,
        created_by: user.id,
      })
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation error', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

async function requireAdmin() {
  const profile = await requireAuth();
  if (profile.role !== 'ADMIN') {
    throw new Error('Forbidden: Admin access required');
  }
  return profile;
}

