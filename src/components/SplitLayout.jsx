import { useEffect, useRef, useState } from 'react';
import { ChevronLeft } from 'lucide-react';

const MIN_SPLIT = 0.2;
const MAX_SPLIT = 0.8;

const clampRatio = (value) => Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, value));

export const SplitLayout = ({
  editorVisible,
  splitRatio,
  onSplitRatioChange,
  onToggleEditor,
  left,
  right,
}) => {
  const containerRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const safeRatio = clampRatio(splitRatio);

  useEffect(() => {
    if (!isDragging) {
      return undefined;
    }

    const handleMove = (event) => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const rect = container.getBoundingClientRect();
      const pointerX = 'touches' in event ? event.touches[0].clientX : event.clientX;
      const nextRatio = (pointerX - rect.left) / rect.width;
      onSplitRatioChange(clampRatio(nextRatio));
    };

    const stopDragging = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', stopDragging);
    window.addEventListener('touchmove', handleMove, { passive: true });
    window.addEventListener('touchend', stopDragging);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', stopDragging);
      window.removeEventListener('touchmove', handleMove);
      window.removeEventListener('touchend', stopDragging);
    };
  }, [isDragging, onSplitRatioChange]);

  const beginDragging = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  return (
    <div
      ref={containerRef}
      className={`split-layout ${editorVisible ? 'editor-open' : 'editor-collapsed'} ${
        isDragging ? 'is-dragging' : ''
      }`}
    >
      <section className="split-left" style={{ flexBasis: editorVisible ? `${safeRatio * 100}%` : '0%' }}>
        <button
          className="editor-collapse-button"
          type="button"
          onClick={onToggleEditor}
          aria-label="Collapse editor"
          title="Collapse editor"
        >
          <ChevronLeft size={16} strokeWidth={2} />
        </button>
        {left}
      </section>

      {editorVisible ? (
        <div
          className="split-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="Resize editor and renderer"
          onMouseDown={beginDragging}
          onTouchStart={beginDragging}
        />
      ) : null}

      <section className="split-right">{right}</section>
    </div>
  );
};
