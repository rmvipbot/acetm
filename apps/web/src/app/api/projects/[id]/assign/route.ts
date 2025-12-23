import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAdmin } from '@/lib/auth';
import { assignStaffSchema } from '@ace-tm/shared';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const body = await request.json();
    const validated = assignStaffSchema.parse({ ...body, project_id: params.id });

    // Delete existing assignments
    await supabase.from('project_assignments').delete().eq('project_id', params.id);

    // Insert new assignments
    const assignments = validated.user_ids.map((user_id) => ({
      project_id: params.id,
      user_id,
    }));

    const { data, error } = await supabase
      .from('project_assignments')
      .insert(assignments)
      .select();

    if (error) throw error;
    return NextResponse.json(data, { status: 201 });
  } catch (error: any) {
    if (error.name === 'ZodError') {
      return NextResponse.json({ error: 'Validation error', details: error.errors }, { status: 400 });
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

