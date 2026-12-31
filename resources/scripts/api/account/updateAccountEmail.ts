import http from '@/api/http';

export default (email: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        http.put('/api/client/account/email', { email })
            .then(() => resolve())
            .catch(reject);
    });
};
