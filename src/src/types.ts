/** Mirrors Domain.Enums.EventType. The API exchanges the numeric values. */
export enum EventType {
  Weekend = 1,
  SickDay = 2,
  Medical = 3,
  SelfPay = 4,
}

export const EVENT_TYPE_LABELS: Record<EventType, string> = {
  [EventType.Weekend]: 'Weekend',
  [EventType.SickDay]: 'Sick day',
  [EventType.Medical]: 'Medical',
  [EventType.SelfPay]: 'Self pay',
};

export const EVENT_TYPE_OPTIONS: EventType[] = [
  EventType.Weekend,
  EventType.SickDay,
  EventType.Medical,
  EventType.SelfPay,
];

/** The API can return a value this client does not know yet, so fall back instead of rendering a blank cell. */
export function eventTypeLabel(type: EventType): string {
  return EVENT_TYPE_LABELS[type] ?? `Unknown (${type})`;
}

/** Domain.Entities.EventEntity as serialized by GET /event/all. */
export interface EventItem {
  id: string;
  type: EventType;
  description: string | null;
  date: string;
}

/** Raw values held by the form inputs before they are converted into an API payload. */
export interface EventFormValues {
  type: string;
  description: string;
  date: string;
}

export type EventFormErrors = Partial<Record<keyof EventFormValues, string>>;
