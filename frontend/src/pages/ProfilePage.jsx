import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, resolveAssetUrl } from '../api/client';
import { useUser } from '../hooks/useUser';
import { formatDate } from '../utils/format';
import './ProfilePage.css';

function isValidAvatarUrl(value) {
  if (!value) return true;
  if (/^\/images\/[^?#]+$/.test(value)) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getInitials(name) {
  return (name || '?')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

function buildInitialValues(user) {
  const attrs = user.attributes || {};
  return {
    name: user.name || '',
    avatarUrl: user.avatarUrl || '',
    bio: user.bio || '',
    location: user.location || '',
    businessName: attrs.businessName || '',
    businessAddress: attrs.businessAddress || '',
    businessType: attrs.businessType || '',
    openingHours: attrs.openingHours || '',
  };
}

function ProfileForm({ user, isProvider, onSaved }) {
  const [form, setForm] = useState(() => buildInitialValues(user));
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [savedMessage, setSavedMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSavedMessage('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    const trimmedName = form.name.trim();
    const trimmedAvatar = form.avatarUrl.trim();

    if (!trimmedName) {
      errors.name = 'Name is required.';
    } else if (trimmedName.length > 120) {
      errors.name = 'Name must be 120 characters or fewer.';
    }

    if (trimmedAvatar && !isValidAvatarUrl(trimmedAvatar)) {
      errors.avatarUrl = 'Use an http(s) URL or a backend /images/... path.';
    }

    if (form.bio.length > 2000) {
      errors.bio = 'Bio must be 2000 characters or fewer.';
    }
    if (form.location.length > 2000) {
      errors.location = 'Location must be 2000 characters or fewer.';
    }

    return errors;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const errors = validate();
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setErrorMessage('');
      return;
    }

    setSaving(true);
    setErrorMessage('');
    setSavedMessage('');
    setFieldErrors({});

    const payload = {
      name: form.name.trim(),
      avatarUrl: form.avatarUrl.trim() || null,
      bio: form.bio.trim(),
      location: form.location.trim(),
    };

    if (isProvider) {
      payload.attributes = {
        businessName: form.businessName.trim(),
        businessAddress: form.businessAddress.trim(),
        businessType: form.businessType.trim(),
        openingHours: form.openingHours.trim(),
      };
    }

    try {
      await apiRequest('/users/me', {
        method: 'PATCH',
        userId: user.id,
        body: payload,
      });
      setSavedMessage('Profile updated.');
      onSaved();
    } catch (err) {
      if (err.details && typeof err.details === 'object') {
        setFieldErrors(err.details);
      }
      setErrorMessage(err.message || 'Could not update profile.');
    } finally {
      setSaving(false);
    }
  };

  const previewAvatar = form.avatarUrl.trim();

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      <div className="profile-identity">
        <div className="profile-avatar">
          {previewAvatar && isValidAvatarUrl(previewAvatar) ? (
            <img src={resolveAssetUrl(previewAvatar)} alt={form.name || user.name} />
          ) : (
            <span>{getInitials(form.name || user.name)}</span>
          )}
        </div>
        <div>
          <p className="profile-identity__name">{user.name}</p>
          <p className="muted">
            {user.id}
            {user.email ? ` | ${user.email}` : ''}
            {user.createdAt ? ` | Joined ${formatDate(user.createdAt)}` : ''}
          </p>
        </div>
      </div>

      {errorMessage && (
        <p className="form-alert form-alert--error" role="alert">
          {errorMessage}
        </p>
      )}
      {savedMessage && (
        <p className="form-alert form-alert--success" role="status">
          {savedMessage}
        </p>
      )}

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="profile-name">Full name *</label>
          <input
            id="profile-name"
            name="name"
            type="text"
            value={form.name}
            onChange={handleChange}
            maxLength={120}
            required
          />
          {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="profile-location">Location</label>
          <input
            id="profile-location"
            name="location"
            type="text"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g. Baku"
          />
          {fieldErrors.location && (
            <span className="field-error">{fieldErrors.location}</span>
          )}
        </div>

        <div className="form-field form-field--full">
          <label htmlFor="profile-avatar">Avatar URL</label>
          <input
            id="profile-avatar"
            name="avatarUrl"
            type="text"
            value={form.avatarUrl}
            onChange={handleChange}
            placeholder="/images/food-rescue.svg or https://..."
          />
          {fieldErrors.avatarUrl && (
            <span className="field-error">{fieldErrors.avatarUrl}</span>
          )}
        </div>

        <div className="form-field form-field--full">
          <label htmlFor="profile-bio">Bio</label>
          <textarea
            id="profile-bio"
            name="bio"
            rows={3}
            value={form.bio}
            onChange={handleChange}
            placeholder="Tell others a little about yourself or your store."
          />
          {fieldErrors.bio && <span className="field-error">{fieldErrors.bio}</span>}
        </div>
      </div>

      {isProvider && (
        <fieldset className="form-fieldset">
          <legend>Business details</legend>
          <div className="form-grid">
            <div className="form-field">
              <label htmlFor="profile-business-name">Business name</label>
              <input
                id="profile-business-name"
                name="businessName"
                type="text"
                value={form.businessName}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="profile-business-type">Business type</label>
              <input
                id="profile-business-type"
                name="businessType"
                type="text"
                value={form.businessType}
                onChange={handleChange}
                placeholder="e.g. Bakery, Cafe and market"
              />
            </div>

            <div className="form-field">
              <label htmlFor="profile-business-address">Business address</label>
              <input
                id="profile-business-address"
                name="businessAddress"
                type="text"
                value={form.businessAddress}
                onChange={handleChange}
              />
            </div>

            <div className="form-field">
              <label htmlFor="profile-opening-hours">Opening hours</label>
              <input
                id="profile-opening-hours"
                name="openingHours"
                type="text"
                value={form.openingHours}
                onChange={handleChange}
                placeholder="e.g. 09:00-18:00"
              />
            </div>
          </div>
        </fieldset>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Saving...' : 'Save changes'}
        </button>
        <button
          type="button"
          className="btn btn--secondary"
          disabled={saving}
          onClick={() => {
            setForm(buildInitialValues(user));
            setFieldErrors({});
            setErrorMessage('');
            setSavedMessage('');
          }}
        >
          Reset
        </button>
      </div>
    </form>
  );
}

export function ProfilePage() {
  const { currentUser, isProvider, reloadUsers, refreshCurrentUser } = useUser();

  if (!currentUser) {
    return (
      <section className="status-card" role="status">
        <p>Select an account to view and edit your profile.</p>
      </section>
    );
  }

  return (
    <section className="page-card">
      <div className="profile-header">
        <div>
          <h1>My Profile</h1>
          <p className="muted">Update your personal and business profile details.</p>
        </div>
        <Link to={`/users/${currentUser.id}`} className="btn btn--secondary">
          View public profile
        </Link>
      </div>

      {/* Remount form when switching accounts so inputs never keep stale values. */}
      <ProfileForm
        key={currentUser.id}
        user={currentUser}
        isProvider={isProvider}
        onSaved={() => {
          reloadUsers();
          refreshCurrentUser();
        }}
      />
    </section>
  );
}
