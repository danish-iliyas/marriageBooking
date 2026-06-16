import { useAuth } from '../context/AuthContext';
import { Menu } from 'lucide-react';

export default function Header({ title, onMenuToggle }) {
  const { user } = useAuth();

  const initials = user?.name
    ? user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2)
    : 'A';

  return (
    <header className="header">
      <div className="header__left">
        <button className="header__menu-btn" onClick={onMenuToggle}>
          <Menu size={20} />
        </button>
        <h1 className="header__title">{title}</h1>
      </div>

      <div className="header__right">
        <div className="header__user">
          <div className="header__avatar">{initials}</div>
          <div>
            <div className="header__user-name">{user?.name || 'Admin'}</div>
            <div className="header__user-role">Administrator</div>
          </div>
        </div>
      </div>
    </header>
  );
}
