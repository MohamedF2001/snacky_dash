import DashboardLayout from '../../components/DashboardLayout';
import type { ReactNode } from 'react';

export default function Layout({ children }: { children: ReactNode }) {
  return <DashboardLayout section="Administration">{children}</DashboardLayout>;
}
