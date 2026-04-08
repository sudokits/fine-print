export const THEME_FIELDS = [
  'id',
  'name',
  'mode',
  'colorBackground',
  'colorSurface',
  'colorCodeBlockBg',
  'colorDiagramBg',
  'colorTableHeaderBg',
  'colorTableRowEven',
  'colorText',
  'colorTextMuted',
  'colorTextSubtle',
  'colorHeading',
  'colorBorder',
  'colorAccent',
  'colorLink',
  'colorCodeBg',
  'syntaxTheme',
  'fontSerif',
  'fontSans',
  'fontMono',
  'fontSizeBody',
  'lineHeightBody',
  'readingWidth',
];

export const THEME_COLOR_FIELDS = [
  'colorBackground',
  'colorSurface',
  'colorCodeBlockBg',
  'colorDiagramBg',
  'colorTableHeaderBg',
  'colorTableRowEven',
  'colorText',
  'colorTextMuted',
  'colorTextSubtle',
  'colorHeading',
  'colorBorder',
  'colorAccent',
  'colorLink',
  'colorCodeBg',
];

export const THEME_FONT_FIELDS = ['fontSerif', 'fontSans', 'fontMono'];

export const SYNTAX_THEME_OPTIONS = [
  { value: 'github', label: 'GitHub Light' },
  { value: 'papercolor-light', label: 'Papercolor Light' },
  { value: 'atom-one-dark', label: 'Atom One Dark' },
  { value: 'night-owl', label: 'Night Owl' },
];

export const isThemeShapeValid = (theme) => {
  if (!theme || typeof theme !== 'object') {
    return false;
  }

  if (!['light', 'dark'].includes(theme.mode)) {
    return false;
  }

  const hasRequiredFields = THEME_FIELDS.every((field) => typeof theme[field] === 'string');
  if (!hasRequiredFields) {
    return false;
  }

  if (theme.fontHeading !== undefined && typeof theme.fontHeading !== 'string') {
    return false;
  }

  if (theme.lineHeightHeading !== undefined && typeof theme.lineHeightHeading !== 'string') {
    return false;
  }

  return true;
};

export const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .trim();

export const createUniqueThemeId = (name, existingIds) => {
  const base = slugify(name) || 'custom-theme';

  if (!existingIds.has(base)) {
    return base;
  }

  let counter = 2;
  while (existingIds.has(`${base}-${counter}`)) {
    counter += 1;
  }

  return `${base}-${counter}`;
};

export const toCssVarMap = (theme, settings) => {
  const fontSizeBody = settings?.fontSize ? `${settings.fontSize}px` : theme.fontSizeBody;
  const lineHeightBody = settings?.lineHeight ? String(settings.lineHeight) : theme.lineHeightBody;
  const lineHeightHeading = settings?.headingLineHeight
    ? String(settings.headingLineHeight)
    : theme.lineHeightHeading || '1.24';
  const readingWidth = settings?.readingWidth ? `${settings.readingWidth}ch` : theme.readingWidth;
  const fontHeading = theme.fontHeading || theme.fontSerif;

  return {
    '--space-unit': '1rem',
    '--color-background': theme.colorBackground,
    '--color-surface': theme.colorSurface,
    '--color-code-block-bg': theme.colorCodeBlockBg,
    '--color-diagram-bg': theme.colorDiagramBg,
    '--color-table-header-bg': theme.colorTableHeaderBg,
    '--color-table-row-even': theme.colorTableRowEven,
    '--color-text': theme.colorText,
    '--color-text-muted': theme.colorTextMuted,
    '--color-text-subtle': theme.colorTextSubtle,
    '--color-heading': theme.colorHeading,
    '--color-border': theme.colorBorder,
    '--color-accent': theme.colorAccent,
    '--color-link': theme.colorLink,
    '--color-code-bg': theme.colorCodeBg,
    '--font-serif': theme.fontSerif,
    '--font-heading': fontHeading,
    '--font-sans': theme.fontSans,
    '--font-mono': theme.fontMono,
    '--font-size-body': fontSizeBody,
    '--line-height-body': lineHeightBody,
    '--line-height-heading': lineHeightHeading,
    '--reading-width': readingWidth,
  };
};

export const exportThemeAsJson = (theme) => JSON.stringify(theme, null, 2);

export const parseThemeFromJson = (raw) => {
  const parsed = JSON.parse(raw);

  if (!isThemeShapeValid(parsed)) {
    throw new Error('Theme JSON does not match the required schema.');
  }

  return parsed;
};
