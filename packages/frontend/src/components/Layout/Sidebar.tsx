import React from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  CogIcon,
  ChartBarIcon,
  PlayIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  UserGroupIcon,
  EyeIcon,
} from '@heroicons/react/24/outline';
import {
  HomeIcon as HomeIconSolid,
  ChartBarIcon as ChartBarIconSolid,
  PlayIcon as PlayIconSolid,
  DocumentTextIcon as DocumentTextIconSolid,
  Cog6ToothIcon as Cog6ToothIconSolid,
  UserGroupIcon as UserGroupIconSolid,
  EyeIcon as EyeIconSolid,
} from '@heroicons/react/24/solid';
import { SidebarItem } from '../../types';
import { useAuth } from '../../store/AuthContext';

const navItems: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'HomeIcon', path: '/' },
  { id: 'workflows', label: 'Workflows', icon: 'DocumentTextIcon', path: '/workflows' },
  { id: 'executions', label: 'Executions', icon: 'PlayIcon', path: '/executions' },
  { id: 'analytics', label: 'Analytics', icon: 'ChartBarIcon', path: '/analytics' },
  { id: 'sentinel', label: 'Sentinel', icon: 'EyeIcon', path: '/sentinel', badge: 'Demo' },
  { id: 'team', label: 'Team', icon: 'UserGroupIcon', path: '/team' },
  { id: 'settings', label: 'Settings', icon: 'Cog6ToothIcon', path: '/settings' },
];

const iconMap: Record<string, { outline: React.ComponentType<{ className?: string }>; solid: React.ComponentType<{ className?: string }> }> = {
  HomeIcon: { outline: HomeIcon, solid: HomeIconSolid },
  DocumentTextIcon: { outline: DocumentTextIcon, solid: DocumentTextIconSolid },
  PlayIcon: { outline: PlayIcon, solid: PlayIconSolid },
  ChartBarIcon: { outline: ChartBarIcon, solid: ChartBarIconSolid },
  UserGroupIcon: { outline: UserGroupIcon, solid: UserGroupIconSolid },
  Cog6ToothIcon: { outline: Cog6ToothIcon, solid: Cog6ToothIconSolid },
  EyeIcon: { outline: EyeIcon, solid: EyeIconSolid },
};

export default function Sidebar() {
  const { user } = useAuth();
  const location = useLocation();

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-64 flex-col border-r border-white/10 bg-slate-900/60 backdrop-blur-2xl shadow-2xl dark:bg-slate-950/60 text-white">
      {/* Logo - 16px from top/sides */}
      <div className="flex h-16 flex-shrink-0 items-center border-b border-slate-800 px-4">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-indigo-600 shadow-lg shadow-indigo-500/30">
            <span className="text-sm font-semibold text-white">A</span>
          </div>
          <span className="text-base font-semibold tracking-tight text-white">
            Automaton
          </span>
        </Link>
      </div>

      {/* Nav - 8px gap between items */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const isActive =
            item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);
          const icons = iconMap[item.icon] || { outline: CogIcon, solid: CogIcon };
          const Icon = isActive ? icons.solid : icons.outline;
          return (
            <NavLink
              key={item.id}
              to={item.path}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-300 ${
                isActive
                  ? 'bg-white/10 text-white shadow-inner border border-white/5'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 hover:translate-x-1'
              }`}
            >
              <Icon className="h-5 w-5 flex-shrink-0" />
              <span className="truncate">{item.label}</span>
              {item.badge != null && (
                <span className="ml-auto flex h-5 min-w-[20px] items-center justify-center rounded-full bg-red-500/90 px-1.5 text-xs font-medium text-white">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* User - 16px padding */}
    <div className="flex-shrink-0 border-t border-white/10 p-4">
        <div className="flex items-center gap-3 rounded-xl px-3 py-2 transition-all duration-300 hover:bg-white/5 cursor-pointer">
          <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-700 to-slate-800 shadow-inner border border-white/10">
            <span className="text-sm font-medium text-slate-200">
              {user?.name?.charAt(0) ?? 'D'}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {user?.name ?? 'Demo User'}
            </p>
            <p className="truncate text-xs text-slate-400">
              {user?.email ?? 'demo@example.com'}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
