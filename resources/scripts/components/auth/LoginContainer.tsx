import React, { useEffect } from 'react';
import { RouteComponentProps } from 'react-router-dom';
import styled from 'styled-components/macro';
import { Formik } from 'formik';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import { SocialProvider } from '@/state/settings';
import LoginFormContainer, { FormStack } from '@/components/auth/LoginFormContainer';
import {
    ArrowRightIcon,
    DiscordIcon,
    GitHubIcon,
    GoogleIcon,
    ShieldCheckIcon,
} from '@/components/auth/AuthIcons';
import useFlash from '@/plugins/useFlash';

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

const ProviderButton = styled.a`
    position: relative;
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    min-height: 54px;
    padding: 0 18px;
    border-radius: 14px;
    border: 1px solid var(--aeth-auth-field-border);
    background: var(--aeth-auth-field-bg);
    color: var(--aeth-auth-field-text);
    font-size: 15px;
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

    & > svg {
        width: 16px;
        height: 16px;
        margin-left: auto;
        flex: none;
        opacity: 0.45;
        transition: opacity 160ms ease, transform 160ms ease;
    }

    &:hover > svg {
        opacity: 0.85;
        transform: translateX(2px);
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover {
            transform: none;
        }

        &:hover > svg {
            transform: none;
        }
    }
`;

const ProviderIcon = styled.span`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 28px;
    height: 28px;
    color: var(--aeth-auth-title);

    svg {
        width: 22px;
        height: 22px;
    }
`;

const ErrorBanner = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 10px;
    margin-bottom: 18px;
    padding: 12px 14px;
    border-radius: 13px;
    border: 1px solid var(--aeth-auth-error-border);
    background: var(--aeth-auth-error-ring);
    color: var(--aeth-auth-error-text);
    font-size: 13px;
    font-weight: 500;
    line-height: 1.55;
`;

const EmptyNotice = styled.div`
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 16px;
    border-radius: 14px;
    border: 1px solid var(--aeth-auth-field-border);
    background: var(--aeth-auth-field-bg);
    color: var(--aeth-auth-subtitle);
    font-size: 13px;
    line-height: 1.6;

    strong {
        color: var(--aeth-auth-title);
        font-size: 14px;
    }
`;

const Hint = styled.p`
    margin: 18px 0 0;
    padding-top: 16px;
    border-top: 1px solid var(--aeth-auth-divider);
    color: var(--aeth-auth-muted);
    font-size: 12px;
    line-height: 1.65;
    text-align: center;

    @media (max-height: 680px) {
        margin-top: 14px;
        padding-top: 12px;
        line-height: 1.5;
    }
`;

const LoginContainer = ({ location }: RouteComponentProps) => {
    const { clearFlashes } = useFlash();
    const providers = useStoreState((state: ApplicationStore) => state.settings.data?.socialProviders) || [];
    const siteName = useStoreState((state: ApplicationStore) => state.settings.data?.name) || 'AethCloud';
    const errorCode = new URLSearchParams(location.search).get('auth_error');
    const errorMessage = errorCode ? AUTH_ERRORS[errorCode] || defaultErrorMessage : null;

    useEffect(() => {
        clearFlashes();
    }, [errorCode]);

    return (
        <Formik initialValues={{}} onSubmit={() => undefined}>
            {() => (
                <LoginFormContainer
                    title={'Sign up or log in'}
                    subtitle={`Continue with a social account to access ${siteName}. New accounts are created automatically after your email is verified.`}
                >
                    {errorMessage ? <ErrorBanner role={'alert'}>{errorMessage}</ErrorBanner> : null}
                    {providers.length > 0 ? (
                        <FormStack>
                            {providers.map((provider: SocialProvider) => (
                                <ProviderButton key={provider.id} href={`/auth/${provider.id}/redirect`}>
                                    <ProviderIcon>{providerIcons[provider.id] || <ShieldCheckIcon />}</ProviderIcon>
                                    <span>{provider.actionLabel || `Continue with ${provider.name}`}</span>
                                    <ArrowRightIcon />
                                </ProviderButton>
                            ))}
                        </FormStack>
                    ) : (
                        <EmptyNotice role={'status'}>
                            <strong>Social sign-in is not configured.</strong>
                            <span>
                                An administrator needs to enable at least one sign-in provider in Admin &rarr; Settings
                                &rarr; Auth before users can sign in.
                            </span>
                        </EmptyNotice>
                    )}
                    <Hint>
                        One account works with every enabled provider. Use any provider with the same verified email
                        address to sign in or link an existing account.
                    </Hint>
                </LoginFormContainer>
            )}
        </Formik>
    );
};

export default LoginContainer;
