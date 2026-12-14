import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { toDateTimeLocalValue, toIsoDateTime } from '../dates';
import { EVENT_TYPE_LABELS, EVENT_TYPE_OPTIONS } from '../types';
import type { EventFormErrors, EventFormValues, EventItem, EventType } from '../types';
import { DESCRIPTION_MAX_LENGTH, hasErrors, validateEventForm } from '../validation';

export type EventFormState = { mode: 'create' } | { mode: 'edit'; event: EventItem };

export interface EventFormPayload {
  type: EventType;
  description: string | null;
  date: string;
}

interface EventFormModalProps {
  state: EventFormState;
  isSubmitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onSubmit: (payload: EventFormPayload) => Promise<void>;
}

function toFormValues(state: EventFormState): EventFormValues {
  if (state.mode === 'create') {
    return { type: '', description: '', date: '' };
  }

  return {
    type: String(state.event.type),
    description: state.event.description ?? '',
    date: toDateTimeLocalValue(state.event.date),
  };
}

/** Single modal used for both add and edit; `state` decides the title and the prefilled values. */
export function EventFormModal({ state, isSubmitting, submitError, onClose, onSubmit }: EventFormModalProps) {
  const [values, setValues] = useState<EventFormValues>(() => toFormValues(state));
  const [errors, setErrors] = useState<EventFormErrors>({});
  const firstFieldRef = useRef<HTMLSelectElement>(null);
  const isEdit = state.mode === 'edit';

  useEffect(() => {
    firstFieldRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  function update(field: keyof EventFormValues, value: string) {
    const next = { ...values, [field]: value };
    setValues(next);
    if (hasErrors(errors)) {
      setErrors(validateEventForm(next));
    }
  }

  function handleInput(field: keyof EventFormValues) {
    return (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => update(field, event.target.value);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextErrors = validateEventForm(values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      return;
    }

    await onSubmit({
      type: Number(values.type) as EventType,
      description: values.description.trim() === '' ? null : values.description,
      date: toIsoDateTime(values.date),
    });
  }

  const descriptionOverLimit = values.description.length > DESCRIPTION_MAX_LENGTH;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="event-form-title"
        onClick={event => event.stopPropagation()}
      >
        <h2 className="modal-title" id="event-form-title">
          {isEdit ? 'Edit event' : 'Add event'}
        </h2>

        {submitError && (
          <p className="banner banner-error" role="alert">
            {submitError}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="event-type">Type</label>
            <select
              id="event-type"
              ref={firstFieldRef}
              value={values.type}
              onChange={handleInput('type')}
              aria-invalid={errors.type !== undefined}
              disabled={isSubmitting}
            >
              <option value="">Select a type</option>
              {EVENT_TYPE_OPTIONS.map(option => (
                <option key={option} value={option}>
                  {EVENT_TYPE_LABELS[option]}
                </option>
              ))}
            </select>
            {errors.type && (
              <span className="field-error" role="alert">
                {errors.type}
              </span>
            )}
          </div>

          <div className="field">
            <div className="field-label-row">
              <label htmlFor="event-description">Description</label>
              <span className={descriptionOverLimit ? 'field-counter field-counter-over' : 'field-counter'}>
                {values.description.length}/{DESCRIPTION_MAX_LENGTH}
              </span>
            </div>
            {/* No maxLength attribute on purpose: exceeding the backend limit has to surface as a validation error. */}
            <input
              id="event-description"
              type="text"
              value={values.description}
              onChange={handleInput('description')}
              aria-invalid={errors.description !== undefined}
              placeholder="Optional"
              disabled={isSubmitting}
            />
            {errors.description && (
              <span className="field-error" role="alert">
                {errors.description}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="event-date">Date</label>
            <input
              id="event-date"
              type="datetime-local"
              value={values.date}
              onChange={handleInput('date')}
              aria-invalid={errors.date !== undefined}
              disabled={isSubmitting}
            />
            {errors.date && (
              <span className="field-error" role="alert">
                {errors.date}
              </span>
            )}
          </div>

          <div className="modal-actions">
            <button type="button" className="btn" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving…' : isEdit ? 'Save changes' : 'Add event'}
            </button>
          </div>
        </form>

        <p className="modal-hint">
          The API silently skips dates that fall on a weekend or a public holiday in Poland, and reports success anyway.
        </p>
      </div>
    </div>
  );
}
