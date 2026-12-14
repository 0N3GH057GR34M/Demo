import { useCallback, useEffect, useState } from 'react';
import { createEvent, deleteEvent, fetchEvents, updateEvent } from './api';
import { EventFormModal } from './components/EventFormModal';
import type { EventFormPayload, EventFormState } from './components/EventFormModal';
import { EventList } from './components/EventList';
import type { EventItem } from './types';

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Unexpected error.';
}

export default function App() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [formState, setFormState] = useState<EventFormState | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setIsLoading(true);
    setListError(null);
    try {
      const loaded = await fetchEvents();
      setEvents([...loaded].sort((left, right) => left.date.localeCompare(right.date)));
    } catch (error) {
      setListError(toMessage(error));
      setEvents([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  function openCreate() {
    setSubmitError(null);
    setFormState({ mode: 'create' });
  }

  function openEdit(event: EventItem) {
    setSubmitError(null);
    setFormState({ mode: 'edit', event });
  }

  function closeModal() {
    setFormState(null);
    setSubmitError(null);
  }

  async function handleSubmit(payload: EventFormPayload) {
    if (formState === null) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      if (formState.mode === 'create') {
        await createEvent(payload);
      } else {
        await updateEvent({ ...payload, id: formState.event.id });
      }
      setFormState(null);
      await loadEvents();
    } catch (error) {
      setSubmitError(toMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(event: EventItem) {
    setDeletingId(event.id);
    setListError(null);
    try {
      await deleteEvent(event.id);
      setEvents(previous => previous.filter(item => item.id !== event.id));
    } catch (error) {
      setListError(toMessage(error));
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <main className="page">
      <header className="page-header">
        <div>
          <h1 className="page-title">Events</h1>
          <p className="page-subtitle">
            Reads <code>/event/all</code> and writes through <code>/event/create</code>, <code>/event/update</code> and{' '}
            <code>/event/delete</code>.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreate}>
          Add event
        </button>
      </header>

      {listError && (
        <div className="banner banner-error" role="alert">
          <span>{listError}</span>
          <button type="button" className="btn btn-quiet" onClick={() => void loadEvents()}>
            Retry
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="status">Loading events…</p>
      ) : (
        <EventList events={events} deletingId={deletingId} onEdit={openEdit} onDelete={handleDelete} />
      )}

      {formState && (
        <EventFormModal
          state={formState}
          isSubmitting={isSubmitting}
          submitError={submitError}
          onClose={closeModal}
          onSubmit={handleSubmit}
        />
      )}
    </main>
  );
}
