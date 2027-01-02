import React, { useEffect, useState } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import styled, { keyframes } from 'styled-components/macro';
import { Formik } from 'formik';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { SocialProvider } from '@/state/settings';
import LoginFormContainer, { AuthButton } from '@/components/auth/LoginFormContainer';
import {
    ArrowLeftIcon,
    ArrowRightIcon,
    DiscordIcon,
    GitHubIcon,
    GoogleIcon,
    MailIcon,
    ShieldCheckIcon,
} from '@/components/auth/AuthIcons';
import useFlash from '@/plugins/useFlash';
import { httpErrorToHuman } from '@/api/http';
import requestOtp from '@/api/auth/requestOtp';
import verifyOtp from '@/api/auth/verifyOtp';

const providerIcons: Record<string, React.ReactNode> = {
    google: <GoogleIcon />,
    github: <GitHubIcon />,
    discord: <DiscordIcon />,
};

const AUTH_ERRORS: Record<string, string> = {
    provider_disabled: 'That sign-in provider is currently disabled. Please choose another provider.',
    provider_unavailable: 'That sign-in provider is temporarily unavailable. Please try again in a moment.',
    access_denied: 'Sign-in was cancelled before it completed. Please try again when you are ready.',
    oauth_failed: 'We could not complete sign-in with that provider. Please try again.',
    provider_invalid: 'That sign-in provider is not supported by this panel.',
    provider_identity_missing: 'The provider did not return a valid account identifier. Please try again.',
    email_missing:
        'We could not retrieve an email address from that provider. Make sure your account has a verified email and try again.',
    email_unverified:
        'Your email address with that provider is not verified. Please verify it with the provider and try again.',
};

const defaultErrorMessage = 'We could not sign you in. Please try again.';

const stageIn = keyframes`
    from {
        opacity: 0;
        transform: translateY(8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const Stage = styled.div`
    animation: ${stageIn} 240ms cubic-bezier(0.22, 1, 0.36, 1) both;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Stack = styled.div`
    display: flex;
    flex-direction: column;
    gap: 14px;

    @media (max-width: 639px) {
        gap: 12px;
    }

    @media (max-height: 680px) {
        gap: 11px;
    }
`;

const SectionLabel = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
    margin-bottom: 10px;
    color: var(--aeth-auth-muted);
    font-size: 10px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: 0.16em;
    text-transform: uppercase;

    &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--aeth-auth-divider);
    }
`;

const ProviderList = styled.div`
    display: flex;
    flex-direction: column;
    gap: 10px;

    @media (max-height: 680px) {
        gap: 8px;
    }
`;

const ProviderButton = styled.a`
    position: relative;
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 56px;
    padding: 9px 15px;
    border-radius: 15px;
    border: 1px solid var(--aeth-auth-field-border);
    background: var(--aeth-auth-field-bg);
    color: var(--aeth-auth-field-text);
    font-size: 14.5px;
    font-weight: 600;
    letter-spacing: 0.005em;
    text-decoration: none;
    box-shadow: var(--aeth-auth-field-shadow);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, background 180ms ease,
        box-shadow 180ms ease, color 180ms ease;

    &:hover {
        transform: translate3d(0, -1px, 0);
        border-color: var(--aeth-auth-field-focus-border);
        background: var(--aeth-auth-field-bg-focus);
        color: var(--aeth-auth-title);
        box-shadow: 0 16px 32px -22px var(--aeth-glow-strong), var(--aeth-auth-field-shadow);
    }

    &:active {
        transform: translateY(0);
    }

    &:focus-visible {
        outline: none;
        border-color: var(--aeth-auth-field-focus-border);
        box-shadow: 0 0 0 4px var(--aeth-focus-ring), var(--aeth-auth-field-shadow);
    }

    @media (max-height: 680px) {
        min-height: 50px;
        padding: 7px 14px;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover,
        &:hover > svg {
            transform: none;
        }
    }
`;

const ProviderGlyph = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    border: 1px solid var(--aeth-auth-divider);
    background: var(--aeth-auth-field-bg-focus);
    color: var(--aeth-auth-field-text);

    svg {
        width: 18px;
        height: 18px;
    }

    @media (max-height: 680px) {
        width: 30px;
        height: 30px;
        border-radius: 10px;

        svg {
            width: 16px;
            height: 16px;
        }
    }
`;

const ProviderLabel = styled.span`
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
`;

const TrailingArrow = styled.span`
    display: inline-flex;
    flex: none;
    opacity: 0.42;
    transition: opacity 160ms ease, transform 160ms ease;

    svg {
        width: 16px;
        height: 16px;
    }
`;

