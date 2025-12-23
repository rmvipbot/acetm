import AsyncStorage from '@react-native-async-storage/async-storage';

const QUEUE_KEY = '@ace_tm_offline_queue';

export interface QueuedRequest {
  id: string;
  method: string;
  url: string;
  body?: any;
  headers?: Record<string, string>;
  timestamp: number;
}

export async function addToQueue(request: Omit<QueuedRequest, 'id' | 'timestamp'>): Promise<void> {
  const queue = await getQueue();
  const newRequest: QueuedRequest = {
    ...request,
    id: Date.now().toString(),
    timestamp: Date.now(),
  };
  queue.push(newRequest);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function getQueue(): Promise<QueuedRequest[]> {
  try {
    const data = await AsyncStorage.getItem(QUEUE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export async function removeFromQueue(id: string): Promise<void> {
  const queue = await getQueue();
  const filtered = queue.filter((req) => req.id !== id);
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(filtered));
}

export async function clearQueue(): Promise<void> {
  await AsyncStorage.removeItem(QUEUE_KEY);
}

export async function processQueue(): Promise<void> {
  const queue = await getQueue();
  if (queue.length === 0) return;

  for (const request of queue) {
    try {
      const response = await fetch(request.url, {
        method: request.method,
        headers: {
          'Content-Type': 'application/json',
          ...request.headers,
        },
        body: request.body ? JSON.stringify(request.body) : undefined,
      });

      if (response.ok) {
        await removeFromQueue(request.id);
      }
    } catch (error) {
      // Keep in queue for retry
      console.error('Failed to process queued request:', error);
    }
  }
}

