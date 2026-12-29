import { useCallback, useEffect, useState } from 'react';
import updateAccountTheme from '@/api/account/updateAccountTheme';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'aeth-theme';
const CHANGE_EVENT = 'aeth:theme-change';

interface ThemeWindow extends Window {
    PterodactylUser?: {
        theme?: string;
        [key: string]: unknown;
    };
}

export const isThemeMode = (value: unknown): value is ThemeMode => value === 'light' || value === 'dark';

const readStoredTheme = (): ThemeMode | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        return isThemeMode(stored) ? stored : null;
    } catch {
        return null;
    }
};

const applyThemeMode = (theme: ThemeMode): void => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.style.colorScheme = theme;

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
        meta.setAttribute('content', theme === 'dark' ? '#050c18' : '#f4f8ff');
    }
};

export const getThemeMode = (): ThemeMode => {
    const attribute = document.documentElement.getAttribute('data-theme');
    if (isThemeMode(attribute)) {
        return attribute;
    }

    const userTheme = (window as ThemeWindow).PterodactylUser?.theme;
    if (isThemeMode(userTheme)) {
        return userTheme;
    }

    return readStoredTheme() || 'light';
};

export const setThemeMode = (theme: ThemeMode, persist = true): void => {
    if (!isThemeMode(theme)) {
        return;
    }

    applyThemeMode(theme);

    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Ignore storage errors (e.g. private browsing restrictions).
    }

    const win = window as ThemeWindow;
    if (win.PterodactylUser) {
        win.PterodactylUser.theme = theme;
    }

    window.dispatchEvent(new CustomEvent<ThemeMode>(CHANGE_EVENT, { detail: theme }));

    if (persist && win.PterodactylUser) {
        updateAccountTheme(theme).catch((error) => {
            console.error('Failed to save theme preference to account.', error);
        });
    }
};

export const initThemeMode = (accountTheme?: string | null): void => {
    const theme: ThemeMode = isThemeMode(accountTheme) ? accountTheme : readStoredTheme() || getThemeMode();

    applyThemeMode(theme);

    try {
        localStorage.setItem(STORAGE_KEY, theme);
    } catch {
        // Ignore storage errors.
    }
};

export const useThemeMode = () => {
    const [theme, setThemeState] = useState<ThemeMode>(() => getThemeMode());

    useEffect(() => {
        const onChange = (event: Event) => {
            const detail = (event as CustomEvent<ThemeMode>).detail;
            setThemeState(isThemeMode(detail) ? detail : getThemeMode());
        };

        const onStorage = (event: StorageEvent) => {
            if (event.key === STORAGE_KEY && isThemeMode(event.newValue)) {
                applyThemeMode(event.newValue);
                setThemeState(event.newValue);
            }
        };

        window.addEventListener(CHANGE_EVENT, onChange);
        window.addEventListener('storage', onStorage);

        return () => {
            window.removeEventListener(CHANGE_EVENT, onChange);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const setTheme = useCallback((next: ThemeMode) => setThemeMode(next), []);
    const toggleTheme = useCallback(() => setThemeMode(getThemeMode() === 'dark' ? 'light' : 'dark'), []);

    return { theme, setTheme, toggleTheme };
};
