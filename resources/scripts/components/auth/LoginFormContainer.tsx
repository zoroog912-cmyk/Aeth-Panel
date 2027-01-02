import React, { forwardRef } from 'react';
import { Form } from 'formik';
import styled, { createGlobalStyle, keyframes } from 'styled-components/macro';
import { Link } from 'react-router-dom';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import FlashMessageRender from '@/components/FlashMessageRender';
import { ArrowRightIcon, CloudGlyphIcon, LockIcon } from '@/components/auth/AuthIcons';
import Theme3DScene from '@/components/elements/Theme3DScene';

type Props = React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & {
    title?: string;
    subtitle?: string;
    eyebrow?: string;
};

const AuthGlobalStyles = createGlobalStyle`
    html,
    body,
    body[class],
    #app {
        height: 100vh !important;
        height: 100dvh !important;
        min-height: 0 !important;
        max-height: 100dvh !important;
        overflow: hidden !important;
        overscroll-behavior: none !important;
    }

    .grecaptcha-badge {
        visibility: hidden !important;
        opacity: 0 !important;
        pointer-events: none !important;
    }
`;

const drift = keyframes`
    0% {
        transform: translate3d(0, 0, 0) scale(1);
    }
    100% {
        transform: translate3d(22px, -24px, 0) scale(1.06);
    }
`;

const rise = keyframes`
    from {
        opacity: 0;
        transform: translateY(14px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const spin = keyframes`
    to {
        transform: rotate(360deg);
    }
`;

const Page = styled.main`
    position: fixed;
    inset: 0;
    isolation: isolate;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100vh;
    height: 100dvh;
    overflow: hidden;
    overscroll-behavior: none;
    touch-action: manipulation;
    padding: clamp(16px, 3vh, 32px) 24px;
    background: var(--aeth-auth-page-bg);
    color: var(--aeth-auth-text);

    @media (max-width: 639px) {
        padding: max(14px, env(safe-area-inset-top)) 16px max(14px, env(safe-area-inset-bottom));
    }

    @media (max-height: 620px) {
        padding: max(10px, env(safe-area-inset-top)) 16px max(10px, env(safe-area-inset-bottom));
    }
`;

const Backdrop = styled.div`
    position: absolute;
    inset: 0;
    z-index: -3;
    background: var(--aeth-auth-backdrop);
