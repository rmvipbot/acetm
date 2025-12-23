import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth';
import { updateProjectSchema } from '@ace-tm/shared';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('projects')
      .select('*')
      .eq('id', params.id)
      .single();

    if (error) throw error;

    // Check access
    if (profile.role === 'STAFF') {
      const { data: assignment } = await supabase
        .from('project_assignments')
        .select('*')
        .eq('project_id', params.id)
        .eq('user_id', profile.user_id)
        .single();

      if (!assignment) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const body = await request.json();
    const validated = updateProjectSchema.parse(body);

    const { data, error } = await supabase
      .from('projects')
      .update(validated)
      .eq('id', params.id)
      .select()
      .single();

    if (error) throw error;
    return NextResponse.json(data);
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

