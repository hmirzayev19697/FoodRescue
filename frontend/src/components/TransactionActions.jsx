import { useState } from 'react';
import { FormField } from './FormField';

export function TransactionActions({ actions, busy, confirmBlocked, onAction }) {
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState('');

  const buttonActions = actions.filter((action) => !action.needsReason);
  const reasonAction = actions.find((action) => action.needsReason);

  const handleClick = (action) => {
    if (action.danger && !window.confirm(`${action.label}? This cannot be undone.`)) {
      return;
    }
    onAction(action.to);
  };

  const handleReasonSubmit = (event) => {
    event.preventDefault();
    if (!reason.trim()) {
      setReasonError('Enter a reason for the cancellation.');
      return;
    }
    onAction(reasonAction.to, reason.trim());
  };

  return (
    <div className="txn-actions">
      <div className="form-actions">
        {buttonActions.map((action) => (
          <button
            key={action.to}
            type="button"
            className={`btn ${action.danger ? 'btn--danger' : 'btn--primary'}`}
            disabled={busy || (action.to === 'confirmed' && confirmBlocked)}
            onClick={() => handleClick(action)}
          >
            {action.label}
          </button>
        ))}
      </div>

      {reasonAction && (
        <form onSubmit={handleReasonSubmit} noValidate>
          <FormField
            id="cancel-reason"
            as="textarea"
            label="Customer did not come? Give a reason to cancel *"
            rows={2}
            maxLength={2000}
            value={reason}
            onChange={(event) => {
              setReason(event.target.value);
              setReasonError('');
            }}
            error={reasonError}
          />
          <button type="submit" className="btn btn--danger" disabled={busy}>
            {reasonAction.label}
          </button>
        </form>
      )}
    </div>
  );
}