`;

const GridOverlay = styled.div`
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    background-image: linear-gradient(var(--aeth-auth-grid-line) 1px, transparent 1px),
        linear-gradient(90deg, var(--aeth-auth-grid-line) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(ellipse 78% 72% at 50% 42%, #000 22%, transparent 86%);
    -webkit-mask-image: radial-gradient(ellipse 78% 72% at 50% 42%, #000 22%, transparent 86%);
`;

const OrbOne = styled.div`
    position: absolute;
    z-index: -1;
    top: -210px;
    right: -170px;
    width: 460px;
    height: 460px;
    border-radius: 9999px;
    background: radial-gradient(
        circle at 30% 30%,
        var(--aeth-orb-blue),
        var(--aeth-orb-blue-soft) 60%,
        transparent 72%
    );
    filter: blur(72px);
    opacity: 0.55;
    pointer-events: none;
    will-change: transform;
    backface-visibility: hidden;
    animation: ${drift} 16s ease-in-out infinite alternate;

    @media (max-width: 639px) {
        top: -170px;
        right: -150px;
        width: 320px;
        height: 320px;
        opacity: 0.4;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const OrbTwo = styled.div`
    position: absolute;
    z-index: -1;
    bottom: -230px;
    left: -180px;
    width: 480px;
    height: 480px;
    border-radius: 9999px;
    background: radial-gradient(circle at 60% 40%, var(--aeth-orb-cyan), var(--aeth-orb-navy) 62%, transparent 74%);
    filter: blur(84px);
    opacity: 0.48;
    pointer-events: none;
    will-change: transform;
    backface-visibility: hidden;
    animation: ${drift} 20s 1s ease-in-out infinite alternate-reverse;

    @media (max-width: 639px) {
        bottom: -180px;
        left: -160px;
        width: 320px;
        height: 320px;
        opacity: 0.32;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Shell = styled.div`
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 20px;
    width: 100%;
    max-width: 440px;
    max-height: 100%;
    will-change: transform, opacity;
    animation: ${rise} 520ms cubic-bezier(0.22, 1, 0.36, 1) both;

    @media (max-width: 639px) {
        gap: 16px;
    }

    @media (max-height: 680px) {
        gap: 12px;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Brand = styled.div`
    display: flex;
    flex: none;
    align-items: center;
    gap: 12px;
`;

const LogoMark = styled.div<{ $hasLogo?: boolean }>`
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 13px;
    background: ${({ $hasLogo }) => ($hasLogo ? 'transparent' : 'var(--aeth-logo-bg)')};
    color: var(--aeth-logo-color);
    box-shadow: ${({ $hasLogo }) => ($hasLogo ? 'none' : 'var(--aeth-logo-shadow)')};
    transition: box-shadow 220ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1);

    svg {
        width: 27px;
        height: 27px;
    }

    img {
        width: 100%;
        height: 100%;
        border-radius: 13px;
        object-fit: contain;
    }

    &:hover {
        transform: ${({ $hasLogo }) => ($hasLogo ? 'none' : 'translateY(-2px) rotate(-4deg)')};
        box-shadow: ${({ $hasLogo }) => ($hasLogo ? 'none' : 'var(--aeth-logo-shadow-hover)')};
    }

    @media (max-width: 639px) {
        width: 42px;
        height: 42px;
        border-radius: 12px;

        svg {
            width: 25px;
            height: 25px;
        }

        img {
            border-radius: 12px;
        }
    }
`;

const BrandCopy = styled.div`
    display: flex;
    flex-direction: column;
    gap: 3px;
`;

const BrandName = styled.div`
    font-size: 21px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    color: var(--aeth-auth-brand-name);
`;

const BrandTagline = styled.div`
    font-size: 9.5px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--aeth-auth-brand-tagline);
`;

const Card = styled.div`
    position: relative;
    overflow-x: hidden;
    overflow-y: auto;
    min-height: 0;
    width: 100%;
    padding: 36px 34px 32px;
    scrollbar-width: thin;
    scrollbar-color: var(--aeth-auth-divider) transparent;

    &::-webkit-scrollbar {
        width: 6px;
    }

    &::-webkit-scrollbar-thumb {
        border-radius: 999px;
        background: var(--aeth-auth-divider);
    }
    border-radius: 26px;
    border: 1px solid var(--aeth-auth-card-border);
    background: var(--aeth-auth-card-bg);
    box-shadow: var(--aeth-auth-card-shadow);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 12%;
        right: 12%;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--aeth-auth-card-shine), transparent);
    }

    &::after {
        content: '';
        position: absolute;
        top: -140px;
        right: -120px;
        width: 220px;
        height: 220px;
        border-radius: 9999px;
        background: radial-gradient(circle, var(--aeth-auth-card-orb), transparent 68%);
        pointer-events: none;
    }

    @media (max-width: 639px) {
        padding: 26px 22px 22px;
        border-radius: 24px;
    }

    @media (max-height: 680px) {
        padding: 24px 24px 20px;
        border-radius: 22px;
    }

    @media (max-width: 360px) {
        padding: 22px 18px 20px;
    }
`;

const CardHeader = styled.div`
    position: relative;
    z-index: 1;
    margin-bottom: 22px;

    @media (max-height: 680px) {
        margin-bottom: 16px;
    }
`;

const CardEyebrow = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 12px;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.17em;
    text-transform: uppercase;
    color: var(--aeth-auth-eyebrow);
`;

const CardEyebrowDot = styled.span`
    width: 5px;
    height: 5px;
    border-radius: 999px;
    background: var(--aeth-tone-neutral-dot);
    box-shadow: 0 0 10px var(--aeth-tone-neutral-border);
`;

const Title = styled.h2`
    margin: 0;
    font-size: 28px;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.025em;
    color: var(--aeth-auth-title);

    @media (max-width: 639px) {
        font-size: 26px;
    }
`;

const Subtitle = styled.p`
    margin: 10px 0 0;
    font-size: 14px;
    line-height: 1.65;
    color: var(--aeth-auth-subtitle);
`;

const FlashArea = styled.div`
    position: relative;
    z-index: 1;
    margin-bottom: 18px;

    &:empty {
        display: none;
    }
`;

const FormContainer = styled.div`
    position: relative;
    z-index: 1;
`;

const Footer = styled.footer`
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 6px 14px;
    width: 100%;
    padding: 0 8px;
    font-size: 11px;
    text-align: center;
    color: var(--aeth-auth-footer);
`;

const FooterSecurity = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;

    svg {
        width: 13px;
        height: 13px;
        color: var(--aeth-tone-online-dot);
    }
`;

export const FormStack = styled.div`
    display: flex;
    flex-direction: column;
    gap: 18px;

    @media (max-width: 639px) {
        gap: 14px;
    }
`;

export const AuthPrompt = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 4px 8px;
    color: var(--aeth-auth-muted);
    font-size: 12px;
    line-height: 1.4;
`;

export const AuthFootLinks = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    margin-top: 22px;
    padding-top: 18px;
    border-top: 1px solid var(--aeth-auth-divider);
    text-align: center;
`;

export const AuthLink = styled(Link)`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 32px;
    padding: 4px 6px;
    margin: -4px -6px;
    color: var(--aeth-auth-link);
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.03em;
    text-decoration: none;
    transition: color 150ms ease, opacity 150ms ease;

    &:hover {
        color: var(--aeth-auth-link-hover);
    }

    &:focus-visible {
        outline: none;
        border-radius: 6px;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }
`;

export const AuthTextButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 32px;
    margin: -4px -6px;
    padding: 4px 6px;
    border: 0;
    background: transparent;
    color: var(--aeth-auth-link);
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.03em;
    cursor: pointer;
    transition: color 150ms ease;

    &:hover {
        color: var(--aeth-auth-link-hover);
    }

    &:focus-visible {
        outline: none;
        border-radius: 6px;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }
`;

const SubmitButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    min-height: 52px;
    padding: 0 22px;
    border-radius: 14px;
    border: 1px solid var(--aeth-accent-border);
    background: var(--aeth-accent-gradient);
    color: var(--aeth-on-accent);
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.01em;
    cursor: pointer;
    box-shadow: 0 16px 32px -16px var(--aeth-glow-strong), inset 0 1px 0 rgba(255, 255, 255, 0.22);
    transition: transform 150ms ease, box-shadow 150ms ease, filter 150ms ease;

    &:hover:not(:disabled) {
        filter: brightness(1.08);
        transform: translateY(-1px);
        box-shadow: 0 20px 38px -16px var(--aeth-glow-strong), inset 0 1px 0 rgba(255, 255, 255, 0.24);
    }

    &:active:not(:disabled) {
        transform: translateY(0) scale(0.995);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 4px var(--aeth-focus-ring), 0 16px 32px -16px var(--aeth-glow-strong);
    }

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }

    svg {
        width: 18px;
        height: 18px;
        transition: transform 180ms ease;
    }

    &:hover:not(:disabled) svg {
        transform: translateX(2px);
    }
`;

const ButtonSpinner = styled.span`
    width: 17px;
    height: 17px;
    border-radius: 9999px;
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-top-color: #ffffff;
    animation: ${spin} 800ms linear infinite;
`;

interface AuthButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    isLoading?: boolean;
}

export const AuthButton = ({ children, isLoading = false, disabled, type = 'submit', ...props }: AuthButtonProps) => (
    <SubmitButton type={type} disabled={disabled || isLoading} aria-busy={isLoading || undefined} {...props}>
        {isLoading ? <ButtonSpinner aria-hidden={true} /> : null}
        <span>{children}</span>
        {!isLoading ? <ArrowRightIcon /> : null}
    </SubmitButton>
);

const LoginFormContainer = forwardRef<HTMLFormElement, Props>(
    ({ title, subtitle, eyebrow, children, ...props }, ref) => {
        const siteName = useStoreState((state: ApplicationStore) => state.settings.data?.name) || 'Krypton Hosting';
        const tagline = useStoreState((state: ApplicationStore) => state.settings.data?.tagline) || '';
        const logoUrl =
            useStoreState((state: ApplicationStore) => state.settings.data?.logoUrl) ||
            '/images/branding/krypton-hosting-logo.png';

        return (
            <Page>
                <AuthGlobalStyles />
                <Backdrop />
                <GridOverlay />
                <OrbOne />
                <OrbTwo />
                <Theme3DScene variant={'left'} />
                <Theme3DScene variant={'right'} />
                <Shell>
                    <Brand aria-label={siteName}>
                        <LogoMark $hasLogo={Boolean(logoUrl)}>
                            {logoUrl ? <img src={logoUrl} alt={''} /> : <CloudGlyphIcon />}
                        </LogoMark>
                        <BrandCopy>
                            <BrandName>{siteName}</BrandName>
                            {tagline ? <BrandTagline>{tagline}</BrandTagline> : null}
                        </BrandCopy>
                    </Brand>

                    <Card>
                        <CardHeader>
                            <CardEyebrow>
                                <CardEyebrowDot />
                                {eyebrow || 'Secure Access'}
                            </CardEyebrow>
                            {title ? <Title>{title}</Title> : null}
                            {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
                        </CardHeader>
                        <FlashArea>
                            <FlashMessageRender />
                        </FlashArea>
                        <FormContainer>
                            <Form noValidate {...props} ref={ref}>
                                {children}
                            </Form>
                        </FormContainer>
                    </Card>

                    <Footer>
                        <span>
                            &copy; {new Date().getFullYear()} {siteName}
                        </span>
                        <FooterSecurity>
                            <LockIcon />
                            Secure control panel
                        </FooterSecurity>
                    </Footer>
                </Shell>
            </Page>
        );
    }
);

LoginFormContainer.displayName = 'LoginFormContainer';

export default LoginFormContainer;