const Divider = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 1px 0;
    color: var(--aeth-auth-muted);
    font-size: 10px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: 0.16em;
    text-transform: uppercase;

    &::before,
    &::after {
        content: '';
        flex: 1;
        height: 1px;
        background: var(--aeth-auth-divider);
    }
`;

const OtpButton = styled.button`
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    min-height: 62px;
    padding: 10px 14px;
    border-radius: 16px;
    border: 1px solid var(--aeth-accent-border);
    background: linear-gradient(135deg, var(--aeth-accent-soft), transparent 68%), var(--aeth-auth-field-bg);
    color: var(--aeth-auth-field-text);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    box-shadow: var(--aeth-auth-field-shadow);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, background 180ms ease,
        box-shadow 180ms ease;

    &:hover {
        transform: translate3d(0, -1px, 0);
        border-color: var(--aeth-accent-border-strong);
        background: linear-gradient(135deg, var(--aeth-accent-soft), transparent 68%), var(--aeth-auth-field-bg-focus);
        box-shadow: 0 16px 32px -22px var(--aeth-glow-strong), var(--aeth-auth-field-shadow);
    }

    &:active {
        transform: translateY(0);
    }

    &:focus-visible {
        outline: none;
        border-color: var(--aeth-auth-field-focus-border);
        box-shadow: 0 0 0 4px var(--aeth-focus-ring), var(--aeth-auth-field-shadow);
    }

    @media (max-height: 680px) {
        min-height: 54px;
        padding: 8px 13px;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover {
            transform: none;
        }
    }
`;

const OtpGlyph = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 36px;
    height: 36px;
    border-radius: 11px;
    border: 1px solid var(--aeth-accent-border);
    background: var(--aeth-accent-soft);
    color: var(--aeth-auth-link);

    svg {
        width: 18px;
        height: 18px;
    }

    @media (max-height: 680px) {
        width: 32px;
        height: 32px;

        svg {
            width: 16px;
            height: 16px;
        }
    }
`;

const OptionCopy = styled.span`
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
    min-width: 0;
`;

const OptionTitle = styled.span`
    color: var(--aeth-auth-title);
    font-size: 14.5px;
    font-weight: 650;
    line-height: 1.25;
`;

const OptionSubtitle = styled.span`
    color: var(--aeth-auth-muted);
    font-size: 11.5px;
    font-weight: 500;
    line-height: 1.35;
`;

const FieldGroup = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

const FieldLabel = styled.label`
    color: var(--aeth-auth-label);
    font-size: 11px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.12em;
    text-transform: uppercase;
`;

const InputShell = styled.div<{ $hasError?: boolean }>`
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    border-radius: 14px;
    border: 1px solid
        ${({ $hasError }) => ($hasError ? 'var(--aeth-auth-error-border)' : 'var(--aeth-auth-field-border)')};
    background: var(--aeth-auth-field-bg);
    box-shadow: var(--aeth-auth-field-shadow);
    transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;

    &:focus-within {
        border-color: ${({ $hasError }) =>
            $hasError ? 'var(--aeth-auth-error-focus)' : 'var(--aeth-auth-field-focus-border)'};
        background: var(--aeth-auth-field-bg-focus);
        box-shadow: ${({ $hasError }) =>
            $hasError
                ? '0 0 0 4px var(--aeth-auth-error-ring), 0 14px 30px -20px var(--aeth-glow-strong)'
                : 'var(--aeth-auth-field-focus-shadow)'};
    }
`;

const InputIcon = styled.span`
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--aeth-auth-icon);
    pointer-events: none;

    svg {
        width: 19px;
        height: 19px;
    }
`;

const TextInput = styled.input`
    width: 100%;
    height: 52px;
    padding: 0 16px 0 46px;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--aeth-auth-field-text);
    font-family: inherit;
    font-size: 15px;
    letter-spacing: 0.01em;

    &::placeholder {
        color: var(--aeth-auth-field-placeholder);
    }
`;

const CodeInput = styled.input`
    width: 100%;
    height: 64px;
    padding: 0 12px 0 calc(12px + 0.48em);
    border: 0;
    outline: none;
    background: transparent;
    color: var(--aeth-auth-title);
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 27px;
    font-weight: 650;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.48em;
    text-align: center;

    &::placeholder {
        color: var(--aeth-auth-field-placeholder);
        opacity: 0.65;
    }
`;

