import { Icon } from './icons';

export default function Topbar({ section }: { section: string }) {
  return <header className="topbar"><div className="breadcrumbs">Pages&nbsp; / &nbsp;<b>{section}</b></div><div className="top-actions"><label className="searchbox"><Icon name="search" width={15} height={15}/><input placeholder="Rechercher…" aria-label="Rechercher"/></label><button className="icon-btn" aria-label="Notifications"><Icon name="bell" width={16} height={16}/><span className="dot"/></button><div className="avatar">FM</div></div></header>;
}
