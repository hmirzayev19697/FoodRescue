import { useCallback, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { TransactionActions } from '../components/TransactionActions';
import { TransactionStatus } from '../components/TransactionStatus';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';
import {
  formatAzn,
  formatDateTime,
  formatPickupWindow,
  getUserDisplayName,
} from '../utils/format';
import { getActions, STATUS_LABELS } from '../utils/transactions';
import './ProfilePage.css';
import './ProviderListings.css';
import './Transactions.css';

function getErrorMessage(err) {
  if (err.code === 'INSUFFICIENT_CAPACITY') {
    const { requestedQuantity, availableQuantity } = err.details;
    return `Cannot confirm: this request needs ${requestedQuantity} package(s), but only ${availableQuantity} left.`;
  }
  // We only show permitted actions, so either code means the status changed meanwhile.
  if (err.code === 'INVALID_STATUS_TRANSITION' || err.code === 'FORBIDDEN') {
    return 'This transaction was already updated. The latest status is shown below.';
  }
  return err.message;
}

function getNotice(transaction, isProvider, notEnoughLeft, actions) {
  if (transaction.overdue) {
    return isProvider
      ? 'The pickup window has ended. Mark it as collected, or cancel it if the customer did not come.'
      : 'The pickup window has ended and the business has not recorded your pickup yet.';
  }
  if (transaction.expired) {
    return transaction.status === 'pending'
      ? 'The pickup window has ended, so this request can no longer be confirmed.'
      : 'The pickup window has ended before the food was ready. This reservation can only be cancelled.';
  }
  if (notEnoughLeft) {
    return 'There are not enough packages left to confirm this request.';
  }
  if (isProvider && transaction.status === 'in_progress' && actions.length === 0) {
    return 'You can mark this as collected once the pickup window starts.';
  }
  return '';
}

function TransactionDetails({ id, userId }) {
  const { users } = useUser();
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  const loadTransaction = useCallback(
    async (signal) => {
      const { data: transaction } = await apiRequest(`/transactions/${id}`, {
        userId,
        signal,
      });
      const { data: listing } = await apiRequest(`/listings/${transaction.listingId}`, {
        signal,
      });
      return { transaction, listing };
    },
    [id, userId],
  );

  const { data, error, refetch } = useAsync(loadTransaction);

  if (error?.status === 403 || error?.status === 404) {
    return (
      <section className="status-card status-card--warning">
        <h1>Transaction not available</h1>
        <p>
          {error.status === 403
            ? 'Only the customer and the business in this transaction can see it.'
            : `No transaction matches ID "${id}".`}
        </p>
        <Link to="/transactions" className="btn btn--primary">
          Back to transactions
        </Link>
      </section>
    );
  }

  if (error) {
    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load this transaction</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  if (!data) {
    return (
      <section className="status-card" role="status" aria-live="polite">
        <p>Loading transaction...</p>
      </section>
    );
  }

  const { transaction, listing } = data;
  const { listingSnapshot, requestDetails } = transaction;
  const isProvider = transaction.providerId === userId;
  const otherId = isProvider ? transaction.consumerId : transaction.providerId;
  const notEnoughLeft =
    isProvider &&
    transaction.status === 'pending' &&
    listing.availableQuantity < transaction.quantity;
  const actions = getActions(transaction, userId);
  const notice = getNotice(transaction, isProvider, notEnoughLeft, actions);

  const getName = (personId) => {
    const user = users.find((item) => item.id === personId);
    return user ? getUserDisplayName(user) : personId;
  };

  const updateStatus = async (status, reason) => {
    setBusy(true);
    setActionError('');
    try {
      await apiRequest(`/transactions/${id}/status`, {
        method: 'PATCH',
        userId,
        body: { status, reason },
      });
    } catch (err) {
      setActionError(getErrorMessage(err));
    } finally {
      setBusy(false);
      // Refetch after a failure too, because a conflict means our copy is outdated.
      refetch();
    }
  };

  return (
    <section className="page-card">
      <div className="profile-header">
        <div>
          <h1>{listingSnapshot.title}</h1>
          <TransactionStatus transaction={transaction} />
        </div>
        <Link to="/transactions" className="btn btn--secondary">
          Back to transactions
        </Link>
      </div>

      {actionError && (
        <p className="form-alert form-alert--error" role="alert">
          {actionError}
        </p>
      )}
      {notice && <p className="txn-notice">{notice}</p>}

      <TransactionActions
        actions={actions}
        busy={busy}
        confirmBlocked={notEnoughLeft}
        onAction={updateStatus}
      />

      <dl className="summary-grid txn-section">
        <div>
          <dt>{isProvider ? 'Customer' : 'Business'}</dt>
          <dd>
            <Link to={`/users/${otherId}`}>{getName(otherId)}</Link>
          </dd>
        </div>
        <div>
          <dt>Batch</dt>
          <dd>
            <Link to={`/listings/${listing.id}`}>View batch</Link>
          </dd>
        </div>
        <div>
          <dt>Pickup window</dt>
          <dd>{formatPickupWindow(listingSnapshot.startAt, listingSnapshot.endAt)}</dd>
        </div>
        <div>
          <dt>Pickup location</dt>
          <dd>{listingSnapshot.pickupLocation}</dd>
        </div>
        <div>
          <dt>Total</dt>
          <dd>
            {transaction.quantity} x {formatAzn(transaction.unitPrice)} ={' '}
            {formatAzn(transaction.totalPrice)}
          </dd>
        </div>
        <div>
          <dt>{transaction.status === 'completed' ? 'Savings' : 'Potential savings'}</dt>
          <dd>{formatAzn(transaction.savings)}</dd>
        </div>
        <div>
          <dt>Packages left in batch</dt>
          <dd>
            {listing.availableQuantity} of {listing.quantity}
          </dd>
        </div>
        {requestDetails.pickupNote && (
          <div>
            <dt>Pickup note</dt>
            <dd>{requestDetails.pickupNote}</dd>
          </div>
        )}
        {transaction.consumerNote && (
          <div>
            <dt>Message to business</dt>
            <dd>{transaction.consumerNote}</dd>
          </div>
        )}
      </dl>

      <div className="section-heading txn-section">
        <h2>Status history</h2>
        <ol className="txn-history">
          {transaction.statusHistory.map((entry) => (
            <li key={entry.status}>
              <strong>{STATUS_LABELS[entry.status]}</strong>
              <span className="muted">
                {' '}
                {formatDateTime(entry.changedAt)} by {getName(entry.changedBy)}
              </span>
              {entry.reason && <p>Reason: {entry.reason}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function TransactionDetailsPage() {
  const { id } = useParams();
  const { currentUserId } = useUser();

  // Remount on account switch so one user never sees another's transaction.
  return (
    <TransactionDetails key={`${id}-${currentUserId}`} id={id} userId={currentUserId} />
  );
}
