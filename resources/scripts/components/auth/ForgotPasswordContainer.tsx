import React, { useEffect, useRef, useState } from 'react';
import requestPasswordResetEmail from '@/api/auth/requestPasswordResetEmail';
import { httpErrorToHuman } from '@/api/http';
import LoginFormContainer, {
    AuthButton,
    AuthFootLinks,
    AuthLink,
    FormStack,
} from '@/components/auth/LoginFormContainer';
import AuthField from '@/components/auth/AuthField';
import { ArrowLeftIcon, MailIcon } from '@/components/auth/AuthIcons';
import { useStoreState } from 'easy-peasy';
import { Formik, FormikHelpers } from 'formik';
import { object, string } from 'yup';
import Reaptcha from 'reaptcha';
import useFlash from '@/plugins/useFlash';

interface Values {
    email: string;
}

export default () => {
    const ref = useRef<Reaptcha>(null);
    const [token, setToken] = useState('');

    const { clearFlashes, addFlash } = useFlash();
    const { enabled: recaptchaEnabled, siteKey } = useStoreState((state) => state.settings.data!.recaptcha);

    useEffect(() => {
        clearFlashes();
    }, []);

    const handleSubmission = ({ email }: Values, { setSubmitting, resetForm }: FormikHelpers<Values>) => {
        clearFlashes();

        // If there is no token in the state yet, request the token and then abort this submit request
        // since it will be re-submitted when the recaptcha data is returned by the component.
        if (recaptchaEnabled && !token) {
            ref.current!.execute().catch((error) => {
                console.error(error);

                setSubmitting(false);
                addFlash({ type: 'error', title: 'Error', message: httpErrorToHuman(error) });
            });

            return;
        }

        requestPasswordResetEmail(email, token)
            .then((response) => {
                resetForm();
                addFlash({ type: 'success', title: 'Success', message: response });
            })
            .catch((error) => {
                console.error(error);
                addFlash({ type: 'error', title: 'Error', message: httpErrorToHuman(error) });
            })
            .then(() => {
                setToken('');
                if (ref.current) ref.current.reset();

                setSubmitting(false);
            });
    };

    return (
        <Formik
            onSubmit={handleSubmission}
            initialValues={{ email: '' }}
            validationSchema={object().shape({
                email: string()
                    .email('A valid email address must be provided to continue.')
                    .required('A valid email address must be provided to continue.'),
            })}
        >
            {({ isSubmitting, setSubmitting, submitForm }) => (
                <LoginFormContainer
                    title={'Reset your password'}
                    subtitle={"Enter your account email and we'll send you a secure link to reset your password."}
                >
                    <FormStack>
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
                            description={
                                'Enter your account email address to receive instructions on resetting your password.'
                            }
                        />
                        <AuthButton isLoading={isSubmitting} disabled={isSubmitting}>
                            Send reset link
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
                        <AuthLink to={'/auth/login'}>
                            <ArrowLeftIcon
                                style={{ display: 'inline-block', width: 14, height: 14, verticalAlign: '-2px' }}
                            />{' '}
                            Back to login
                        </AuthLink>
                    </AuthFootLinks>
                </LoginFormContainer>
            )}
        </Formik>
    );
};
