/** Kinds of event, exactly as the booking form lists them. */
export const EVENT_TYPES = [
  'Corporate Event',
  'Private Party',
  'Residency',
  'College / University',
  'Sports / Arena',
  'Wedding',
  'Birthday / Celebration',
  'Other',
];

/** The same list, ready for the drop-down. */
export const EVENT_GROUPS = [{ options: EVENT_TYPES.map(t => ({ value: t, label: t })) }];
