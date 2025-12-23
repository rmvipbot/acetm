import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth';
import { createInventoryMovementSchema } from '@ace-tm/shared';

export async function POST(request: NextRequest) {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();
    const body = await request.json();
    const validated = createInventoryMovementSchema.parse(body);

    // Staff can only create 'out' movements
    if (profile.role === 'STAFF' && validated.type !== 'out') {
      return NextResponse.json(
        { error: 'Staff can only create outbound movements' },
        { status: 403 }
      );
    }

    // If project_id is provided, verify assignment
    if (validated.project_id) {
      const { data: assignment } = await supabase
        .from('project_assignments')
        .select('*')
        .eq('project_id', validated.project_id)
        .eq('user_id', profile.user_id)
        .single();

      if (!assignment && profile.role === 'STAFF') {
        return NextResponse.json(
          { error: 'Not assigned to this project' },
          { status: 403 }
        );
      }
    }

    const { data, error } = await supabase
      .from('inventory_movements')
      .insert({
        ...validated,
        created_by: profile.user_id,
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

