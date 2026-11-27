const statusMap: Record<string, { label: string; tone: string }> = {
  delivered: { label: 'Livrée', tone: 'green' },
  ready: { label: 'Prête', tone: 'green' },
  preparing: { label: 'En préparation', tone: 'orange' },
  pending: { label: 'En attente', tone: 'blue' },
  cancelled: { label: 'Annulée', tone: 'red' },
  active: { label: 'Active', tone: 'green' },
  draft: { label: 'Brouillon', tone: 'gray' },
  inactive: { label: 'Inactive', tone: 'gray' },
  'en cours': { label: 'En cours', tone: 'orange' },
  'validé': { label: 'Validée', tone: 'blue' },
  'terminé': { label: 'Terminée', tone: 'green' },
};
export default function Status({ value }: { value: string }) {
  const item = statusMap[value] ?? { label: value, tone: 'gray' };
  return <span className={`status ${item.tone}`}>{item.label}</span>;
}
