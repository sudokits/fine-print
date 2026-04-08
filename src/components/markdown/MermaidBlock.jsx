import { useEffect, useMemo, useState } from 'react';

const createMermaidId = () => `mermaid-${Math.random().toString(36).slice(2, 10)}`;

export const MermaidBlock = ({ chart, mode }) => {
  const [svgMarkup, setSvgMarkup] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const renderId = useMemo(createMermaidId, []);

  useEffect(() => {
    let cancelled = false;
    setSvgMarkup('');
    setErrorMessage('');

    const renderDiagram = async () => {
      try {
        const mermaidModule = await import('mermaid');
        const mermaid = mermaidModule.default ?? mermaidModule;

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'loose',
          theme: mode === 'dark' ? 'dark' : 'default',
        });

        const { svg } = await mermaid.render(renderId, chart);

        if (!cancelled) {
          setSvgMarkup(svg);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMessage(error?.message ?? 'Unable to render diagram.');
        }
      }
    };

    renderDiagram();

    return () => {
      cancelled = true;
    };
  }, [chart, mode, renderId]);

  if (errorMessage) {
    return (
      <div className="mermaid-wrapper">
        <pre className="mermaid-error">{errorMessage}</pre>
      </div>
    );
  }

  return (
    <div className="mermaid-wrapper">
      {svgMarkup ? (
        <div className="mermaid-content" dangerouslySetInnerHTML={{ __html: svgMarkup }} />
      ) : (
        <div className="mermaid-loading">Rendering diagram...</div>
      )}
    </div>
  );
};
