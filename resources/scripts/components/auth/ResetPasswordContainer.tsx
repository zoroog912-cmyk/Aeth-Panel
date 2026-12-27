import React, { useState } from 'react';
import { RouteComponentProps } from 'react-router';
import performPasswordReset from '@/api/auth/performPasswordReset';
import { httpErrorToHuman } from '@/api/http';
import LoginFormContainer, {
    AuthButton,
    AuthFootLinks,
    AuthLink,
    FormStack,
} from '@/components/auth/LoginFormContainer';
import AuthField, { PasswordToggleButton } from '@/components/auth/AuthField';
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from '@/components/auth/AuthIcons';
import { Actions, useStoreActions } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { Formik, FormikHelpers } from 'formik';
import { object, ref, string } from 'yup';

interface Values {
    email: string;
    password: string;
    passwordConfirmation: string;
}

export default ({ match, location }: RouteComponentProps<{ token: string }>) => {
    const [email] = useState(() => new URLSearchParams(location.search).get('email') || '');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmation, setShowConfirmation] = useState(false);

    const { clearFlashes, addFlash } = useStoreActions((actions: Actions<ApplicationStore>) => actions.flashes);

    const submit = (
        { email: submittedEmail, password, passwordConfirmation }: Values,
        { setSubmitting }: FormikHelpers<Values>
    ) => {
        clearFlashes();
        performPasswordReset(submittedEmail, { token: match.params.token, password, passwordConfirmation })
            .then(() => {
                // @ts-expect-error this is valid
                window.location = '/';
            })
            .catch((error) => {
                console.error(error);

                setSubmitting(false);
                addFlash({ type: 'error', title: 'Error', message: httpErrorToHuman(error) });
            });
    };

    return (
        <Formik
            onSubmit={submit}
            initialValues={{
                email,
                password: '',
                passwordConfirmation: '',
            }}
            validationSchema={object().shape({
                password: string()
                    .required('A new password is required.')
                    .min(8, 'Your new password should be at least 8 characters in length.'),
                passwordConfirmation: string()
                    .required('Your new password does not match.')
                    // @ts-expect-error this is valid
                    .oneOf([ref('password'), null], 'Your new password does not match.'),
            })}
        >
            {({ isSubmitting }) => (
                <LoginFormContainer
                    title={'Set a new password'}
                    subtitle={'Choose a strong password to secure your AethCloud account.'}
                >
                    <FormStack>
                        <AuthField name={'email'} label={'Email Address'} icon={<MailIcon />} type={'email'} disabled />
                        <AuthField
                            name={'password'}
                            label={'New Password'}
                            placeholder={'At least 8 characters'}
                            icon={<LockIcon />}
                            type={showPassword ? 'text' : 'password'}
                            autoComplete={'new-password'}
                            disabled={isSubmitting}
                            description={'Passwords must be at least 8 characters in length.'}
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
                            label={'Confirm New Password'}
                            placeholder={'Repeat your new password'}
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
                            Update password
                        </AuthButton>
                    </FormStack>
                    <AuthFootLinks>
                        <AuthLink to={'/auth/login'}>Return to login</AuthLink>
                    </AuthFootLinks>
                </LoginFormContainer>
            )}
        </Formik>
    );
};
