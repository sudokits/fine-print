import { useEffect, useMemo, useState } from 'react';
import { PanelLeftOpen, Settings } from 'lucide-react';
import { useTheme } from '../hooks/useTheme';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { defaultMarkdown } from '../utils/defaultMarkdown';
import { useThemeContext } from '../themes/ThemeContext';
import { DocumentSwitcher } from './DocumentSwitcher';
import { EditorPanel } from './EditorPanel';
import { RendererPanel } from './RendererPanel';
import { SettingsDrawer } from './SettingsDrawer';
import { SplitLayout } from './SplitLayout';

const defaultSettings = {
  fontSize: 17,
  readingWidth: 68,
  lineHeight: 1.75,
  headingLineHeight: 1.24,
  wordCount: false,
  focusMode: false,
};

const clampRatio = (ratio) => Math.min(0.8, Math.max(0.2, ratio));
const validFontCategories = ['serif', 'sans-serif', 'monospace'];

const normalizeGoogleFonts = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => {
      if (typeof item === 'string') {
        const family = item.trim();
        if (!family) {
          return null;
        }

        return { family, category: 'serif' };
      }

      if (!item || typeof item !== 'object' || typeof item.family !== 'string') {
        return null;
      }

      const family = item.family.trim();
      if (!family) {
        return null;
      }

      const category = validFontCategories.includes(item.category) ? item.category : 'serif';
      return { family, category };
    })
    .filter(Boolean);
};

const createGoogleFontHref = (family) => {
  const encodedFamily = encodeURIComponent(family.trim()).replace(/%20/g, '+');
  return `https://fonts.googleapis.com/css2?family=${encodedFamily}:wght@400;500;600;700&display=swap`;
};

const createDocumentId = () => `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
const defaultDocTitlePattern = /^Document\s+\d+$/i;

const deriveTitleFromContent = (content) => {
  const lines = String(content || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (!lines.length) {
    return '';
  }

  const firstLine = lines[0];
  const headingMatch = firstLine.match(/^#{1,6}\s+(.*)$/);
  const raw = headingMatch ? headingMatch[1] : firstLine;
  const clean = raw.replace(/[*_`~[\]]/g, '').trim();

  if (!clean) {
    return '';
  }

  if (clean.length <= 72) {
    return clean;
  }

  return `${clean.slice(0, 69).trimEnd()}...`;
};

const getDocumentDisplayTitle = (document, index) => {
  if (!document) {
    return `Document ${index + 1}`;
  }

  if (document.isTitleCustom && typeof document.title === 'string' && document.title.trim()) {
    return document.title.trim();
  }

  const auto = deriveTitleFromContent(document.content);
  if (auto) {
    return auto;
  }

  if (typeof document.title === 'string' && document.title.trim() && !defaultDocTitlePattern.test(document.title)) {
    return document.title.trim();
  }

  return `Document ${index + 1}`;
};

const normalizeDocuments = (value) => {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item, index) => {
      if (!item || typeof item !== 'object') {
        return null;
      }

      const id = typeof item.id === 'string' && item.id.trim() ? item.id : `doc-${index + 1}`;
      const title = typeof item.title === 'string' ? item.title.trim() : '';
      const content = typeof item.content === 'string' ? item.content : '';
      const isTitleCustom =
        typeof item.isTitleCustom === 'boolean'
          ? item.isTitleCustom
          : Boolean(title && !defaultDocTitlePattern.test(title));

      return { id, title, content, isTitleCustom };
    })
    .filter(Boolean);
};

