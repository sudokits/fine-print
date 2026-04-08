const countWords = (text) => {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
};

export const EditorPanel = ({ value, onChange }) => {
  const words = countWords(value);
  const characters = value.length;

  return (
    <div className="editor-panel">
      <textarea
        className="editor-textarea"
        aria-label="Markdown editor"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        spellCheck="false"
      />
      <div className="editor-meta">{words} words · {characters} chars</div>
    </div>
  );
};
