'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function CheckInOutForm({ projectId }: { projectId: string }) {
  const [loading, setLoading] = useState<'checkin' | 'checkout' | null>(null);
  const [note, setNote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const getLocation = (): Promise<{ lat: number; lon: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve(null);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lon: position.coords.longitude,
          });
        },
        () => {
          resolve(null);
        },
        { timeout: 5000 }
      );
    });
  };

  const handleCheckIn = async () => {
    setLoading('checkin');
    setError(null);
    setSuccess(null);

    try {
      const location = await getLocation();
      const response = await fetch('/api/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          lat: location?.lat ?? null,
          lon: location?.lon ?? null,
          location_missing: !location,
          note: note || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to check in');
      }

      setSuccess('Checked in successfully');
      setNote('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  const handleCheckOut = async () => {
    setLoading('checkout');
    setError(null);
    setSuccess(null);

    try {
      const location = await getLocation();
      const response = await fetch('/api/check-out', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          lat: location?.lat ?? null,
          lon: location?.lon ?? null,
          location_missing: !location,
          note: note || null,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to check out');
      }

      setSuccess('Checked out successfully');
      setNote('');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="space-y-4">
      {error && <div className="rounded-md bg-red-50 p-3 text-sm text-red-800">{error}</div>}
      {success && (
        <div className="rounded-md bg-green-50 p-3 text-sm text-green-800">{success}</div>
      )}

      <div className="space-y-2">
        <Label htmlFor="note">Note (optional)</Label>
        <Input
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Add a note..."
        />
      </div>

      <div className="flex gap-2">
        <Button
          onClick={handleCheckIn}
          disabled={loading !== null}
          className="flex-1"
          variant="default"
        >
          {loading === 'checkin' ? 'Checking in...' : 'Check In'}
        </Button>
        <Button
          onClick={handleCheckOut}
          disabled={loading !== null}
          className="flex-1"
          variant="outline"
        >
          {loading === 'checkout' ? 'Checking out...' : 'Check Out'}
        </Button>
      </div>
    </div>
  );
}

