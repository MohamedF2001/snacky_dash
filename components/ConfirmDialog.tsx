'use client';

type ConfirmDialogProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Supprimer',
  busy = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-dialog-title">
      <div className="modal">
        <button
          type="button"
          className="modal-close"
          disabled={busy}
          onClick={onCancel}
          aria-label="Fermer"
        >
          ×
        </button>
        <h2 id="confirm-dialog-title">{title}</h2>
        <p>{description}</p>
        <div className="confirm-actions">
          <button type="button" className="button" disabled={busy} onClick={onCancel}>
            Annuler
          </button>
          <button type="button" className="button danger" disabled={busy} onClick={onConfirm}>
            {busy && <span className="spinner" aria-hidden="true" />}
            {busy ? 'Suppression…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
