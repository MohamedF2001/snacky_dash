import type { ReactNode } from 'react';

export default function PageHeading({ title, subtitle, action }: { title: string; subtitle: string; action?: ReactNode }) {
  return <div className="welcome-row"><div><div className="eyebrow">MARDI 13 OCTOBRE 2026</div><h1 className="page-title">{title}</h1><p className="page-subtitle">{subtitle}</p></div>{action}</div>;
}
