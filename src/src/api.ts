import type { EventItem, EventType } from './types';

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '';

export interface CreateEventPayload {
  type: EventType;
  description: string | null;
  date: string;
}

export interface UpdateEventPayload extends CreateEventPayload {
  id: string;
}

async function request(action: string, path: string, init?: RequestInit): Promise<Response> {
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}${path}`, init);
  } catch {
    throw new Error(`${action}: the API could not be reached. Is Main running?`);
  }

  if (!response.ok) {
    throw new Error(`${action}: the API responded with HTTP ${response.status}.`);
  }

  return response;
}

function jsonPost(body: unknown): RequestInit {
  return {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

export async function fetchEvents(): Promise<EventItem[]> {
  const response = await request('Loading events', '/event/all');
  return (await response.json()) as EventItem[];
}

export async function createEvent(payload: CreateEventPayload): Promise<void> {
  await request('Creating the event', '/event/create', jsonPost(payload));
}

export async function updateEvent(payload: UpdateEventPayload): Promise<void> {
  await request('Saving the event', '/event/update', jsonPost(payload));
}

/** EventController.Delete binds [FromBody] Guid, so the body is a bare JSON string. */
export async function deleteEvent(id: string): Promise<void> {
  await request('Deleting the event', '/event/delete', jsonPost(id));
}