export const App = () => {
  const [, setLegacyContent] = useLocalStorage('md_content', defaultMarkdown);
  const [documentsState, setDocumentsState] = useLocalStorage('md_documents', []);
  const [activeDocumentId, setActiveDocumentId] = useLocalStorage('md_active_document', '');
  const [settingsState, setSettingsState] = useLocalStorage('md_settings', defaultSettings);
  const [editorVisible, setEditorVisible] = useLocalStorage('md_editor_visible', true);
  const [storedRatio, setStoredRatio] = useLocalStorage('md_split_ratio', 0.5);
  const [googleFontsState, setGoogleFontsState] = useLocalStorage('md_google_fonts', []);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isReady, setIsReady] = useState(false);

  const {
    activeTheme,
    allThemes,
    isCustomTheme,
    setTheme,
    themeId,
    updateThemeOverride,
    clearThemeOverrides,
    duplicateTheme,
    updateCustomTheme,
    removeCustomTheme,
    importTheme,
  } = useThemeContext();

  const settings = useMemo(() => ({ ...defaultSettings, ...settingsState }), [settingsState]);
  const googleFonts = useMemo(() => normalizeGoogleFonts(googleFontsState), [googleFontsState]);
  const documents = useMemo(() => normalizeDocuments(documentsState), [documentsState]);
  const documentsWithTitles = useMemo(
    () =>
      documents.map((document, index) => ({
        ...document,
        displayTitle: getDocumentDisplayTitle(document, index),
      })),
    [documents],
  );
  const splitRatio = Number.isFinite(storedRatio) ? clampRatio(storedRatio) : 0.5;

  const activeDocument = useMemo(() => {
    return documentsWithTitles.find((document) => document.id === activeDocumentId) ?? documentsWithTitles[0] ?? null;
  }, [activeDocumentId, documentsWithTitles]);
  const content = activeDocument?.content ?? '';

  useTheme(activeTheme, settings);

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => setIsReady(true));
    return () => window.cancelAnimationFrame(raf);
  }, []);

  useEffect(() => {
    if (documents.length > 0) {
      return;
    }

    const legacyContent = window.localStorage.getItem('md_content');
    const initialDocument = {
      id: createDocumentId(),
      title: '',
      content: typeof legacyContent === 'string' ? legacyContent : defaultMarkdown,
      isTitleCustom: false,
    };

    setDocumentsState([initialDocument]);
    setActiveDocumentId(initialDocument.id);
  }, [documents.length, setActiveDocumentId, setDocumentsState]);

  useEffect(() => {
    if (!activeDocument) {
      return;
    }

    setLegacyContent(activeDocument.content);
  }, [activeDocument, setLegacyContent]);

  useEffect(() => {
    if (!documents.length) {
      return;
    }

    const hasActive = documents.some((document) => document.id === activeDocumentId);
    if (!hasActive) {
      setActiveDocumentId(documents[0].id);
    }
  }, [activeDocumentId, documents, setActiveDocumentId]);

  useEffect(() => {
    const links = document.querySelectorAll('link[data-fine-print-google-font="true"]');
    links.forEach((link) => link.remove());

    googleFonts.forEach((font) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = createGoogleFontHref(font.family);
      link.setAttribute('data-fine-print-google-font', 'true');
      link.setAttribute('data-font-family', font.family);
      document.head.appendChild(link);
    });

    return () => {
      const currentLinks = document.querySelectorAll('link[data-fine-print-google-font="true"]');
      currentLinks.forEach((link) => link.remove());
    };
  }, [googleFonts]);

  const toggleEditor = () => {
    setEditorVisible((prev) => !prev);
  };

  const setSplitRatio = (ratio) => {
    setStoredRatio(clampRatio(ratio));
  };

  const updateSettings = (updater) => {
    setSettingsState((prev) => {
      const safePrev = { ...defaultSettings, ...prev };
      const next = typeof updater === 'function' ? updater(safePrev) : updater;
      return { ...defaultSettings, ...next };
    });
  };

  const addGoogleFont = (font) => {
    if (!font?.family) {
      return;
    }

    const family = font.family.trim();
    if (!family) {
      return;
    }

    const category = validFontCategories.includes(font.category) ? font.category : 'serif';

    setGoogleFontsState((prev) => {
      const normalized = normalizeGoogleFonts(prev);
      const exists = normalized.some((item) => item.family.toLowerCase() === family.toLowerCase());

      if (exists) {
        return normalized;
      }

      return [...normalized, { family, category }];
    });
  };

  const removeGoogleFont = (familyToRemove) => {
    setGoogleFontsState((prev) =>
      normalizeGoogleFonts(prev).filter(
        (font) => font.family.toLowerCase() !== String(familyToRemove).toLowerCase(),
      ),
    );
  };

  const updateActiveDocumentContent = (nextContent) => {
    if (!activeDocument) {
      return;
    }

    setDocumentsState((prev) =>
      normalizeDocuments(prev).map((document) =>
        document.id === activeDocument.id
          ? {
              ...document,
              content: nextContent,
            }
          : document,
      ),
    );
  };

  const createDocument = () => {
    const nextDocument = {
      id: createDocumentId(),
      title: '',
      content: '',
      isTitleCustom: false,
    };

    setDocumentsState((prev) => [...normalizeDocuments(prev), nextDocument]);
    setActiveDocumentId(nextDocument.id);
  };

  const renameDocument = (documentId, title) => {
    const normalizedTitle = String(title || '').trim();

    setDocumentsState((prev) =>
      normalizeDocuments(prev).map((document) =>
        document.id === documentId
          ? {
              ...document,
              title: normalizedTitle,
              isTitleCustom: Boolean(normalizedTitle),
            }
          : document,
      ),
    );
  };

  const removeDocument = (documentId) => {
    if (documents.length <= 1) {
      return;
    }

    const currentIndex = documents.findIndex((document) => document.id === documentId);
    const nextDocuments = documents.filter((document) => document.id !== documentId);

    setDocumentsState(nextDocuments);

    if (activeDocumentId === documentId) {
      const fallbackIndex = Math.max(currentIndex - 1, 0);
      const fallbackDocument = nextDocuments[fallbackIndex] ?? nextDocuments[0];
      if (fallbackDocument) {
        setActiveDocumentId(fallbackDocument.id);
      }
    }
  };

  const renameCurrentDocument = () => {
    if (!activeDocument) {
      return;
    }

    const seedTitle = activeDocument.isTitleCustom
      ? activeDocument.title
      : activeDocument.displayTitle || '';
    const nextTitle = window.prompt(
      'Document name (leave blank to use automatic title from first heading/line):',
      seedTitle,
    );

    if (nextTitle === null) {
      return;
    }

    renameDocument(activeDocument.id, nextTitle);
  };

  const removeCurrentDocument = () => {
    if (documents.length <= 1 || !activeDocument) {
      return;
    }

    const confirmed = window.confirm('Delete the current document?');
    if (confirmed) {
      removeDocument(activeDocument.id);
    }
  };

  return (
    <div className={`app-shell ${isReady ? 'app-ready' : ''} ${settings.focusMode ? 'focus-mode' : ''}`}>
      <DocumentSwitcher
        documents={documentsWithTitles}
        activeDocumentId={activeDocument?.id ?? ''}
        editorVisible={editorVisible}
        onSelectDocument={setActiveDocumentId}
        onCreateDocument={createDocument}
        onRenameDocument={renameCurrentDocument}
        onDeleteDocument={removeCurrentDocument}
        canDelete={documents.length > 1 && Boolean(activeDocument)}
      />

      <SplitLayout
        editorVisible={editorVisible}
        splitRatio={splitRatio}
        onSplitRatioChange={setSplitRatio}
        onToggleEditor={toggleEditor}
        left={<EditorPanel value={content} onChange={updateActiveDocumentContent} />}
        right={
          <RendererPanel
            content={content}
            showWordCount={settings.wordCount}
            syntaxTheme={activeTheme.syntaxTheme}
            themeMode={activeTheme.mode}
          />
        }
      />

      {!editorVisible ? (
        <button
          className="floating-editor-toggle"
          type="button"
          onClick={toggleEditor}
          aria-label="Show editor"
          title="Show editor"
        >
          <PanelLeftOpen size={16} />
        </button>
      ) : null}

      <button
        className="settings-gear-button"
        type="button"
        onClick={() => setSettingsOpen(true)}
        aria-label="Open settings"
        title="Open settings"
      >
        <Settings size={16} />
      </button>

      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        themes={allThemes}
        activeTheme={activeTheme}
        activeThemeId={themeId}
        isCustomTheme={isCustomTheme}
        onThemeSelect={setTheme}
        onDuplicateTheme={duplicateTheme}
        onUpdateCustomTheme={updateCustomTheme}
        onRemoveCustomTheme={removeCustomTheme}
        onImportTheme={importTheme}
        onThemeOverrideChange={updateThemeOverride}
        onClearThemeOverrides={clearThemeOverrides}
        googleFonts={googleFonts}
        onAddGoogleFont={addGoogleFont}
        onRemoveGoogleFont={removeGoogleFont}
        settings={settings}
        onUpdateSettings={updateSettings}
      />
    </div>
  );
};
