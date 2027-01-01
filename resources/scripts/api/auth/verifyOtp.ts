import http from '@/api/http';

export interface VerifyOtpData {
    complete: boolean;
    intended?: string;
    confirmationToken?: string;
    error?: string;
    message?: string;
}

export default (email: string, code: string): Promise<VerifyOtpData> => {
    return new Promise((resolve, reject) => {
        http.post('/auth/otp/verify', { email, code })
            .then((response) => resolve(response.data.data))
            .catch(reject);
    });
};
