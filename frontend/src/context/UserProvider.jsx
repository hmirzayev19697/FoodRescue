import { useCallback, useMemo, useState } from 'react';
import { apiRequest, fetchAllPages } from '../api/client';
import { useAsync } from '../hooks/useAsync';
import { isProviderUser } from '../utils/format';
import { UserContext } from './userContext';

const ACTIVE_USER_KEY = 'foodrescue:activeUserId';

function readStoredUserId() {
  try {
    return window.localStorage.getItem(ACTIVE_USER_KEY) || '';
  } catch {
    return '';
  }
}

function saveStoredUserId(userId) {
  try {
    if (userId) {
      window.localStorage.setItem(ACTIVE_USER_KEY, userId);
    } else {
      window.localStorage.removeItem(ACTIVE_USER_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browser contexts.
  }
}

export function UserProvider({ children }) {
  const [selectedUserId, setSelectedUserId] = useState(readStoredUserId);

  const loadUsers = useCallback(
    (signal) => fetchAllPages('/users', { signal }),
    [],
  );

  const {
    data: fetchedUsers,
    loading: loadingUsers,
    error: usersError,
    refetch: reloadUsers,
  } = useAsync(loadUsers, { initialData: [] });

  const users = useMemo(() => fetchedUsers || [], [fetchedUsers]);

  // Fall back to the first seeded account if stored ID is missing or no longer valid.
  const currentUserId = useMemo(() => {
    if (users.length === 0) return '';
    const match = users.find((user) => user.id === selectedUserId);
    return match ? match.id : users[0].id;
  }, [users, selectedUserId]);

  const loadCurrentUser = useCallback(
    async (signal) => {
      const response = await apiRequest('/users/me', {
        userId: currentUserId,
        signal,
      });
      return response.data;
    },
    [currentUserId],
  );

  const {
    data: meProfile,
    loading: loadingCurrentUser,
    error: currentUserError,
    refetch: refreshCurrentUser,
  } = useAsync(loadCurrentUser, {
    enabled: Boolean(currentUserId),
    initialData: null,
  });

  const currentUser = useMemo(() => {
    if (!currentUserId) return null;
    if (meProfile && meProfile.id === currentUserId) return meProfile;
    return users.find((user) => user.id === currentUserId) || null;
  }, [currentUserId, meProfile, users]);

  const selectUser = useCallback((userId) => {
    setSelectedUserId(userId);
    saveStoredUserId(userId);
  }, []);

  const isProvider = isProviderUser(currentUser);

  const value = useMemo(
    () => ({
      users,
      currentUser,
      currentUserId,
      selectUser,
      isProvider,
      loadingUsers,
      loadingCurrentUser,
      error: usersError || currentUserError,
      reloadUsers,
      refreshCurrentUser,
    }),
    [
      users,
      currentUser,
      currentUserId,
      selectUser,
      isProvider,
      loadingUsers,
      loadingCurrentUser,
      usersError,
      currentUserError,
      reloadUsers,
      refreshCurrentUser,
    ],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}
