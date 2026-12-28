import React, { useEffect, useRef, useState } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import login from '@/api/auth/login';
import LoginFormContainer, {
    AuthButton,
    AuthFootLinks,
    AuthLink,
    AuthPrompt,
    FormStack,
} from '@/components/auth/LoginFormContainer';
import AuthField, { PasswordToggleButton } from '@/components/auth/AuthField';
import { EyeIcon, EyeOffIcon, LockIcon, UserIcon } from '@/components/auth/AuthIcons';
import { useStoreState } from 'easy-peasy';
import { Formik, FormikHelpers } from 'formik';
import { object, string } from 'yup';
import Reaptcha from 'reaptcha';
import useFlash from '@/plugins/useFlash';

interface Values {
    username: string;
    password: string;
}

const LoginContainer = ({ history }: RouteComponentProps) => {
    const ref = useRef<Reaptcha>(null);
    const [token, setToken] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [capsLock, setCapsLock] = useState(false);

    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const { enabled: recaptchaEnabled, siteKey } = useStoreState((state) => state.settings.data!.recaptcha);

    useEffect(() => {
        clearFlashes();
    }, []);

    const onSubmit = (values: Values, { setSubmitting }: FormikHelpers<Values>) => {
        clearFlashes();

        // If there is no token in the state yet, request the token and then abort this submit request
        // since it will be re-submitted when the recaptcha data is returned by the component.
        if (recaptchaEnabled && !token) {
            ref.current!.execute().catch((error) => {
                console.error(error);

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });

            return;
        }

        login({ ...values, recaptchaData: token })
            .then((response) => {
                if (response.complete) {
                    // @ts-expect-error this is valid
                    window.location = response.intended || '/';
                    return;
                }

                history.replace('/auth/login/checkpoint', { token: response.confirmationToken });
            })
            .catch((error) => {
                console.error(error);

                setToken('');
                if (ref.current) ref.current.reset();

                setSubmitting(false);
                clearAndAddHttpError({ error });
            });
    };

    const handleCapsLock = (event: React.KeyboardEvent<HTMLInputElement>) => {
        if (typeof event.getModifierState === 'function') {
            setCapsLock(event.getModifierState('CapsLock'));
        }
    };

    return (
        <Formik
            onSubmit={onSubmit}
            initialValues={{ username: '', password: '' }}
            validationSchema={object().shape({
                username: string().required('A username or email must be provided.'),
                password: string().required('Please enter your account password.'),
            })}
        >
            {({ isSubmitting, setSubmitting, submitForm }) => (
                <LoginFormContainer title={'Welcome back'} subtitle={'Sign in to your AethCloud account to continue.'}>
                    <FormStack>
                        <AuthField
                            name={'username'}
                            label={'Username or Email'}
                            placeholder={'you@example.com or username'}
                            icon={<UserIcon />}
                            type={'text'}
                            autoComplete={'username'}
                            autoCapitalize={'none'}
                            autoCorrect={'off'}
                            spellCheck={false}
                            disabled={isSubmitting}
                        />
                        <AuthField
                            name={'password'}
                            label={'Password'}
                            labelAction={<AuthLink to={'/auth/password'}>Forgot password?</AuthLink>}
                            placeholder={'Enter your password'}
                            icon={<LockIcon />}
                            type={showPassword ? 'text' : 'password'}
                            autoComplete={'current-password'}
                            disabled={isSubmitting}
                            notice={capsLock ? 'Caps Lock is on.' : undefined}
                            onKeyDown={handleCapsLock}
                            onKeyUp={handleCapsLock}
                            rightElement={
                                <PasswordToggleButton
                                    type={'button'}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => setShowPassword((value) => !value)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    aria-pressed={showPassword}
                                    disabled={isSubmitting}
                                >
                                    {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                                </PasswordToggleButton>
                            }
                        />
                        <AuthButton isLoading={isSubmitting} disabled={isSubmitting}>
                            Sign in
                        </AuthButton>
                    </FormStack>
                    {recaptchaEnabled && (
                        <Reaptcha
                            ref={ref}
                            size={'invisible'}
                            sitekey={siteKey || '_invalid_key'}
                            onVerify={(response) => {
                                setToken(response);
                                submitForm();
                            }}
                            onExpire={() => {
                                setSubmitting(false);
                                setToken('');
                            }}
                        />
                    )}
                    <AuthFootLinks>
                        <AuthPrompt>
                            New to AethCloud?
                            <AuthLink to={'/auth/register'}>Create an account</AuthLink>
                        </AuthPrompt>
                    </AuthFootLinks>
                </LoginFormContainer>
            )}
        </Formik>
    );
};

export default LoginContainer;
