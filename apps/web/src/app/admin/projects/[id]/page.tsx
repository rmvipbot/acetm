import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ProjectAssignForm } from '@/components/ProjectAssignForm';

export default async function AdminProjectDetailPage({
  params,
}: {
  params: { id: string };
}) {
  await requireAdmin();
  const supabase = await createClient();

  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('id', params.id)
    .single();

  const { data: assignments } = await supabase
    .from('project_assignments')
    .select('user_id, profiles(full_name, role)')
    .eq('project_id', params.id);

  const { data: allStaff } = await supabase
    .from('profiles')
    .select('user_id, full_name')
    .eq('role', 'STAFF');

  const { data: issues } = await supabase
    .from('issues')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  const { data: measurements } = await supabase
    .from('measurements')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  const { data: photos } = await supabase
    .from('project_photos')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link href="/admin/projects">
            <h1 className="text-2xl font-bold">ACE TM Operations</h1>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/admin/projects">
            <Button variant="ghost" size="sm">← Back to Projects</Button>
          </Link>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold">{project?.project_name}</h2>
          <p className="text-gray-600">{project?.client_name}</p>
          <p className="text-sm text-gray-500">{project?.address}, {project?.city}</p>
          <div className="mt-4">
            <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-800">
              {project?.status.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Assign Staff</CardTitle>
              <CardDescription>Assign staff members to this project</CardDescription>
            </CardHeader>
            <CardContent>
              <ProjectAssignForm
                projectId={params.id}
                currentAssignments={assignments?.map((a: any) => a.user_id) || []}
                availableStaff={allStaff || []}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Assigned Staff</CardTitle>
              <CardDescription>Currently assigned team members</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {assignments?.map((assignment: any) => (
                  <div key={assignment.user_id} className="rounded border p-3">
                    <p className="font-medium">{assignment.profiles?.full_name}</p>
                    <p className="text-sm text-gray-500">{assignment.profiles?.role}</p>
                  </div>
                ))}
                {(!assignments || assignments.length === 0) && (
                  <p className="text-sm text-gray-500">No staff assigned</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Issues ({issues?.length || 0})</CardTitle>
              <CardDescription>Project issues</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {issues?.map((issue) => (
                  <div key={issue.id} className="rounded border p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{issue.title}</span>
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${
                          issue.status === 'open'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-green-100 text-green-800'
                        }`}
                      >
                        {issue.status}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-600">{issue.description}</p>
                    {issue.status === 'open' && (
                      <form action={`/api/issues/${issue.id}/resolve`} method="POST" className="mt-2">
                        <Button type="submit" size="sm" variant="outline">
                          Resolve
                        </Button>
                      </form>
                    )}
                  </div>
                ))}
                {(!issues || issues.length === 0) && (
                  <p className="text-sm text-gray-500">No issues reported</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Measurements ({measurements?.length || 0})</CardTitle>
              <CardDescription>Project measurements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {measurements?.map((measurement) => (
                  <div key={measurement.id} className="rounded border p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{measurement.label}</span>
                      {measurement.approved_by && (
                        <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800">
                          Approved
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-lg font-semibold">
                      {measurement.value} {measurement.unit}
                    </p>
                    {measurement.notes && (
                      <p className="mt-1 text-sm text-gray-600">{measurement.notes}</p>
                    )}
                  </div>
                ))}
                {(!measurements || measurements.length === 0) && (
                  <p className="text-sm text-gray-500">No measurements recorded</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Photos ({photos?.length || 0})</CardTitle>
              <CardDescription>Project photos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-2">
                {photos?.map((photo) => (
                  <img
                    key={photo.id}
                    src={photo.url}
                    alt={photo.category}
                    className="h-32 w-full rounded object-cover"
                  />
                ))}
                {(!photos || photos.length === 0) && (
                  <p className="col-span-4 text-sm text-gray-500">No photos uploaded</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

