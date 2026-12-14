import { formatEventDate } from '../dates';
import { eventTypeLabel } from '../types';
import type { EventItem } from '../types';

interface EventListProps {
  events: EventItem[];
  deletingId: string | null;
  onEdit: (event: EventItem) => void;
  onDelete: (event: EventItem) => void;
}

export function EventList({ events, deletingId, onEdit, onDelete }: EventListProps) {
  return (
    <div className="table-wrap">
      <table className="event-table">
        <thead>
          <tr>
            <th scope="col">Type</th>
            <th scope="col">Description</th>
            <th scope="col">Date</th>
            <th scope="col" className="actions-col">
              Actions
            </th>
          </tr>
        </thead>
        <tbody>
          {events.length === 0 ? (
            <tr>
              <td colSpan={4} className="empty-row">
                No events yet. Use “Add event” to create one.
              </td>
            </tr>
          ) : (
            events.map(event => (
              <tr key={event.id}>
                <td>{eventTypeLabel(event.type)}</td>
                <td className="description-cell">{event.description ?? ''}</td>
                <td className="date-cell">{formatEventDate(event.date)}</td>
                <td className="row-actions">
                  <button type="button" className="btn" onClick={() => onEdit(event)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger"
                    onClick={() => onDelete(event)}
                    disabled={deletingId === event.id}
                  >
                    {deletingId === event.id ? 'Deleting…' : 'Delete'}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
