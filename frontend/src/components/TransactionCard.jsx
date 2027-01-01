import { Link } from 'react-router-dom';
import { formatAzn, formatDateTime, formatPickupWindow } from '../utils/format';
import { TransactionStatus } from './TransactionStatus';

export function TransactionCard({ transaction, otherPartyName }) {
  const { listingSnapshot } = transaction;

  return (
    <li className="txn-card">
      <div className="txn-card__main">
        <Link to={`/transactions/${transaction.id}`} className="txn-card__title">
          {listingSnapshot.title}
        </Link>
        <p className="muted">{otherPartyName}</p>
        <p className="muted">
          Pickup: {formatPickupWindow(listingSnapshot.startAt, listingSnapshot.endAt)}
        </p>
      </div>
      <div className="txn-card__side">
        <TransactionStatus transaction={transaction} />
        <strong>
          {transaction.quantity} x {formatAzn(transaction.unitPrice)} ={' '}
          {formatAzn(transaction.totalPrice)}
        </strong>
        <span className="muted">Requested {formatDateTime(transaction.createdAt)}</span>
      </div>
    </li>
  );
}
