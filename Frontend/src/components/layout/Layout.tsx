// Layout Component
import React from 'react';
import { clsx } from '@/utils';
import { useUIStore } from '@/store';

interface LayoutProps {
  children: React.ReactNode;
  sidebar?: React.ReactNode;
  header?: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children, sidebar, header }) => {
  const sidebarOpen = useUIStore((state) => state.sidebarOpen);

  return (
    <div className="layout">
      {header && <header className="layout-header">{header}</header>}
      <div className="layout-body">
        {sidebar && (
          <aside className={clsx('layout-sidebar', sidebarOpen && 'layout-sidebar--open')}>
            {sidebar}
          </aside>
        )}
        <main className="layout-main">{children}</main>
      </div>
    </div>
  );
};

