import { useEffect, useRef, useState } from 'react';
import { FileText } from 'lucide-react';

export const DocumentSwitcher = ({
  documents,
  activeDocumentId,
  editorVisible,
  onSelectDocument,
  onCreateDocument,
  onRenameDocument,
  onDeleteDocument,
  canDelete,
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const safeDocuments = Array.isArray(documents) ? documents : [];

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!containerRef.current) {
        return;
      }

      if (!containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`document-switcher-float ${open ? 'open' : ''} ${editorVisible ? '' : 'offset-for-editor-toggle'}`}
    >
      <button
        className="document-switcher-button"
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Documents"
        aria-expanded={open}
        title="Documents"
      >
        <FileText size={16} />
      </button>

      {open ? (
        <div className="document-switcher-popover">
          <label htmlFor="document-switcher" className="document-switcher-label">
            Select Document
          </label>
          <select
            id="document-switcher"
            className="document-switcher-select"
            value={activeDocumentId}
            onChange={(event) => onSelectDocument(event.target.value)}
          >
            {safeDocuments.map((document, index) => (
              <option key={document.id} value={document.id}>
                {document.displayTitle || `Document ${index + 1}`}
              </option>
            ))}
          </select>

          <div className="document-switcher-actions">
            <button className="document-switcher-action" type="button" onClick={onCreateDocument}>
              New
            </button>
            <button className="document-switcher-action" type="button" onClick={onRenameDocument}>
              Rename
            </button>
            <button
              className="document-switcher-action danger"
              type="button"
              onClick={onDeleteDocument}
              disabled={!canDelete}
            >
              Remove
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
};
