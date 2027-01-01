import { action, Action } from 'easy-peasy';

export interface SiteTheme {
    id: string;
    name: string;
    description?: string;
    mode: 'light' | 'dark';
    icon?: string;
    adminIcon?: string;
    swatches?: string[];
    themeColor?: string;
}

export interface SiteThemes {
    enabled: SiteTheme[];
    default: string;
}

export interface SocialProvider {
    id: string;
    name: string;
    icon: string;
    color?: string;
    actionLabel?: string;
}

export interface SiteSettings {
    name: string;
    tagline?: string;
    logoUrl?: string | null;
    locale: string;
    themes?: SiteThemes;
    socialProviders?: SocialProvider[];
    emailOtp?: {
        enabled: boolean;
    };
    recaptcha: {
        enabled: boolean;
        siteKey: string;
    };
}

export interface SettingsStore {
    data?: SiteSettings;
    setSettings: Action<SettingsStore, SiteSettings>;
}

const settings: SettingsStore = {
    data: undefined,

    setSettings: action((state, payload) => {
        state.data = payload;
    }),
};

export default settings;