const EmailPill = styled.div`
    display: flex;
    align-items: center;
    gap: 9px;
    min-width: 0;
    padding: 9px 10px 9px 12px;
    border-radius: 12px;
    border: 1px solid var(--aeth-auth-divider);
    background: var(--aeth-auth-field-bg);
    color: var(--aeth-auth-subtitle);
    font-size: 12.5px;

    svg {
        flex: none;
        width: 15px;
        height: 15px;
        color: var(--aeth-auth-icon);
    }

    span {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    button {
        flex: none;
        padding: 4px 6px;
        border: 0;
        border-radius: 6px;
        background: transparent;
        color: var(--aeth-auth-link);
        font-family: inherit;
        font-size: 11.5px;
        font-weight: 650;
        cursor: pointer;
        transition: color 150ms ease;

        &:hover {
            color: var(--aeth-auth-link-hover);
        }

        &:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px var(--aeth-focus-ring);
        }
    }
`;

const CodeMeta = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 4px 12px;
    color: var(--aeth-auth-help);
    font-size: 11.5px;
    line-height: 1.45;
`;

const BackButton = styled.button`
    display: inline-flex;
    align-items: center;
    align-self: center;
    justify-content: center;
    gap: 7px;
    min-height: 32px;
    padding: 4px 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--aeth-auth-link);
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.02em;
    cursor: pointer;
    transition: color 150ms ease;

    svg {
        width: 14px;
        height: 14px;
    }

    &:hover {
        color: var(--aeth-auth-link-hover);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }
`;

const ErrorBanner = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 12px;
    padding: 11px 13px;
    border-radius: 13px;
    border: 1px solid var(--aeth-auth-error-border);
    background: var(--aeth-auth-error-ring);
    color: var(--aeth-auth-error-text);
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.5;
`;

const NoticeBanner = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 12px;
    padding: 11px 13px;
    border-radius: 13px;
    border: 1px solid var(--aeth-tone-pending-border, var(--aeth-auth-field-border));
    background: var(--aeth-tone-pending-bg, var(--aeth-auth-field-bg));
    color: var(--aeth-auth-notice-text);
    font-size: 12px;
    font-weight: 500;
    line-height: 1.5;
`;

const AlertDot = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 18px;
    height: 18px;
    margin-top: 1px;
    border-radius: 999px;
    border: 1px solid currentColor;
    font-size: 11px;
    font-weight: 700;
    line-height: 1;
`;

const EmptyNotice = styled.div`
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 15px;
    border-radius: 14px;
    border: 1px solid var(--aeth-auth-field-border);
    background: var(--aeth-auth-field-bg);
    color: var(--aeth-auth-subtitle);
    font-size: 12.5px;
    line-height: 1.55;

    strong {
        color: var(--aeth-auth-title);
        font-size: 13.5px;
    }
`;

const Hint = styled.p`
    margin: 16px 0 0;
    padding-top: 14px;
    border-top: 1px solid var(--aeth-auth-divider);
    color: var(--aeth-auth-muted);
    font-size: 11.5px;
    line-height: 1.55;
    text-align: center;

    @media (max-height: 680px) {
        margin-top: 12px;
        padding-top: 10px;
        line-height: 1.45;
    }
`;

type OtpStage = 'idle' | 'request' | 'verify';

