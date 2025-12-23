import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { requireAuth } from '@/lib/auth';
import { uploadPhotoSchema } from '@ace-tm/shared';

export async function POST(request: NextRequest) {
  try {
    const profile = await requireAuth();
    const supabase = await createClient();
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const projectId = formData.get('project_id') as string;
    const category = formData.get('category') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const validated = uploadPhotoSchema.parse({ project_id: projectId, category });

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

    // Upload to Supabase Storage
    const fileExt = file.name.split('.').pop();
    const fileName = `${validated.project_id}/${Date.now()}.${fileExt}`;
    const storagePath = `project-photos/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('project-photos')
      .upload(fileName, file);

    if (uploadError) throw uploadError;

    // Get public URL (signed URL for private bucket)
    const { data: urlData } = supabase.storage
      .from('project-photos')
      .getPublicUrl(fileName);

    // Create database record
    const { data, error } = await supabase
      .from('project_photos')
      .insert({
        project_id: validated.project_id,
        user_id: profile.user_id,
        category: validated.category,
        storage_path: storagePath,
        url: urlData.publicUrl,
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

