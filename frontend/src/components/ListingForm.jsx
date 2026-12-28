import { useState } from 'react';
import { FormField } from './FormField';
import '../pages/ProfilePage.css';
import '../pages/ProviderListings.css';

function buildInitialValues(listing, defaultLocation) {
  if (!listing) {
    return {
      title: '',
      description: '',
      categoryId: '',
      originalPrice: '',
      price: '',
      quantity: '1',
      pickupLocation: defaultLocation || '',
      dietaryTags: '',
      allergens: '',
      image: '/images/food-rescue.svg',
    };
  }

  const attrs = listing.attributes;
  return {
    title: listing.title,
    description: listing.description,
    categoryId: listing.categoryId,
    originalPrice: (attrs.originalPrice / 100).toFixed(2),
    price: (listing.price / 100).toFixed(2),
    quantity: String(listing.quantity),
    pickupLocation: attrs.pickupLocation,
    dietaryTags: attrs.dietaryTags.join(', '),
    allergens: attrs.allergens.join(', '),
    image: listing.images[0] || '',
  };
}

function parseAzn(value) {
  const text = value.trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  return Math.round(Number(text) * 100);
}

// The backend rejects duplicates and matches tags exactly, so keep them unique and lowercase.
function parseTags(value) {
  const tags = value
    .split(',')
    .map((tag) => tag.trim().toLowerCase())
    .filter(Boolean);
  return [...new Set(tags)];
}

function isValidImage(value) {
  if (/^\/images\/[^?#]+$/.test(value)) return true;
  return /^https?:\/\//i.test(value) && URL.canParse(value);
}

function validate(form) {
  const errors = {};
  const title = form.title.trim();
  const price = parseAzn(form.price);
  const originalPrice = parseAzn(form.originalPrice);
  const quantity = Number(form.quantity);

  if (title.length < 3 || title.length > 120) {
    errors.title = 'Title must be 3 to 120 characters.';
  }
  if (!form.description.trim()) {
    errors.description = 'Description is required.';
  }
  if (!form.categoryId) {
    errors.categoryId = 'Choose a category.';
  }
  if (originalPrice === null) {
    errors.originalPrice = 'Enter an amount in AZN, for example 8.50.';
  }
  if (price === null) {
    errors.price = 'Enter an amount in AZN, for example 5.00.';
  } else if (originalPrice !== null && price >= originalPrice) {
    errors.price = 'Discounted price must be lower than the original price.';
  }
  if (!Number.isInteger(quantity) || quantity < 1) {
    errors.quantity = 'Quantity must be a whole number of at least 1.';
  }
  if (!form.pickupLocation.trim()) {
    errors.pickupLocation = 'Pickup location is required.';
  }
  if (form.image.trim() && !isValidImage(form.image.trim())) {
    errors.image = 'Use an http(s) URL or a backend /images/... path.';
  }

  return errors;
}

function buildPayload(form) {
  return {
    title: form.title.trim(),
    description: form.description.trim(),
    categoryId: form.categoryId,
    price: parseAzn(form.price),
    quantity: Number(form.quantity),
    images: form.image.trim() ? [form.image.trim()] : [],
    attributes: {
      originalPrice: parseAzn(form.originalPrice),
      pickupLocation: form.pickupLocation.trim(),
      dietaryTags: parseTags(form.dietaryTags),
      allergens: parseTags(form.allergens),
    },
  };
}

export function ListingForm({
  listing,
  categories,
  defaultLocation,
  submitLabel,
  onSubmit,
}) {
  const [form, setForm] = useState(() =>
    buildInitialValues(listing, defaultLocation),
  );
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (saving) return;

    const errors = validate(form);
    setFieldErrors(errors);
    setErrorMessage('');
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      await onSubmit(buildPayload(form));
    } catch (err) {
      setFieldErrors(err.details || {});
      setErrorMessage(err.message || 'Could not save the batch.');
    } finally {
      setSaving(false);
    }
  };

  const fieldProps = (name) => ({
    id: `listing-${name}`,
    name,
    value: form[name],
    onChange: handleChange,
    error: fieldErrors[name],
  });

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      {errorMessage && (
        <p className="form-alert form-alert--error" role="alert">
          {errorMessage}
        </p>
      )}

      <div className="form-grid">
        <FormField {...fieldProps('title')} label="Title *" maxLength={120} />
        <FormField {...fieldProps('categoryId')} as="select" label="Category *">
          <option value="">Choose a category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </FormField>
        <FormField
          {...fieldProps('description')}
          as="textarea"
          label="Description *"
          rows={3}
          maxLength={2000}
          full
        />
        <FormField
          {...fieldProps('originalPrice')}
          label="Original price (AZN) *"
          inputMode="decimal"
        />
        <FormField
          {...fieldProps('price')}
          label="Discounted price (AZN) *"
          inputMode="decimal"
        />
        <FormField
          {...fieldProps('quantity')}
          type="number"
          min={1}
          step={1}
          label="Packages in this batch *"
        />
        <FormField
          {...fieldProps('pickupLocation')}
          label="Pickup location *"
          maxLength={2000}
        />
        <FormField
          {...fieldProps('dietaryTags')}
          label="Dietary tags (comma separated)"
        />
        <FormField
          {...fieldProps('allergens')}
          label="Allergens (comma separated)"
        />
        <FormField {...fieldProps('image')} label="Image URL" full />
      </div>

      <div className="form-actions">
        <button type="submit" className="btn btn--primary" disabled={saving}>
          {saving ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
