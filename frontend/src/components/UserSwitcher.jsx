import { useMemo } from 'react';
import { useUser } from '../hooks/useUser';
import { getUserDisplayName, isProviderUser } from '../utils/format';

export function UserSwitcher() {
  const { users, currentUserId, selectUser, loadingUsers } = useUser();

  const { providers, customers } = useMemo(() => {
    const providerList = [];
    const customerList = [];

    users.forEach((user) => {
      if (isProviderUser(user)) {
        providerList.push(user);
      } else {
        customerList.push(user);
      }
    });

    return { providers: providerList, customers: customerList };
  }, [users]);

  if (loadingUsers && users.length === 0) {
    return (
      <span className="switcher-status" aria-live="polite">
        Loading accounts...
      </span>
    );
  }

  return (
    <label className="user-switcher">
      <span className="sr-only">Active user account</span>
      <select
        aria-label="Active user account"
        value={currentUserId}
        onChange={(event) => selectUser(event.target.value)}
        disabled={users.length === 0}
      >
        {providers.length > 0 && (
          <optgroup label="Businesses (Provider + Customer)">
            {providers.map((user) => (
              <option key={user.id} value={user.id}>
                {getUserDisplayName(user)} ({user.id})
              </option>
            ))}
          </optgroup>
        )}
        {customers.length > 0 && (
          <optgroup label="Customers">
            {customers.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name} ({user.id})
              </option>
            ))}
          </optgroup>
        )}
      </select>
    </label>
  );
}
