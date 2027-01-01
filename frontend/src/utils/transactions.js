export const STATUS_LABELS = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  in_progress: 'Ready for pickup',
  completed: 'Collected',
  rejected: 'Rejected',
  withdrawn: 'Withdrawn',
  cancelled: 'Cancelled',
};

const hasStarted = (transaction) =>
  new Date(transaction.listingSnapshot.startAt) <= new Date();

// Who may move a transaction to which status, and any extra timing rule.
const ACTIONS = [
  {
    from: 'pending',
    to: 'confirmed',
    by: 'provider',
    label: 'Confirm request',
    allowed: (transaction) => !transaction.expired,
  },
  { from: 'pending', to: 'rejected', by: 'provider', label: 'Reject request', danger: true },
  { from: 'pending', to: 'withdrawn', by: 'consumer', label: 'Withdraw request', danger: true },
  {
    from: 'confirmed',
    to: 'in_progress',
    by: 'provider',
    label: 'Mark ready for pickup',
    allowed: (transaction) => !transaction.expired,
  },
  { from: 'confirmed', to: 'cancelled', by: 'either', label: 'Cancel reservation', danger: true },
  {
    from: 'in_progress',
    to: 'completed',
    by: 'provider',
    label: 'Mark as collected',
    allowed: hasStarted,
  },
  {
    from: 'in_progress',
    to: 'cancelled',
    by: 'provider',
    label: 'Cancel as no-show',
    danger: true,
    needsReason: true,
    allowed: (transaction) => transaction.overdue,
  },
];

export function getActions(transaction, userId) {
  const role = transaction.providerId === userId ? 'provider' : 'consumer';
  return ACTIONS.filter(
    (action) =>
      action.from === transaction.status &&
      (action.by === 'either' || action.by === role) &&
      (!action.allowed || action.allowed(transaction)),
  );
}
