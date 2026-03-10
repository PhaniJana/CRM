export const getStoredUser = () => {
  try {
    const raw = localStorage.getItem('crm_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

export const getUserRole = () => getStoredUser()?.role || null;

export const getDefaultPathForRole = (role) => {
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'agent') return '/agent/dashboard';
  return '/signin';
};

export const clearAuth = () => {
  localStorage.removeItem('crm_token');
  localStorage.removeItem('crm_user');
};
