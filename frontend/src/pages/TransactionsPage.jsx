import { useCallback, useState } from 'react';
import { apiRequest } from '../api/client';
import { Pagination } from '../components/Pagination';
import { TransactionCard } from '../components/TransactionCard';
import { useAsync } from '../hooks/useAsync';
import { useUser } from '../hooks/useUser';
import { getUserDisplayName } from '../utils/format';
import './DiscoveryPage.css';
import './Transactions.css';

const PAGE_LIMIT = 10;

const TABS = [
  { role: 'provider', label: 'Incoming requests' },
  { role: 'consumer', label: 'My reservations' },
];

function TransactionList({ userId, role }) {
  const { users } = useUser();
  const [page, setPage] = useState(1);

  const loadTransactions = useCallback(
    (signal) =>
      apiRequest('/transactions', {
        userId,
        signal,
        params: { role, page, limit: PAGE_LIMIT, sort: 'updatedAt', order: 'desc' },
      }),
    [userId, role, page],
  );

  const { data: result, error, refetch } = useAsync(loadTransactions);

  if (error) {
    return (
      <section className="status-card status-card--error" role="alert">
        <h2>Could not load transactions</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn--primary" onClick={refetch}>
          Retry
        </button>
      </section>
    );
  }

  if (!result) {
    return (
      <p className="muted" role="status">
        Loading transactions...
      </p>
    );
  }

  if (result.data.length === 0) {
    return (
      <p className="muted">
        {role === 'provider'
          ? 'No customer has requested your batches yet.'
          : 'You have not reserved any packages yet.'}
      </p>
    );
  }

  const getOtherPartyName = (transaction) => {
    const otherId =
      role === 'provider' ? transaction.consumerId : transaction.providerId;
    const other = users.find((user) => user.id === otherId);
    return other ? getUserDisplayName(other) : otherId;
  };

  return (
    <>
      <ul className="txn-list">
        {result.data.map((transaction) => (
          <TransactionCard
            key={transaction.id}
            transaction={transaction}
            otherPartyName={getOtherPartyName(transaction)}
          />
        ))}
      </ul>
      <Pagination pagination={result.pagination} onPageChange={setPage} />
    </>
  );
}

export function TransactionsPage() {
  const { currentUserId, isProvider } = useUser();
  const [selectedRole, setSelectedRole] = useState('provider');

  // Customers have no incoming requests, so they only see their own reservations.
  const role = isProvider ? selectedRole : 'consumer';

  return (
    <section className="page-card">
      <div className="page-card__header">
        <h1>Transactions</h1>
        <p className="muted">Open a transaction to see its history and update it.</p>
      </div>

      {isProvider && (
        <div className="txn-tabs" role="group" aria-label="Transaction type">
          {TABS.map((tab) => (
            <button
              key={tab.role}
              type="button"
              className={`btn ${role === tab.role ? 'btn--primary' : 'btn--secondary'}`}
              aria-pressed={role === tab.role}
              onClick={() => setSelectedRole(tab.role)}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Remount on account or tab change so the page number and old rows reset. */}
      <TransactionList
        key={`${currentUserId}-${role}`}
        userId={currentUserId}
        role={role}
      />
    </section>
  );
}
