import { redirect } from 'next/navigation';
import { getProfile } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { LogOut } from 'lucide-react';

async function LogoutButton() {
  const supabase = await createClient();

  async function handleLogout() {
    'use server';
    await supabase.auth.signOut();
    redirect('/login');
  }

  return (
    <form action={handleLogout}>
      <Button type="submit" variant="ghost" size="sm">
        <LogOut className="mr-2 h-4 w-4" />
        Logout
      </Button>
    </form>
  );
}

export default async function DashboardPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  const supabase = await createClient();

  // Get stats based on role
  let projectCount = 0;
  let inventoryItems = 0;
  let lowStockItems = 0;

  if (profile.role === 'ADMIN') {
    const { count } = await supabase.from('projects').select('*', { count: 'exact', head: true });
    projectCount = count || 0;

    const { data: items } = await supabase.from('inventory_items').select('*');
    inventoryItems = items?.length || 0;
    lowStockItems = items?.filter((item) => item.current_stock <= item.min_stock).length || 0;
  } else {
    const { count } = await supabase
      .from('project_assignments')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', profile.user_id);
    projectCount = count || 0;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b bg-white">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <h1 className="text-2xl font-bold">ACE TM Operations</h1>
          <div className="flex items-center gap-4">
            <span className="text-sm text-gray-600">{profile.full_name}</span>
            <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-800">
              {profile.role}
            </span>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-3xl font-bold">Dashboard</h2>
          <p className="text-gray-600">Welcome back, {profile.full_name}</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <Card>
            <CardHeader>
              <CardTitle>My Projects</CardTitle>
              <CardDescription>
                {profile.role === 'ADMIN' ? 'Total projects' : 'Assigned projects'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{projectCount}</div>
              <Link href={profile.role === 'ADMIN' ? '/admin/projects' : '/staff/projects'}>
                <Button variant="outline" className="mt-4 w-full">
                  View Projects
                </Button>
              </Link>
            </CardContent>
          </Card>

          {profile.role === 'ADMIN' && (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Inventory</CardTitle>
                  <CardDescription>Total items in stock</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{inventoryItems}</div>
                  {lowStockItems > 0 && (
                    <div className="mt-2 text-sm text-red-600">
                      {lowStockItems} items low in stock
                    </div>
                  )}
                  <Link href="/admin/inventory">
                    <Button variant="outline" className="mt-4 w-full">
                      Manage Inventory
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Staff</CardTitle>
                  <CardDescription>Manage team members</CardDescription>
                </CardHeader>
                <CardContent>
                  <Link href="/admin/staff">
                    <Button variant="outline" className="mt-4 w-full">
                      View Staff
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

