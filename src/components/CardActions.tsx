import { toBlob } from 'html-to-image';
import { useState, type RefObject } from 'react';
import { type WakeLockStatus } from './useWakeLock';

interface Props {
  cardRef: RefObject<HTMLElement | null>;
  fileName: string;
  title: string;
  wakeLock: WakeLockStatus;
}

/** Save the recipe card as an image, print it, and show whether the screen will stay on. */
export function CardActions({ cardRef, fileName, title, wakeLock }: Props) {
  const [message, setMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function saveImage() {
    const card = cardRef.current;
    if (!card) return;
    setSaving(true);
    setMessage(null);
    card.classList.add('capturing');
    try {
      const background = getComputedStyle(document.body).backgroundColor;
      const blob = await toBlob(card, { pixelRatio: 2, backgroundColor: background, cacheBust: true });
      if (!blob) throw new Error('No image');
      const file = new File([blob], `${fileName}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        // On phones this opens the share sheet, with "Save Image" to keep it in Photos.
        await navigator.share({ files: [file], title });
        setMessage('Shared. Choose “Save Image” to keep it in your photos.');
      } else {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = file.name;
        link.click();
        URL.revokeObjectURL(url);
        setMessage(`Saved as ${file.name}.`);
      }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') setMessage(null);
      else setMessage('We couldn’t save the image. Try taking a screenshot instead.');
    } finally {
      card.classList.remove('capturing');
      setSaving(false);
    }
  }

  return (
    <div className="card-actions no-capture">
      <div className="actions">
        <button type="button" className="button" onClick={saveImage} disabled={saving}>
          {saving ? 'Saving…' : 'Save as image'}
        </button>
        <button type="button" className="button button--secondary" onClick={() => window.print()}>
          Print
        </button>
      </div>
      <p className="hint" role="status" aria-live="polite">
        {message ??
          (wakeLock === 'on'
            ? 'Your screen will stay on while this card is open.'
            : wakeLock === 'unsupported'
              ? 'Your browser may let the screen turn off. Tap it now and then to keep it awake.'
              : '')}
      </p>
    </div>
  );
}

/** A notes box that also appears on the saved image and when printed. */
export function CardNotes({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  return (
    <section aria-labelledby={`${id}-heading`} className="card-notes">
      <h2 id={`${id}-heading`}>Notes for next time</h2>
      <div className="no-capture">
        <label htmlFor={id} className="hint">
          What worked in your air fryer? This goes on your saved card.
        </label>
        <textarea id={id} rows={3} value={value} onChange={(e) => onChange(e.target.value)} />
      </div>
      <p className="notes-print">{value.trim() || ' '}</p>
    </section>
  );
}
