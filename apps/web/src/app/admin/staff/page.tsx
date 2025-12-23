import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function AdminStaffPage() {
  await requireAdmin();
  const supabase = await createClient();

  const { data: staff } = await supabase
    .from('profiles')
    .select('*')
    .order('full_name');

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
          <h2 className="text-3xl font-bold">Staff</h2>
          <p className="text-gray-600">Manage team members</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {staff?.map((member) => (
            <Card key={member.id}>
              <CardHeader>
                <CardTitle>{member.full_name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Role:</span>
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        member.role === 'ADMIN'
                          ? 'bg-purple-100 text-purple-800'
                          : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {member.role}
                    </span>
                  </div>
                  <p className="text-sm text-gray-500">
                    Member since {new Date(member.created_at).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {(!staff || staff.length === 0) && (
          <div className="text-center py-12">
            <p className="text-gray-500">No staff members found.</p>
          </div>
        )}
      </main>
    </div>
  );
}

