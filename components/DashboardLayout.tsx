import Sidebar from './Sidebar';
import Topbar from './Topbar';
import type { ReactNode } from 'react';

export default function DashboardLayout({ children, section }: { children: ReactNode; section: string }) {
  return <div className="app-shell"><Sidebar/><div className="main"><Topbar section={section}/>{children}</div></div>;
}
