import { EVENT_TYPE_OPTIONS } from './types';
import type { EventFormErrors, EventFormValues } from './types';

/** Business/Validators: Description MaximumLength(50). */
export const DESCRIPTION_MAX_LENGTH = 50;

/**
 * Client-side copy of CreateEventCommandValidator / UpdateEventCommandValidator,
 * including their exact messages, so a rejected form says what the API would say.
 * Rule order matches the backend: Description, Date, Type.
 */
export function validateEventForm(values: EventFormValues): EventFormErrors {
  const errors: EventFormErrors = {};

  // MaximumLength skips null on the backend, so only a too-long value is an error here.
  if (values.description.length > DESCRIPTION_MAX_LENGTH) {
    errors.description = 'Description length too big.';
  }

  // NotEmpty() plus Must(time => DateTime.Compare(time, DateTime.Now) > 0): strictly in the future.
  if (values.date === '') {
    errors.date = 'Incorrect date provided.';
  } else {
    const date = new Date(values.date);
    if (Number.isNaN(date.getTime()) || date.getTime() <= Date.now()) {
      errors.date = 'Incorrect date provided.';
    }
  }

  // NotNull() plus NotEmpty() on the enum: anything that is not a known EventType is rejected.
  const type = Number(values.type);
  if (values.type === '' || !EVENT_TYPE_OPTIONS.some(option => option === type)) {
    errors.type = 'Incorrect event type provided.';
  }

  return errors;
}

export function hasErrors(errors: EventFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
