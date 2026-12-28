import { useState } from 'react';
import { formatPickupWindow } from '../utils/format';
import { toInputValue, toIsoString } from '../utils/pickupTime';
import { FormField } from './FormField';
import '../pages/ProfilePage.css';
import '../pages/ProviderListings.css';

function validate(startAt, endAt) {
  const errors = {};
  if (!startAt) errors.startAt = 'Choose a start time.';
  if (!endAt) {
    errors.endAt = 'Choose an end time.';
  } else if (startAt && endAt <= startAt) {
    errors.endAt = 'End time must be after the start time.';
  } else if (new Date(endAt) <= new Date()) {
    errors.endAt = 'End time must be in the future.';
  }
  return errors;
}

export function PickupWindowForm({ quantity, pickupWindow, onSave, onRemove }) {
  const [form, setForm] = useState({
    startAt: toInputValue(pickupWindow?.startAt),
    endAt: toInputValue(pickupWindow?.endAt),
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  if (pickupWindow?.expired) {
    return (
      <p className="muted">
        {formatPickupWindow(pickupWindow.startAt, pickupWindow.endAt)}. This
        window has ended and can no longer be changed. Create a new batch to
        offer more food.
      </p>
    );
  }

  const isOpen = pickupWindow?.status === 'active';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const run = async (action) => {
    setSaving(true);
    setErrorMessage('');
    try {
      await action();
    } catch (err) {
      setFieldErrors(err.details || {});
      setErrorMessage(err.message || 'Could not save the pickup window.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (saving) return;

    const startAt = toIsoString(form.startAt);
    const endAt = toIsoString(form.endAt);
    const errors = validate(startAt, endAt);
    setFieldErrors(errors);
    setErrorMessage('');
    if (Object.keys(errors).length > 0) return;

    run(() => onSave({ startAt, endAt }));
  };

  const handleRemove = () => {
    setFieldErrors({});
    run(onRemove);
  };

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      {!pickupWindow && (
        <p className="muted">
          Customers can reserve this batch once it has a pickup window.
        </p>
      )}
      {pickupWindow && !isOpen && (
        <p className="muted">
          This pickup window is removed. Save it again to reopen the batch.
        </p>
      )}
      {errorMessage && (
        <p className="form-alert form-alert--error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="form-grid">
        <FormField
          id="window-startAt"
          name="startAt"
          type="datetime-local"
          label="Pickup starts (Baku time) *"
          value={form.startAt}
          onChange={handleChange}
          error={fieldErrors.startAt}
        />
        <FormField
          id="window-endAt"
          name="endAt"
          type="datetime-local"
          label="Pickup ends (Baku time) *"
          value={form.endAt}
          onChange={handleChange}
          error={fieldErrors.endAt}
        />
      </div>
      <p className="muted">Covers all {quantity} packages in this batch.</p>

      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Saving...' : pickupWindow ? 'Save window' : 'Add window'}
        </button>
        {isOpen && (
          <button
            type="button"
            className="btn btn--danger"
            disabled={saving}
            onClick={handleRemove}
          >
            Remove window
          </button>
        )}
      </div>
    </form>
  );
}
