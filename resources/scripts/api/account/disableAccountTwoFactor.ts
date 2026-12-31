import http from '@/api/http';

function disableAccountTwoFactor(): Promise<void> {
    return new Promise((resolve, reject) => {
        http.post('/api/client/account/two-factor/disable')
            .then(() => resolve())
            .catch(reject);
    });
}

export default disableAccountTwoFactor;
