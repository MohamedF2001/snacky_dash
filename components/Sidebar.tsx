'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Icon } from './icons';
import { adminLogout, apiRequest } from '../lib/api-client';
import { useRouter } from 'next/navigation';

const items = [
  { href: '/', label: 'Tableau de bord', icon: 'grid' },
  { href: '/categories', label: 'Catégories', icon: 'list' },
  { href: '/products', label: 'Produits', icon: 'box' },
  { href: '/orders', label: 'Commandes', icon: 'bag', count: '8' },
  { href: '/promotions', label: 'Promotions', icon: 'tag' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [profile, setProfile] = useState({ nom: 'Administrateur Snacky', email: '' });
  useEffect(() => { apiRequest<{ nom?: string; email?: string }>('/auth/profile').then(user => setProfile({ nom: user.nom || 'Administrateur Snacky', email: user.email || '' })).catch(() => undefined); }, []);
  async function logout() { await adminLogout(); router.replace('/login'); router.refresh(); }
  return <aside className="sidebar">
    <Link className="brand" href="/"><span className="brand-mark">S</span><span className="brand-name">snacky<small>RESTAURANT ADMIN</small></span></Link>
    <div className="nav-label">MENU PRINCIPAL</div>
    <nav className="nav-list">{items.map(item => <Link key={item.href} href={item.href} className={`nav-link ${pathname === item.href ? 'active' : ''}`}><span className="nav-icon"><Icon name={item.icon}/></span><span>{item.label}</span>{item.count && <span className="nav-count">{item.count}</span>}</Link>)}</nav>
    <div className="nav-label">OUTILS</div>
    <nav className="nav-list">
      <Link href="/settings" className={`nav-link ${pathname === '/settings' ? 'active' : ''}`}><span className="nav-icon"><Icon name="settings"/></span><span>Paramètres</span></Link>
    </nav>
    <div className="sidebar-bottom">
      <div className="help-card"><strong>Besoin d’aide ?</strong><p>Notre équipe est là pour vous accompagner.</p><a href="mailto:support@snacky.app">Contacter le support ↗</a></div>
      <div className="profile"><div className="avatar">{profile.nom.split(/\s+/).map(part=>part[0]).slice(0,2).join('').toUpperCase()}</div><div><strong>{profile.nom}</strong><small>{profile.email||'Administrateur'}</small></div><button className="dots logout-button" onClick={logout} aria-label="Se déconnecter" title="Se déconnecter">↪</button></div>
    </div>
  </aside>;
}
