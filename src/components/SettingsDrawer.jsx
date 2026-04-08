import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { CustomThemeEditor } from './CustomThemeEditor';
import { ThemeSwitcher } from './ThemeSwitcher';
import { exportThemeAsJson, parseThemeFromJson } from '../utils/themeUtils';

const sliderValue = (label, value, suffix = '') => `${label}: ${value}${suffix}`;

const FONT_FIELD_CONFIG = [
  { field: 'fontSerif', label: 'Body Text Font', categories: ['serif', 'sans-serif'] },
  { field: 'fontHeading', label: 'Heading Font', categories: ['serif', 'sans-serif'] },
  { field: 'fontSans', label: 'UI Font', categories: ['sans-serif'] },
  { field: 'fontMono', label: 'Code Font', categories: ['monospace'] },
];

const BASE_FONT_OPTIONS = {
  fontSerif: [
    '"Computer Modern Serif", serif',
    '"Lora", Georgia, serif',
    '"Merriweather", Georgia, serif',
    '"Source Serif 4", Georgia, serif',
    'Georgia, serif',
    '"Times New Roman", serif',
  ],
  fontHeading: [
    '"Computer Modern Serif", serif',
    '"Lora", Georgia, serif',
    '"Merriweather", Georgia, serif',
    '"Source Serif 4", Georgia, serif',
    'Georgia, serif',
    '"Times New Roman", serif',
  ],
  fontSans: [
    '"DM Sans", "Segoe UI", sans-serif',
    '"Inter", "Segoe UI", sans-serif',
    'Geist, "Inter", "Segoe UI", sans-serif',
    '"Segoe UI", sans-serif',
    'system-ui, -apple-system, sans-serif',
  ],
  fontMono: [
    '"JetBrains Mono", "SFMono-Regular", monospace',
    '"Fira Code", "SFMono-Regular", monospace',
    '"Geist Mono", "JetBrains Mono", "SFMono-Regular", monospace',
    '"SFMono-Regular", Menlo, Monaco, monospace',
  ],
};

const GOOGLE_FONT_CATEGORIES = [
  { value: 'serif', label: 'Serif' },
  { value: 'sans-serif', label: 'Sans Serif' },
  { value: 'monospace', label: 'Monospace' },
];

const toGoogleFontCssValue = (font) => `"${font.family}", ${font.category}`;

