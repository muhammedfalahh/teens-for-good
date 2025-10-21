import React, { useMemo } from 'react';
import type { User } from '../types';
import { StarIcon, Logo } from './Icons';
import CustomDropdown from './shared/CustomDropdown';

interface HeaderProps {
  currentUser: User | null;
  users: User[];
  onLogin: (userId: number) => void;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ currentUser, users, onLogin, onLogout }) => {

  const userOptions = useMemo(() => {
    const options: { label: string; value: string | number }[] = users.map(user => ({
      label: `${user.name} (${user.role})`,
      value: user.id
    }));

    if (currentUser) {
      options.push({ label: 'Log Out', value: 'logout' });
    }
    return options;
  }, [users, currentUser]);

  const handleSelection = (value: string | number) => {
    if (value === 'logout') {
      onLogout();
    } else {
      onLogin(Number(value));
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white/70 backdrop-blur-xl shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-3">
             <Logo className="w-10 h-10" />
             <div className="flex-shrink-0 text-3xl font-bold text-[var(--primary-accent)] tracking-tighter hidden sm:block">
              Teens for Good
            </div>
          </div>
          <div className="flex items-center space-x-4">
            {currentUser && (
                <div className="flex items-center space-x-3">
                    <img className="h-10 w-10 rounded-full border-2 border-white shadow-md" src={currentUser.profile_photo_url} alt={currentUser.name} />
                    <span className="font-semibold text-lg hidden sm:block">{currentUser.name}</span>
                    <div className="flex items-center bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full font-bold text-sm shadow-sm">
                        <StarIcon className="w-4 h-4 mr-1.5" />
                        {currentUser.points}
                    </div>
                </div>
            )}
            <div className="relative w-48">
              <CustomDropdown
                options={userOptions}
                value={currentUser ? currentUser.id : null}
                onChange={handleSelection}
                placeholder="Switch User"
                className="py-2 !rounded-full !bg-gray-100/50"
              />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;