const LoginContainer = ({ location }: RouteComponentProps) => {
    const { clearFlashes } = useFlash();
    const providers = useStoreState((state: ApplicationStore) => state.settings.data?.socialProviders) || [];
    const siteName = useStoreState((state: ApplicationStore) => state.settings.data?.name) || 'Krypton Hosting';
    const emailOtpEnabled = useStoreState((state: ApplicationStore) => state.settings.data?.emailOtp?.enabled) || false;
    const errorCode = new URLSearchParams(location.search).get('auth_error');
    const errorMessage = errorCode ? AUTH_ERRORS[errorCode] || defaultErrorMessage : null;

    const [otpStage, setOtpStage] = useState<OtpStage>('idle');
    const [otpEmail, setOtpEmail] = useState('');
    const [otpCode, setOtpCode] = useState('');
    const [otpError, setOtpError] = useState<string | null>(null);
    const [otpNotice, setOtpNotice] = useState<string | null>(null);
    const [otpBusy, setOtpBusy] = useState(false);

    useEffect(() => {
        clearFlashes();
    }, [errorCode]);

    const resetOtpMessages = () => {
        setOtpError(null);
        setOtpNotice(null);
    };

    const handleStartOtp = () => {
        setOtpStage('request');
        setOtpCode('');
        resetOtpMessages();
    };

    const handleBackToMethods = () => {
        setOtpStage('idle');
        setOtpCode('');
        resetOtpMessages();
    };

    const handleChangeEmail = () => {
        setOtpStage('request');
        setOtpCode('');
        resetOtpMessages();
    };

    const handleRequestOtp = async () => {
        if (otpBusy) {
            return;
        }

        if (otpEmail.trim() === '') {
            setOtpError('Please enter your email address.');
            return;
        }

        setOtpBusy(true);
        resetOtpMessages();

        try {
            const response = await requestOtp(otpEmail.trim());

            if (response.complete === false) {
                setOtpError(response.message || 'We could not start the email sign-in. Please try again.');
                return;
            }

            if (response.already_sent) {
                setOtpNotice(
                    'A valid sign-in code was already sent to this email. Enter it below — a new code will not be sent until it expires.'
                );
            }

            setOtpCode('');
            setOtpStage('verify');
        } catch (error) {
            setOtpError(httpErrorToHuman(error) || 'We could not start the email sign-in. Please try again.');
        } finally {
            setOtpBusy(false);
        }
    };

    const handleVerifyOtp = async () => {
        if (otpBusy) {
            return;
        }

        const code = otpCode.trim();

        if (!/^\d{6}$/.test(code)) {
            setOtpError('Please enter the 6-digit code from your email.');
            return;
        }

        setOtpBusy(true);
        setOtpError(null);

        try {
            const response = await verifyOtp(otpEmail.trim(), code);

            if (response.complete) {
                window.location.href = response.intended || '/';
                return;
            }

            if (response.confirmationToken) {
                const checkpoint = response.intended || '/auth/login/checkpoint';
                const separator = checkpoint.includes('?') ? '&' : '?';
                window.location.href = `${checkpoint}${separator}token=${encodeURIComponent(response.confirmationToken)}`;
                return;
            }

            setOtpError(response.message || 'The code is invalid or has expired.');
        } catch (error) {
            setOtpError(httpErrorToHuman(error) || 'We could not verify the code. Please try again.');
        } finally {
            setOtpBusy(false);
        }
    };

    const title =
        otpStage === 'request' ? 'Login with OTP' : otpStage === 'verify' ? 'Check your email' : 'Sign in to your account';

    const subtitle =
        otpStage === 'request'
            ? "Enter the email address linked to your account and we'll send you a 6-digit sign-in code."
            : otpStage === 'verify'
            ? 'Enter the 6-digit code we sent to your inbox. It is valid for 1 hour and can only be used once.'
            : emailOtpEnabled
            ? `Continue with a social account or request a one-time email code to access ${siteName}.`
            : `Continue with a social account to access ${siteName}. New accounts are created automatically after your email is verified.`;

    return (
        <Formik initialValues={{}} onSubmit={() => undefined}>
            {() => (
                <LoginFormContainer eyebrow={'Secure Access'} title={title} subtitle={subtitle}>
                    {errorMessage ? (
                        <ErrorBanner role={'alert'}>
                            <AlertDot aria-hidden={true}>!</AlertDot>
                            <span>{errorMessage}</span>
                        </ErrorBanner>
                    ) : null}
                    {otpError ? (
                        <ErrorBanner role={'alert'}>
                            <AlertDot aria-hidden={true}>!</AlertDot>
                            <span>{otpError}</span>
                        </ErrorBanner>
                    ) : null}
                    {otpNotice && otpStage === 'verify' ? (
                        <NoticeBanner role={'status'}>
                            <AlertDot aria-hidden={true}>i</AlertDot>
                            <span>{otpNotice}</span>
                        </NoticeBanner>
                    ) : null}

                    {otpStage === 'idle' ? (
                        <Stage key={'idle'}>
                            <Stack>
                                {providers.length > 0 ? (
                                    <div>
                                        <SectionLabel>Continue with</SectionLabel>
                                        <ProviderList>
                                            {providers.map((provider: SocialProvider) => (
                                                <ProviderButton
                                                    key={provider.id}
                                                    href={`/auth/${provider.id}/redirect`}
                                                >
                                                    <ProviderGlyph>
                                                        {providerIcons[provider.id] || <ShieldCheckIcon />}
                                                    </ProviderGlyph>
                                                    <ProviderLabel>
                                                        {provider.actionLabel || `Continue with ${provider.name}`}
                                                    </ProviderLabel>
                                                    <TrailingArrow>
                                                        <ArrowRightIcon />
                                                    </TrailingArrow>
                                                </ProviderButton>
                                            ))}
                                        </ProviderList>
                                    </div>
                                ) : null}

                                {emailOtpEnabled ? (
                                    <>
                                        {providers.length > 0 ? <Divider>or sign in with email</Divider> : null}
                                        <OtpButton type={'button'} onClick={handleStartOtp}>
                                            <OtpGlyph>
                                                <MailIcon />
                                            </OtpGlyph>
                                            <OptionCopy>
                                                <OptionTitle>Login with OTP</OptionTitle>
                                                <OptionSubtitle>
                                                    Email yourself a secure 6-digit one-time code
                                                </OptionSubtitle>
                                            </OptionCopy>
                                            <TrailingArrow>
                                                <ArrowRightIcon />
                                            </TrailingArrow>
                                        </OtpButton>
                                    </>
                                ) : null}

                                {providers.length === 0 && !emailOtpEnabled ? (
                                    <EmptyNotice role={'status'}>
                                        <strong>No sign-in methods are configured.</strong>
                                        <span>
                                            An administrator needs to enable at least one social provider or Email OTP
                                            in Admin &rarr; Settings before users can sign in.
                                        </span>
                                    </EmptyNotice>
                                ) : null}
                            </Stack>
                            <Hint>
                                One account works with every sign-in method. Use any social provider with the same
                                verified email address to sign in or link an existing account.
                            </Hint>
                        </Stage>
                    ) : otpStage === 'request' ? (
                        <Stage key={'request'}>
                            <Stack>
                                <FieldGroup>
                                    <FieldLabel htmlFor={'otp-email'}>Email address</FieldLabel>
                                    <InputShell>
                                        <InputIcon>
                                            <MailIcon />
                                        </InputIcon>
                                        <TextInput
                                            id={'otp-email'}
                                            type={'email'}
                                            placeholder={'you@example.com'}
                                            value={otpEmail}
                                            onChange={(event) => {
                                                setOtpEmail(event.target.value);
                                                if (otpError) {
                                                    setOtpError(null);
                                                }
                                            }}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Enter' && !otpBusy) {
                                                    event.preventDefault();
                                                    handleRequestOtp();
                                                }
                                            }}
                                            autoComplete={'email'}
                                            autoFocus={true}
                                            spellCheck={false}
                                        />
                                    </InputShell>
                                </FieldGroup>
                                <AuthButton type={'button'} onClick={handleRequestOtp} isLoading={otpBusy}>
                                    Confirm
                                </AuthButton>
                                <BackButton type={'button'} onClick={handleBackToMethods}>
                                    <ArrowLeftIcon />
                                    Back to sign in
                                </BackButton>
                            </Stack>
                        </Stage>
                    ) : (
                        <Stage key={'verify'}>
                            <Stack>
                                <EmailPill>
                                    <MailIcon />
                                    <span>{otpEmail}</span>
                                    <button type={'button'} onClick={handleChangeEmail}>
                                        Change
                                    </button>
                                </EmailPill>
                                <FieldGroup>
                                    <FieldLabel htmlFor={'otp-code'}>6-digit code</FieldLabel>
                                    <InputShell $hasError={Boolean(otpError)}>
                                        <CodeInput
                                            id={'otp-code'}
                                            type={'text'}
                                            inputMode={'numeric'}
                                            pattern={'[0-9]*'}
                                            maxLength={6}
                                            placeholder={'••••••'}
                                            value={otpCode}
                                            onChange={(event) => {
                                                setOtpCode(event.target.value.replace(/\D/g, '').slice(0, 6));
                                                if (otpError) {
                                                    setOtpError(null);
                                                }
                                            }}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Enter' && !otpBusy) {
                                                    event.preventDefault();
                                                    handleVerifyOtp();
                                                }
                                            }}
                                            autoComplete={'one-time-code'}
                                            autoFocus={true}
                                            aria-label={'6-digit verification code'}
                                        />
                                    </InputShell>
                                    <CodeMeta>
                                        <span>Code expires in 1 hour</span>
                                        <span>Single use</span>
                                    </CodeMeta>
                                </FieldGroup>
                                <AuthButton type={'button'} onClick={handleVerifyOtp} isLoading={otpBusy}>
                                    Verify &amp; sign in
                                </AuthButton>
                                <BackButton type={'button'} onClick={handleChangeEmail}>
                                    <ArrowLeftIcon />
                                    Use a different email
                                </BackButton>
                            </Stack>
                        </Stage>
                    )}
                </LoginFormContainer>
            )}
        </Formik>
    );
};

export default LoginContainer;
