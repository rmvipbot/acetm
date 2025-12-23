'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useRouter } from 'next/navigation';

export function ProjectAssignForm({
  projectId,
  currentAssignments,
  availableStaff,
}: {
  projectId: string;
  currentAssignments: string[];
  availableStaff: { user_id: string; full_name: string }[];
}) {
  const router = useRouter();
  const [selected, setSelected] = useState<string[]>(currentAssignments);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_ids: selected }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to assign staff');
      }

      setSuccess('Staff assigned successfully');
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const toggleStaff = (userId: string) => {
    if (selected.includes(userId)) {
      setSelected(selected.filter((id) => id !== userId));
    } else {
      setSelected([...selected, userId]);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {success && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-800">{success}</div>
      )}

      <div className="space-y-2 max-h-64 overflow-y-auto">
        {availableStaff.map((staff) => (
          <label
            key={staff.user_id}
            className="flex items-center space-x-2 p-2 rounded hover:bg-gray-50 cursor-pointer"
          >
            <input
              type="checkbox"
              checked={selected.includes(staff.user_id)}
              onChange={() => toggleStaff(staff.user_id)}
              className="rounded"
            />
            <span>{staff.full_name}</span>
          </label>
        ))}
        {availableStaff.length === 0 && (
          <p className="text-sm text-gray-500">No staff members available</p>
        )}
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Saving...' : 'Save Assignments'}
      </Button>
    </form>
  );
}

