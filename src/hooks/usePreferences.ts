import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

const THEME_KEY = 'observatorio.theme';
const OPTIONAL_BLOCKS_KEY = 'observatorio.optionalBlocks.v2';
const OPTIONAL_BLOCK_IDS = ['impulse', 'recovery', 'cycle'];

function readTheme(): Theme {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function readOptionalBlocks(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(OPTIONAL_BLOCKS_KEY) || 'null');
    return Array.isArray(saved) ? saved.filter((id: string) => OPTIONAL_BLOCK_IDS.includes(id)) : [];
  } catch {
    return [];
  }
}

/** Preferências de interface. Ficam fora do diário e nunca entram no backup. */
export function usePreferences() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  const [optionalBlocks, setOptionalBlocks] = useState<string[]>(readOptionalBlocks);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // A preferência pode não ser persistida neste navegador.
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(OPTIONAL_BLOCKS_KEY, JSON.stringify(optionalBlocks));
    } catch {
      // A preferência permanece nesta sessão.
    }
  }, [optionalBlocks]);

  return { theme, setTheme, optionalBlocks, setOptionalBlocks };
}
