import React, { useEffect, useRef, useState } from 'react';
import styled from 'styled-components/macro';
import register from '@/api/auth/register';
import LoginFormContainer, {
    AuthButton,
    AuthFootLinks,
    AuthLink,
    AuthPrompt,
    FormStack,
} from '@/components/auth/LoginFormContainer';
import AuthField, { PasswordToggleButton } from '@/components/auth/AuthField';
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, UserIcon } from '@/components/auth/AuthIcons';
import { useStoreState } from 'easy-peasy';
import { Formik, FormikHelpers } from 'formik';
import { object, ref, string } from 'yup';
import Reaptcha from 'reaptcha';
import useFlash from '@/plugins/useFlash';

interface Values {
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    password: string;
    passwordConfirmation: string;
}

const USERNAME_REGEX = /^[a-z0-9]([\w.-]+)[a-z0-9]$/i;

const fieldMap: Record<string, keyof Values> = {
    username: 'username',
    email: 'email',
    first_name: 'firstName',
    last_name: 'lastName',
    password: 'password',
    password_confirmation: 'passwordConfirmation',
};

const getFieldErrors = (error: any): Partial<Record<keyof Values, string>> => {
    const errors = error?.response?.data?.errors;

    if (!Array.isArray(errors)) {
        return {};
    }

    return errors.reduce((result: Partial<Record<keyof Values, string>>, entry: any) => {
        const field = fieldMap[entry?.meta?.source_field] || fieldMap[entry?.source_field];

        if (field && entry?.detail && !result[field]) {
            result[field] = String(entry.detail);
        }

        return result;
    }, {});
};

const NameGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;

    @media (max-width: 360px) {
        gap: 10px;
    }
`;

export default () => {
    const ref = useRef<Reaptcha>(null);
    const [token, setToken] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const { clearFlashes, clearAndAddHttpError } = useFlash();
    const { enabled: recaptchaEnabled, siteKey } = useStoreState((state) => state.settings.data!.recaptcha);

    useEffect(() => {
        clearFlashes();
    }, []);

    const handleSubmission = (values: Values, { setSubmitting, setErrors }: FormikHelpers<Values>) => {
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

        register({
            username: values.username.toLowerCase(),
            email: values.email.toLowerCase(),
            firstName: values.firstName,
            lastName: values.lastName,
            password: values.password,
            passwordConfirmation: values.passwordConfirmation,
            recaptchaData: token,
        })
            .then((response) => {
                if (response.complete) {
                    // @ts-expect-error this is valid
                    window.location = response.intended || '/';
                    return;
                }

                window.location.href = '/auth/login';
            })
            .catch((error) => {
                console.error(error);

                setToken('');
                if (ref.current) ref.current.reset();

                const fieldErrors = getFieldErrors(error);
                if (Object.keys(fieldErrors).length > 0) {
                    setErrors(fieldErrors);
                } else {
                    clearAndAddHttpError({ error });
                }

                setSubmitting(false);
            });
    };

    return (
        <Formik
            onSubmit={handleSubmission}
            initialValues={{
                username: '',
                email: '',
                firstName: '',
                lastName: '',
                password: '',
                passwordConfirmation: '',
            }}
            validationSchema={object().shape({
                username: string()
                    .required('A username is required.')
                    .min(3, 'Username must be at least 3 characters.')
                    .max(191, 'Username must not exceed 191 characters.')
                    .matches(
                        USERNAME_REGEX,
                        'Username must start and end with a letter or number and may contain letters, numbers, dashes, underscores, and periods.'
                    ),
                email: string()
                    .email('Enter a valid email address.')
                    .required('An email address is required.')
                    .max(191, 'Email must not exceed 191 characters.'),
                firstName: string()
                    .required('First name is required.')
                    .max(191, 'First name must not exceed 191 characters.'),
                lastName: string()
                    .required('Last name is required.')
                    .max(191, 'Last name must not exceed 191 characters.'),
                password: string()
                    .required('A password is required.')
                    .min(8, 'Password must be at least 8 characters.')
                    .max(191, 'Password must not exceed 191 characters.'),
                passwordConfirmation: string()
                    .required('Please confirm your password.')
                    // @ts-expect-error this is valid
                    .oneOf([ref('password'), null], 'Passwords do not match.'),
            })}
        >
            {({ isSubmitting, setSubmitting, submitForm }) => (
                <LoginFormContainer
                    eyebrow={'Get Started'}
                    title={'Create your account'}
                    subtitle={'Join AethCloud and manage your game servers from one place.'}
                >
                    <FormStack>
                        <AuthField
                            name={'username'}
                            label={'Username'}
                            placeholder={'Choose a username'}
                            icon={<UserIcon />}
                            type={'text'}
                            autoComplete={'username'}
                            autoCapitalize={'none'}
                            autoCorrect={'off'}
                            spellCheck={false}
                            disabled={isSubmitting}
                        />
                        <AuthField
                            name={'email'}
                            label={'Email Address'}
                            placeholder={'you@example.com'}
                            icon={<MailIcon />}
                            type={'email'}
                            autoComplete={'email'}
                            autoCapitalize={'none'}
                            autoCorrect={'off'}
                            spellCheck={false}
                            disabled={isSubmitting}
                        />
                        <NameGrid>
                            <AuthField
                                name={'firstName'}
                                label={'First Name'}
                                placeholder={'First'}
                                type={'text'}
                                autoComplete={'given-name'}
                                disabled={isSubmitting}
                            />
                            <AuthField
                                name={'lastName'}
                                label={'Last Name'}
                                placeholder={'Last'}
                                type={'text'}
                                autoComplete={'family-name'}
                                disabled={isSubmitting}
                            />
                        </NameGrid>
                        <AuthField
                            name={'password'}
                            label={'Password'}
                            placeholder={'At least 8 characters'}
                            icon={<LockIcon />}
                            type={showPassword ? 'text' : 'password'}
                            autoComplete={'new-password'}
                            disabled={isSubmitting}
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
                        <AuthField
                            name={'passwordConfirmation'}
                            label={'Confirm Password'}
                            placeholder={'Repeat your password'}
                            icon={<LockIcon />}
                            type={showConfirmation ? 'text' : 'password'}
                            autoComplete={'new-password'}
                            disabled={isSubmitting}
                            rightElement={
                                <PasswordToggleButton
                                    type={'button'}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={() => setShowConfirmation((value) => !value)}
                                    aria-label={showConfirmation ? 'Hide password' : 'Show password'}
                                    aria-pressed={showConfirmation}
                                    disabled={isSubmitting}
                                >
                                    {showConfirmation ? <EyeOffIcon /> : <EyeIcon />}
                                </PasswordToggleButton>
                            }
                        />
                        <AuthButton isLoading={isSubmitting} disabled={isSubmitting}>
                            Create account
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
                            Already have an account?
                            <AuthLink to={'/auth/login'}>Sign in</AuthLink>
                        </AuthPrompt>
                    </AuthFootLinks>
                </LoginFormContainer>
            )}
        </Formik>
    );
};
