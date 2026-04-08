export const ThemeSwitcher = ({ themes, activeThemeId, onSelect }) => {
  return (
    <div className="theme-switcher-row" role="listbox" aria-label="Theme selector">
      {themes.map((theme) => {
        const isActive = theme.id === activeThemeId;

        return (
          <button
            key={theme.id}
            className={`theme-swatch ${isActive ? 'active' : ''}`}
            type="button"
            onClick={() => onSelect(theme.id)}
            role="option"
            aria-selected={isActive}
            title={theme.name}
          >
            <span
              className="theme-swatch-circle"
              style={{
                backgroundColor: theme.colorBackground,
                borderColor: theme.colorAccent,
              }}
            >
              <span
                className="theme-swatch-core"
                style={{
                  backgroundColor: theme.colorText,
                }}
              />
            </span>
            <span className="theme-swatch-name">{theme.name}</span>
          </button>
        );
      })}
    </div>
  );
};
