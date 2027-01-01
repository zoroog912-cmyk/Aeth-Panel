import http from '@/api/http';

export interface RequestOtpData {
    complete: boolean;
    already_sent?: boolean;
    error?: string;
    message?: string;
}

export default (email: string): Promise<RequestOtpData> => {
    return new Promise((resolve, reject) => {
        http.post('/auth/otp/request', { email })
            .then((response) => resolve(response.data.data))
            .catch(reject);
    });
};
