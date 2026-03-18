import { Fragment } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Transition } from '@headlessui/react';
import {
  BellIcon,
  MagnifyingGlassIcon,
  SunIcon,
  MoonIcon,
  UserCircleIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';
import { useAuth } from '../../store/AuthContext';
import { useTheme } from '../../store/ThemeContext';

function getPageTitle(pathname: string): string {
  if (pathname === '/') return 'Dashboard';
  if (pathname.startsWith('/workflows')) return 'Workflows';
  if (pathname.startsWith('/executions')) return 'Executions';
  if (pathname.startsWith('/analytics')) return 'Analytics';
  if (pathname.startsWith('/team')) return 'Team';
  if (pathname.startsWith('/settings')) return 'Settings';
  return 'Dashboard';
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const pageTitle = getPageTitle(location.pathname);

  return (
    <header className="sticky top-0 z-30 flex h-16 flex-shrink-0 items-center justify-between gap-4 border-b border-white/20 bg-white/40 px-6 backdrop-blur-xl shadow-sm dark:border-slate-700/30 dark:bg-slate-900/50 sm:px-8">
      {/* Page title */}
      <div className="flex min-w-0 flex-1 items-center">
        <h1 className="truncate text-lg font-semibold text-slate-900 dark:text-white">
          {pageTitle}
        </h1>
      </div>

      {/* Search */}
      <div className="hidden flex-1 items-center justify-center px-4 md:flex">
        <div className="relative w-full max-w-md">
          <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            placeholder="Search..."
            className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-all duration-200 focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/20"
          />
        </div>
      </div>

      {/* Right */}
      <div className="flex flex-1 items-center justify-end gap-1">
        <button
          type="button"
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
        </button>
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-colors duration-200 hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Notifications"
        >
          <BellIcon className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-indigo-500" />
        </button>

        <Menu as="div" className="relative ml-2">
          <Menu.Button className="flex items-center gap-3 rounded-xl border border-transparent py-1.5 pl-1 pr-2 transition-all duration-200 hover:bg-slate-100 dark:hover:bg-slate-800">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 shadow-md text-sm font-medium text-white">
              {user?.name?.charAt(0) ?? 'D'}
            </div>
            <div className="hidden text-left sm:block">
              <p className="text-sm font-medium text-slate-900 dark:text-white">
                {user?.name ?? 'Demo User'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {user?.role ?? 'Admin'}
              </p>
            </div>
          </Menu.Button>
          <Transition
            as={Fragment}
            enter="transition ease-out duration-200"
            enterFrom="opacity-0 translate-y-1"
            enterTo="opacity-100 translate-y-0"
            leave="transition ease-in duration-150"
            leaveFrom="opacity-100 translate-y-0"
            leaveTo="opacity-0 translate-y-1"
          >
            <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl border border-slate-200 bg-white py-1 shadow-lg focus:outline-none dark:border-slate-800 dark:bg-slate-900">
              <div className="border-b border-slate-200 px-4 py-3 dark:border-slate-800">
                <p className="text-sm font-medium text-slate-900 dark:text-white">
                  {user?.name ?? 'Demo User'}
                </p>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                  {user?.email ?? 'demo@example.com'}
                </p>
              </div>
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/settings"
                    className={`flex items-center gap-2 px-4 py-2 text-sm ${
                      active ? 'bg-slate-50 dark:bg-slate-800' : ''
                    } text-slate-700 dark:text-slate-300`}
                  >
                    <UserCircleIcon className="h-4 w-4" />
                    Account
                  </Link>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <Link
                    to="/settings"
                    className={`flex items-center gap-2 px-4 py-2 text-sm ${
                      active ? 'bg-slate-50 dark:bg-slate-800' : ''
                    } text-slate-700 dark:text-slate-300`}
                  >
                    <Cog6ToothIcon className="h-4 w-4" />
                    Settings
                  </Link>
                )}
              </Menu.Item>
              <Menu.Item>
                {({ active }) => (
                  <button
                    type="button"
                    onClick={logout}
                    className={`flex w-full items-center gap-2 px-4 py-2 text-left text-sm ${
                      active ? 'bg-slate-50 dark:bg-slate-800' : ''
                    } text-slate-700 dark:text-slate-300`}
                  >
                    <ArrowRightOnRectangleIcon className="h-4 w-4" />
                    Sign out
                  </button>
                )}
              </Menu.Item>
            </Menu.Items>
          </Transition>
        </Menu>
      </div>
    </header>
  );
}
