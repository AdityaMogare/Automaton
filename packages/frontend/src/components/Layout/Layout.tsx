import React from 'react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex h-screen w-full min-w-0 bg-slate-50 dark:bg-slate-950">
      {children}
    </div>
  );
};

export default Layout; 