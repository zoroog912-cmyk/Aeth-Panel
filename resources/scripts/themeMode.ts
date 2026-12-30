import { useCallback, useEffect, useState } from 'react';
import updateAccountTheme from '@/api/account/updateAccountTheme';
import { SiteSettings } from '@/state/settings';

export type ThemeMode = 'light' | 'dark';

export interface ThemePreset {
    id: string;
    name: string;
    description?: string;
    mode: ThemeMode;
    icon?: string;
    adminIcon?: string;
    swatches?: string[];
    themeColor?: string;
}

const STORAGE_KEY = 'aeth-theme';
const CHANGE_EVENT = 'aeth:theme-change';

const FALLBACK_THEMES: ThemePreset[] = [
    {
        id: 'light',
        name: 'White',
        description: 'Bright, clean workspace',
        mode: 'light',
        icon: 'sun',
        swatches: ['#f2f7ff', '#ffffff', '#2563eb'],
        themeColor: '#f2f7ff',
    },
    {
        id: 'dark',
        name: 'Dark',
        description: 'Deep navy, easy on the eyes',
        mode: 'dark',
        icon: 'moon',
        swatches: ['#050c18', '#0c2446', '#3b82f6'],
        themeColor: '#050c18',
    },
];

interface ThemeWindow extends Window {
    PterodactylUser?: {
        theme?: string;
        [key: string]: unknown;
    };
    SiteConfiguration?: SiteSettings;
}

export const isThemeMode = (value: unknown): value is ThemeMode => value === 'light' || value === 'dark';

const isThemeMeta = (value: unknown): value is ThemePreset => {
    if (!value || typeof value !== 'object') {
        return false;
    }

    const preset = value as Partial<ThemePreset>;

    return typeof preset.id === 'string' && preset.id.length > 0 && (preset.mode === 'light' || preset.mode === 'dark');
};

export const getEnabledThemes = (): ThemePreset[] => {
    const configured = (window as ThemeWindow).SiteConfiguration?.themes?.enabled;

    if (Array.isArray(configured)) {
        const valid = configured.filter(isThemeMeta);
        if (valid.length >= 2) {
            return valid.slice(0, 2);
        }
        if (valid.length === 1) {
            const fallback = FALLBACK_THEMES.find((theme) => theme.id !== valid[0].id);
            return fallback ? [valid[0], fallback] : [...FALLBACK_THEMES];
        }
    }

    return [...FALLBACK_THEMES];
};

export const getDefaultThemeId = (): string => {
    const configured = (window as ThemeWindow).SiteConfiguration?.themes?.default;
    const enabled = getEnabledThemes();

    if (typeof configured === 'string' && enabled.some((theme) => theme.id === configured)) {
        return configured;
    }

    return enabled[0]?.id ?? 'light';
};

const findTheme = (id: unknown): ThemePreset | null => {
    if (typeof id !== 'string') {
        return null;
    }

    return getEnabledThemes().find((theme) => theme.id === id) ?? null;
};

export const resolveThemeId = (id: unknown): string => findTheme(id)?.id ?? getDefaultThemeId();

const readStoredTheme = (): string | null => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        return findTheme(stored)?.id ?? null;
    } catch {
        return null;
    }
};

const applyThemeMode = (themeId: unknown): string => {
    const preset = findTheme(themeId) ?? findTheme(getDefaultThemeId()) ?? getEnabledThemes()[0];
    const id = preset ? preset.id : getDefaultThemeId();

    document.documentElement.setAttribute('data-theme', id);
    if (preset) {
        document.documentElement.style.colorScheme = preset.mode;
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta && preset?.themeColor) {
        meta.setAttribute('content', preset.themeColor);
    }

    return id;
};

export const getThemeMode = (): string => {
    const attribute = document.documentElement.getAttribute('data-theme');
    if (findTheme(attribute)) {
        return resolveThemeId(attribute);
    }

    const userTheme = (window as ThemeWindow).PterodactylUser?.theme;
    if (findTheme(userTheme)) {
        return resolveThemeId(userTheme);
    }

    return resolveThemeId(readStoredTheme());
};

export const setThemeMode = (theme: string, persist = true): void => {
    if (!findTheme(theme)) {
        return;
    }

    const resolved = applyThemeMode(theme);

    try {
        localStorage.setItem(STORAGE_KEY, resolved);
    } catch {
        // Ignore storage errors (e.g. private browsing restrictions).
    }

    const win = window as ThemeWindow;
    if (win.PterodactylUser) {
        win.PterodactylUser.theme = resolved;
    }

    window.dispatchEvent(new CustomEvent<string>(CHANGE_EVENT, { detail: resolved }));

    if (persist && win.PterodactylUser) {
        updateAccountTheme(resolved).catch((error) => {
            console.error('Failed to save theme preference to account.', error);
        });
    }
};

export const initThemeMode = (accountTheme?: string | null): void => {
    const account = findTheme(accountTheme)?.id ?? null;
    const resolved = applyThemeMode(account ?? readStoredTheme());

    try {
        localStorage.setItem(STORAGE_KEY, resolved);
    } catch {
        // Ignore storage errors.
    }
};

export const useThemeMode = () => {
    const [theme, setThemeState] = useState<string>(() => getThemeMode());

    useEffect(() => {
        const onChange = (event: Event) => {
            const detail = (event as CustomEvent<string>).detail;
            setThemeState(findTheme(detail) ? resolveThemeId(detail) : getThemeMode());
        };

        const onStorage = (event: StorageEvent) => {
            if (event.key === STORAGE_KEY && findTheme(event.newValue)) {
                const resolved = applyThemeMode(event.newValue);
                setThemeState(resolved);
            }
        };

        window.addEventListener(CHANGE_EVENT, onChange);
        window.addEventListener('storage', onStorage);

        return () => {
            window.removeEventListener(CHANGE_EVENT, onChange);
            window.removeEventListener('storage', onStorage);
        };
    }, []);

    const setTheme = useCallback((next: string) => setThemeMode(next), []);
    const toggleTheme = useCallback(() => {
        const enabled = getEnabledThemes();
        const current = getThemeMode();
        const next = enabled.find((preset) => preset.id !== current) ?? enabled[0];

        if (next) {
            setThemeMode(next.id);
        }
    }, []);

    return { theme, setTheme, toggleTheme, themes: getEnabledThemes(), defaultTheme: getDefaultThemeId() };
};
