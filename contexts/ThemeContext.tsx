
import React from 'react';

type Theme = 'light' | 'dark';
type Language = 'ja' | 'ko';

interface ThemeContextProps {
  theme: Theme;
  toggleTheme: () => void;
  language: Language;
  setLanguage: (language: Language) => void;
}

export const ThemeContext = React.createContext<ThemeContextProps>({
  theme: 'light',
  toggleTheme: () => {},
  language: 'ja',
  setLanguage: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setTheme] = React.useState<Theme>('light');
  const [language, setLanguageState] = React.useState<Language>('ja');

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const setLanguage = (nextLanguage: Language) => {
    setLanguageState(nextLanguage);
    try {
      localStorage.setItem('eqo-language', nextLanguage);
    } catch {}
  };

  React.useEffect(() => {
    try {
      const savedLanguage = localStorage.getItem('eqo-language');
      if (savedLanguage === 'ja' || savedLanguage === 'ko') setLanguageState(savedLanguage);
    } catch {}
  }, []);

  React.useEffect(() => {
    document.body.className = theme;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, language, setLanguage }}>
      {children}
    </ThemeContext.Provider>
  );
};
