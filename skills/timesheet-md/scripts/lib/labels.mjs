// Every word the sheet prints. A document can override any of them with "labels",
// so a sheet reads right in the worker's own language.

export const DEFAULT_LABELS = {
  titleWeek: 'Weekly timesheet',
  titleFortnight: 'Fortnightly timesheet',
  titleMonth: 'Monthly timesheet',
  worker: 'Worker',
  workerId: 'Worker ID',
  role: 'Role',
  client: 'Client',
  reference: 'Reference',
  period: 'Period',
  day: 'Day',
  project: 'Project and task',
  start: 'Start',
  end: 'End',
  break: 'Break',
  hours: 'Hours',
  overtime: 'Overtime',
  rate: 'Rate',
  amount: 'Amount',
  dayTotal: 'Day total',
  total: 'Total',
  byProject: 'By project',
  byWeek: 'By week',
  regular: 'Regular',
  regularPay: 'Regular pay',
  overtimePay: 'Overtime pay',
  noProject: 'No project',
  amountDue: 'Amount due',
  notes: 'Notes',
  workerSignature: 'Worker signature',
  approvedBy: 'Approved by',
  date: 'Date',
  roundNearest: 'Time rounded to the nearest {n} min',
  roundUp: 'Time rounded up to {n} min',
  roundDown: 'Time rounded down to {n} min',
  otDaily: 'Overtime at {x} after {h} h a day',
  otWeekly: 'Overtime at {x} after {h} h a week',
  overnight: 'next day',
};
export const LABEL_KEYS = Object.keys(DEFAULT_LABELS);

/** The labels for a document: defaults with the document's overrides. */
export function labelsFor(doc) {
  return { ...DEFAULT_LABELS, ...(doc.labels || {}) };
}
