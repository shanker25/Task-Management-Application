import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { CheckSquareIcon, LogOutIcon } from './Icons';

export function Navbar() {
  const { user, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    try {
      await logout();
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-brand">
          <span className="brand-badge">
            <CheckSquareIcon className="icon-sm" />
          </span>
          <span className="brand-name">TaskFlow</span>
        </div>

        {user && (
          <div className="navbar-user">
            <div className="user-meta">
              <span className="user-name">{user.name}</span>
              <span className="user-email">{user.email}</span>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleLogout}
              disabled={isLoggingOut}
            >
              <LogOutIcon className="icon-xs" />
              <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
