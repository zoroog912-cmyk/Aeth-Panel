import http from '@/api/http';

export type AccountTheme = 'light' | 'dark';

export default (theme: AccountTheme): Promise<void> => {
    return new Promise((resolve, reject) => {
        http.put('/api/client/account/theme', { theme })
            .then(() => resolve())
            .catch(reject);
    });
};
