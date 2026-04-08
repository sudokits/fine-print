import {
  SYNTAX_THEME_OPTIONS,
  THEME_COLOR_FIELDS,
  THEME_FONT_FIELDS,
} from '../utils/themeUtils';

const FIELD_LABELS = {
  colorBackground: 'Background',
  colorSurface: 'Surface',
  colorCodeBlockBg: 'Code Block',
  colorDiagramBg: 'Diagram',
  colorTableHeaderBg: 'Table Header',
  colorTableRowEven: 'Table Row Even',
  colorText: 'Body Text',
  colorTextMuted: 'Muted Text',
  colorTextSubtle: 'Subtle Text',
  colorHeading: 'Heading Text',
  colorBorder: 'Border',
  colorAccent: 'Accent',
  colorLink: 'Link',
  colorCodeBg: 'Inline Code',
  fontSerif: 'Body Font',
  fontSans: 'UI Font',
  fontMono: 'Mono Font',
  fontSizeBody: 'Base Font Size',
  lineHeightBody: 'Base Line Height',
  readingWidth: 'Default Reading Width',
};

const normalizeColor = (value) => {
  return /^#[0-9a-f]{6}$/i.test(value) ? value : '#000000';
};

export const CustomThemeEditor = ({
  activeTheme,
  isCustomTheme,
  onDuplicateTheme,
  onUpdateCustomTheme,
  onRemoveCustomTheme,
}) => {
  if (!activeTheme) {
    return null;
  }

  if (!isCustomTheme) {
    return (
      <div className="custom-theme-editor">
        <p className="custom-theme-note">Duplicate this preset before editing individual values.</p>
        <button className="settings-inline-button" type="button" onClick={() => onDuplicateTheme(activeTheme)}>
          Duplicate Active Theme
        </button>
      </div>
    );
  }

  const patch = (field, value) => {
    onUpdateCustomTheme(activeTheme.id, { [field]: value });
  };

  return (
    <div className="custom-theme-editor">
      <div className="custom-theme-row">
        <label htmlFor="theme-name">Theme Name</label>
        <input
          id="theme-name"
          type="text"
          value={activeTheme.name}
          onChange={(event) => patch('name', event.target.value)}
        />
      </div>

      <div className="custom-theme-grid">
        {THEME_COLOR_FIELDS.map((field) => (
          <div className="custom-color-field" key={field}>
            <label>{FIELD_LABELS[field]}</label>
            <div className="custom-color-controls">
              <input
                type="color"
                value={normalizeColor(activeTheme[field])}
                onChange={(event) => patch(field, event.target.value)}
              />
              <input
                type="text"
                value={activeTheme[field]}
                onChange={(event) => patch(field, event.target.value)}
              />
            </div>
          </div>
        ))}
      </div>

      <div className="custom-theme-grid fonts">
        {THEME_FONT_FIELDS.map((field) => (
          <div className="custom-theme-row" key={field}>
            <label>{FIELD_LABELS[field]}</label>
            <input type="text" value={activeTheme[field]} onChange={(event) => patch(field, event.target.value)} />
            <div className="font-preview" style={{ fontFamily: activeTheme[field] }}>
              {activeTheme[field]}
            </div>
          </div>
        ))}
      </div>

      <div className="custom-theme-row two-col">
        <div>
          <label>Syntax Theme</label>
          <select
            value={activeTheme.syntaxTheme}
            onChange={(event) => patch('syntaxTheme', event.target.value)}
          >
            {SYNTAX_THEME_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label>{FIELD_LABELS.fontSizeBody}</label>
          <input
            type="text"
            value={activeTheme.fontSizeBody}
            onChange={(event) => patch('fontSizeBody', event.target.value)}
          />
        </div>

        <div>
          <label>{FIELD_LABELS.lineHeightBody}</label>
          <input
            type="text"
            value={activeTheme.lineHeightBody}
            onChange={(event) => patch('lineHeightBody', event.target.value)}
          />
        </div>

        <div>
          <label>{FIELD_LABELS.readingWidth}</label>
          <input
            type="text"
            value={activeTheme.readingWidth}
            onChange={(event) => patch('readingWidth', event.target.value)}
          />
        </div>
      </div>

      <button
        className="settings-inline-button danger"
        type="button"
        onClick={() => onRemoveCustomTheme(activeTheme.id)}
      >
        Delete Custom Theme
      </button>
    </div>
  );
};