export const SettingsDrawer = ({
  open,
  onClose,
  themes,
  activeTheme,
  activeThemeId,
  isCustomTheme,
  onThemeSelect,
  onDuplicateTheme,
  onUpdateCustomTheme,
  onRemoveCustomTheme,
  onImportTheme,
  onThemeOverrideChange,
  onClearThemeOverrides,
  googleFonts,
  onAddGoogleFont,
  onRemoveGoogleFont,
  settings,
  onUpdateSettings,
}) => {
  const [showEditor, setShowEditor] = useState(false);
  const [themeJsonText, setThemeJsonText] = useState('');
  const [importError, setImportError] = useState('');
  const [googleFontFamily, setGoogleFontFamily] = useState('');
  const [googleFontCategory, setGoogleFontCategory] = useState('serif');
  const [googleFontError, setGoogleFontError] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const normalizedGoogleFonts = useMemo(() => {
    return Array.isArray(googleFonts) ? googleFonts : [];
  }, [googleFonts]);

  const fontOptionsByField = useMemo(() => {
    const options = {};

    FONT_FIELD_CONFIG.forEach(({ field, categories }) => {
      const base = BASE_FONT_OPTIONS[field] ?? [];
      const fromGoogle = normalizedGoogleFonts
        .filter((font) => categories.includes(font.category))
        .map((font) => toGoogleFontCssValue(font));

      options[field] = [...new Set([...base, ...fromGoogle])];
    });

    return options;
  }, [normalizedGoogleFonts]);

  const updateSetting = (field, value) => {
    onUpdateSettings((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const toggleSetting = (field) => {
    updateSetting(field, !settings[field]);
  };

  const updateFontFamily = (field, value) => {
    onThemeOverrideChange(field, value);
  };

  const getFontValue = (field) => {
    if (field === 'fontHeading') {
      return activeTheme.fontHeading || activeTheme.fontSerif;
    }

    return activeTheme[field] || '';
  };

  const addGoogleFont = () => {
    const family = googleFontFamily.trim();
    if (!family) {
      setGoogleFontError('Enter a font family name first.');
      return;
    }

    const alreadyExists = normalizedGoogleFonts.some(
      (font) => font.family.toLowerCase() === family.toLowerCase(),
    );

    if (alreadyExists) {
      setGoogleFontError('That font is already added.');
      return;
    }

    onAddGoogleFont({
      family,
      category: googleFontCategory,
    });

    setGoogleFontFamily('');
    setGoogleFontError('');
  };

  const exportTheme = () => {
    setThemeJsonText(exportThemeAsJson(activeTheme));
    setImportError('');
  };

  const importTheme = () => {
    try {
      const parsed = parseThemeFromJson(themeJsonText.trim());
      onImportTheme(parsed);
      setImportError('');
    } catch (error) {
      setImportError(error?.message ?? 'Unable to import JSON.');
    }
  };

  if (!mounted) {
    return null;
  }

  return createPortal(
    <>
      <div className={`settings-backdrop ${open ? 'open' : ''}`} onClick={onClose} aria-hidden={!open} />
      <aside className={`settings-drawer ${open ? 'open' : ''}`} aria-hidden={!open}>
        <header className="settings-header">
          <h2>Settings</h2>
          <button className="settings-close" type="button" onClick={onClose} aria-label="Close settings">
            <X size={16} />
          </button>
        </header>

        <section className="settings-section">
          <h3>Theme Selector</h3>
          <ThemeSwitcher themes={themes} activeThemeId={activeThemeId} onSelect={onThemeSelect} />
          <button className="settings-inline-button" type="button" onClick={() => setShowEditor((prev) => !prev)}>
            {showEditor ? 'Hide Editor' : 'Edit / Duplicate'}
          </button>
          {showEditor ? (
            <CustomThemeEditor
              activeTheme={activeTheme}
              isCustomTheme={isCustomTheme}
              onDuplicateTheme={onDuplicateTheme}
              onUpdateCustomTheme={onUpdateCustomTheme}
              onRemoveCustomTheme={onRemoveCustomTheme}
            />
          ) : null}
        </section>

        <section className="settings-section">
          <h3>Typography</h3>
          <label className="settings-slider-label" htmlFor="font-size-slider">
            {sliderValue('Body Font Size', settings.fontSize, 'px')}
          </label>
          <input
            id="font-size-slider"
            type="range"
            min="14"
            max="22"
            step="1"
            value={settings.fontSize}
            onChange={(event) => updateSetting('fontSize', Number(event.target.value))}
          />

          <label className="settings-slider-label" htmlFor="reading-width-slider">
            {sliderValue('Reading Width', settings.readingWidth, 'ch')}
          </label>
          <input
            id="reading-width-slider"
            type="range"
            min="52"
            max="120"
            step="1"
            value={settings.readingWidth}
            onChange={(event) => updateSetting('readingWidth', Number(event.target.value))}
          />

          <label className="settings-slider-label" htmlFor="line-height-slider">
            {sliderValue('Line Height', settings.lineHeight.toFixed(2))}
          </label>
          <input
            id="line-height-slider"
            type="range"
            min="1.0"
            max="2.5"
            step="0.05"
            value={settings.lineHeight}
            onChange={(event) => updateSetting('lineHeight', Number(event.target.value))}
          />

          <label className="settings-slider-label" htmlFor="heading-line-height-slider">
            {sliderValue('Heading Line Height', settings.headingLineHeight.toFixed(2))}
          </label>
          <input
            id="heading-line-height-slider"
            type="range"
            min="1"
            max="2.5"
            step="0.02"
            value={settings.headingLineHeight}
            onChange={(event) => updateSetting('headingLineHeight', Number(event.target.value))}
          />
        </section>

        <section className="settings-section">
          <h3>Google Fonts</h3>
          <p className="settings-note">Add Google fonts here to make them available in font selection controls.</p>
          <div className="google-font-form">
            <input
              type="text"
              value={googleFontFamily}
              placeholder="e.g. EB Garamond"
              onChange={(event) => setGoogleFontFamily(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  addGoogleFont();
                }
              }}
            />
            <select
              value={googleFontCategory}
              onChange={(event) => setGoogleFontCategory(event.target.value)}
            >
              {GOOGLE_FONT_CATEGORIES.map((category) => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </select>
            <button className="settings-inline-button" type="button" onClick={addGoogleFont}>
              Add Font
            </button>
          </div>
          {googleFontError ? <p className="settings-error">{googleFontError}</p> : null}
          {normalizedGoogleFonts.length ? (
            <div className="google-font-list">
              {normalizedGoogleFonts.map((font) => (
                <div className="google-font-item" key={font.family}>
                  <div className="google-font-meta">
                    <div>{font.family}</div>
                    <div className="google-font-category">{font.category}</div>
                  </div>
                  <div className="font-preview-inline" style={{ fontFamily: toGoogleFontCssValue(font) }}>
                    The quick brown fox
                  </div>
                  <button
                    className="settings-inline-button danger"
                    type="button"
                    onClick={() => onRemoveGoogleFont(font.family)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="settings-note">No custom Google fonts added yet.</p>
          )}
        </section>

        <section className="settings-section">
          <h3>Font Families</h3>
          {FONT_FIELD_CONFIG.map(({ field, label }) => {
            const options = fontOptionsByField[field] ?? [];
            const fontValue = getFontValue(field);
            const presetValue = options.includes(fontValue) ? fontValue : '';

            return (
              <div className="font-control" key={field}>
                <label className="font-control-label" htmlFor={`${field}-preset`}>
                  {label}
                </label>
                <select
                  id={`${field}-preset`}
                  value={presetValue}
                  onChange={(event) => {
                    if (event.target.value) {
                      updateFontFamily(field, event.target.value);
                    }
                  }}
                >
                  <option value="">Custom value…</option>
                  {options.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={fontValue}
                  onChange={(event) => updateFontFamily(field, event.target.value)}
                />
                <div className="font-preview-inline" style={{ fontFamily: fontValue }}>
                  {fontValue}
                </div>
              </div>
            );
          })}
          <button className="settings-inline-button" type="button" onClick={onClearThemeOverrides}>
            Reset Active Theme Overrides
          </button>
        </section>

        <section className="settings-section">
          <h3>Reading Mode</h3>
          <div className="settings-toggle-row">
            <span>Show word count</span>
            <button
              className={`settings-toggle ${settings.wordCount ? 'on' : ''}`}
              type="button"
              role="switch"
              aria-checked={settings.wordCount}
              onClick={() => toggleSetting('wordCount')}
            >
              <span />
            </button>
          </div>
          <div className="settings-toggle-row">
            <span>Focus mode</span>
            <button
              className={`settings-toggle ${settings.focusMode ? 'on' : ''}`}
              type="button"
              role="switch"
              aria-checked={settings.focusMode}
              onClick={() => toggleSetting('focusMode')}
            >
              <span />
            </button>
          </div>
        </section>

        <section className="settings-section">
          <h3>Import / Export Theme</h3>
          <textarea
            className="theme-json-input"
            value={themeJsonText}
            onChange={(event) => setThemeJsonText(event.target.value)}
            placeholder="Paste or export a theme JSON object"
          />
          {importError ? <p className="settings-error">{importError}</p> : null}
          <div className="settings-button-row">
            <button className="settings-inline-button" type="button" onClick={exportTheme}>
              Export Active
            </button>
            <button className="settings-inline-button" type="button" onClick={importTheme}>
              Import JSON
            </button>
          </div>
        </section>
      </aside>
    </>,
    document.body,
  );
};
