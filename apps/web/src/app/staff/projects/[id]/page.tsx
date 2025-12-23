import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckInOutForm } from '@/components/CheckInOutForm';
import { PhotoUploadForm } from '@/components/PhotoUploadForm';
import { IssueForm } from '@/components/IssueForm';
import { MeasurementForm } from '@/components/MeasurementForm';

export default async function StaffProjectDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const profile = await requireStaff();
  const supabase = await createClient();

  // Verify assignment
  const { data: assignment } = await supabase
    .from('project_assignments')
    .select('*')
    .eq('project_id', params.id)
    .eq('user_id', profile.user_id)
    .single();

  if (!assignment) {
    redirect('/staff/projects');
  }

  // Get project
  const { data: project } = await supabase
    .from('projects')
    .select('*')
    .eq('id', params.id)
    .single();

  // Get check logs
  const { data: checkLogs } = await supabase
    .from('check_logs')
    .select('*')
    .eq('project_id', params.id)
    .eq('user_id', profile.user_id)
    .order('created_at', { ascending: false });

  // Get photos
  const { data: photos } = await supabase
    .from('project_photos')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  // Get issues
  const { data: issues } = await supabase
    .from('issues')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  // Get measurements
  const { data: measurements } = await supabase
    .from('measurements')
    .select('*')
    .eq('project_id', params.id)
    .order('created_at', { ascending: false });

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link href="/staff/projects">
            <h1 className="text-2xl font-bold">ACE TM Operations</h1>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <Link href="/staff/projects">
            <Button variant="ghost" size="sm">← Back to Projects</Button>
          </Link>
        </div>

        <div className="mb-8">
          <h2 className="text-3xl font-bold">{project?.project_name}</h2>
          <p className="text-gray-600">{project?.client_name}</p>
          <p className="text-sm text-gray-500">{project?.address}, {project?.city}</p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Check In/Out</CardTitle>
              <CardDescription>Record your site visits</CardDescription>
            </CardHeader>
            <CardContent>
              <CheckInOutForm projectId={params.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Check Logs</CardTitle>
              <CardDescription>Your recent check-ins and check-outs</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {checkLogs?.map((log) => (
                  <div key={log.id} className="rounded border p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">{log.type.replace('_', ' ')}</span>
                      <span className="text-sm text-gray-500">
                        {new Date(log.created_at).toLocaleString()}
                      </span>
                    </div>
                    {log.lat && log.lon && (
                      <p className="text-xs text-gray-500">
                        Location: {log.lat.toFixed(6)}, {log.lon.toFixed(6)}
                      </p>
                    )}
                    {log.note && <p className="mt-1 text-sm">{log.note}</p>}
                  </div>
                ))}
                {(!checkLogs || checkLogs.length === 0) && (
                  <p className="text-sm text-gray-500">No check logs yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Upload Photo</CardTitle>
              <CardDescription>Add photos to this project</CardDescription>
            </CardHeader>
            <CardContent>
              <PhotoUploadForm projectId={params.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Photos</CardTitle>
              <CardDescription>Project photos</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-2">
                {photos?.map((photo) => (
                  <img
                    key={photo.id}
                    src={photo.url}
                    alt={photo.category}
                    className="h-32 w-full rounded object-cover"
                  />
                ))}
                {(!photos || photos.length === 0) && (
                  <p className="col-span-2 text-sm text-gray-500">No photos yet</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Report Issue</CardTitle>
              <CardDescription>Report problems or concerns</CardDescription>
            </CardHeader>
            <CardContent>
              <IssueForm projectId={params.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Issues</CardTitle>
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
                    <div className="mt-2 flex gap-2">
                      <span className="text-xs text-gray-500">
                        {issue.severity} • {issue.category}
                      </span>
                    </div>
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
              <CardTitle>Add Measurement</CardTitle>
              <CardDescription>Record project measurements</CardDescription>
            </CardHeader>
            <CardContent>
              <MeasurementForm projectId={params.id} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Measurements</CardTitle>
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
        </div>
      </main>
    </div>
  );
}

