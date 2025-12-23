import { redirect } from 'next/navigation';
import { requireStaff } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function StaffProjectsPage() {
  const profile = await requireStaff();
  const supabase = await createClient();

  const { data: assignments } = await supabase
    .from('project_assignments')
    .select('projects(*)')
    .eq('user_id', profile.user_id);

  const projects = assignments?.map((a: any) => a.projects).filter(Boolean) || [];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link href="/dashboard">
            <h1 className="text-2xl font-bold">ACE TM Operations</h1>
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">My Projects</h2>
          <p className="text-gray-600">Projects assigned to you</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project: any) => (
            <Link key={project.id} href={`/staff/projects/${project.id}`}>
              <Card className="cursor-pointer transition-shadow hover:shadow-lg">
                <CardHeader>
                  <CardTitle>{project.project_name}</CardTitle>
                  <p className="text-sm text-gray-600">{project.client_name}</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Status:</span>
                      <span className="rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800">
                        {project.status.replace('_', ' ')}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <p>{project.address}</p>
                      <p>{project.city}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">No projects assigned yet.</p>
          </div>
        )}
      </main>
    </div>
  );
}

