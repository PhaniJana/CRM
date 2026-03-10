import { useNavigate } from 'react-router-dom';
import { clearAuth, getStoredUser } from '../utils/auth';

const Navbar = () => {
  const navigate = useNavigate();
  const user = getStoredUser() || {};
  const today = new Date().toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const handleLogout = () => {
    clearAuth();
    navigate('/signin', { replace: true });
  };

  return (
    <header className="mb-4 rounded-xl bg-white px-4 py-3 shadow">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-800">Lead Management Dashboard</h2>
        <div className="flex items-center gap-3">
          <p className="text-sm text-slate-500">{user.name ? `Hi, ${user.name}` : ''}</p>
          <p className="rounded bg-blue-100 px-2 py-1 text-xs font-semibold text-blue-700">
            {(user.role || 'user').toUpperCase()}
          </p>
          <p className="text-sm text-slate-500">{today}</p>
          <button
            onClick={handleLogout}
            className="rounded bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
