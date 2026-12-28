import http from '@/api/http';
import { LoginResponse } from '@/api/auth/login';

export interface RegisterData {
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    passwordConfirmation: string;
    recaptchaData?: string | null;
}

export default ({
    username,
    email,
    firstName,
    lastName,
    password,
    passwordConfirmation,
    recaptchaData,
}: RegisterData): Promise<LoginResponse> => {
    return new Promise((resolve, reject) => {
        http.get('/sanctum/csrf-cookie')
            .then(() =>
                http.post('/auth/register', {
                    username,
                    email,
                    first_name: firstName,
                    last_name: lastName,
                    password,
                    password_confirmation: passwordConfirmation,
                    'g-recaptcha-response': recaptchaData,
                })
            )
            .then((response) => {
                if (!(response.data instanceof Object)) {
                    return reject(new Error('An error occurred while processing the registration request.'));
                }

                return resolve({
                    complete: Boolean(response.data.data?.complete),
                    intended: response.data.data?.intended || undefined,
                    confirmationToken: response.data.data?.confirmation_token || undefined,
                });
            })
            .catch(reject);
    });
};
