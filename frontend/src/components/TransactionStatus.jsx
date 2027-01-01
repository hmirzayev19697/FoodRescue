import { STATUS_LABELS } from '../utils/transactions';

export function TransactionStatus({ transaction }) {
  const { status, expired, overdue } = transaction;

  return (
    <span className="txn-status">
      <span className={`txn-badge txn-badge--${status}`}>{STATUS_LABELS[status]}</span>
      {expired && <span className="txn-badge txn-badge--warning">Expired</span>}
      {overdue && <span className="txn-badge txn-badge--warning">Overdue</span>}
    </span>
  );
}
