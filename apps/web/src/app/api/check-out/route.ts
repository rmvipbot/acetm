import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth';
import { checkOutSchema } from '@ace-tm/shared';

export async function POST(request: NextRequest) {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();
    const body = await request.json();
    const validated = checkOutSchema.parse(body);

    // Verify user is assigned to project
    const { data: assignment } = await supabase
      .from('project_assignments')
      .select('*')
      .eq('project_id', validated.project_id)
      .eq('user_id', profile.user_id)
      .single();

    if (!assignment) {
      return NextResponse.json({ error: 'Not assigned to this project' }, { status: 403 });
    }

    const { data, error } = await supabase
      .from('check_logs')
      .insert({
        project_id: validated.project_id,
        user_id: profile.user_id,
        type: 'check_out',
        lat: validated.lat ?? null,
        lon: validated.lon ?? null,
        location_missing: validated.location_missing ?? false,
        note: validated.note ?? null,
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

