import React, { forwardRef } from 'react';
import { Form } from 'formik';
import styled, { createGlobalStyle, keyframes } from 'styled-components/macro';
import { Link } from 'react-router-dom';
import FlashMessageRender from '@/components/FlashMessageRender';
import { ArrowRightIcon, CloudGlyphIcon, LockIcon } from '@/components/auth/AuthIcons';

type Props = React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & {
    title?: string;
    subtitle?: string;
    eyebrow?: string;
};

const HideRecaptchaBadge = createGlobalStyle`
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
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    min-height: 100vh;
    min-height: 100dvh;
    overflow-x: hidden;
    padding: 36px 24px;
    background: #061326;
    color: #f4f8ff;

    @media (max-width: 639px) {
        padding: max(20px, env(safe-area-inset-top)) 16px max(24px, env(safe-area-inset-bottom));
    }
`;

const Backdrop = styled.div`
    position: absolute;
    inset: 0;
    z-index: -3;
    background: radial-gradient(900px 620px at 50% -10%, rgba(37, 99, 235, 0.34), transparent 62%),
        radial-gradient(820px 640px at 94% 100%, rgba(14, 165, 233, 0.2), transparent 66%),
        linear-gradient(155deg, #050f20 0%, #071a36 48%, #051327 100%);
`;

const GridOverlay = styled.div`
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    background-image: linear-gradient(rgba(137, 184, 255, 0.055) 1px, transparent 1px),
        linear-gradient(90deg, rgba(137, 184, 255, 0.055) 1px, transparent 1px);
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
        rgba(96, 165, 250, 0.42),
        rgba(37, 99, 235, 0.08) 60%,
        transparent 72%
    );
    filter: blur(72px);
    opacity: 0.55;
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
    background: radial-gradient(
        circle at 60% 40%,
        rgba(14, 165, 233, 0.28),
        rgba(29, 78, 216, 0.06) 62%,
        transparent 74%
    );
    filter: blur(84px);
    opacity: 0.48;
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
    gap: 22px;
    width: 100%;
    max-width: 440px;
    animation: ${rise} 550ms ease both;

    @media (max-width: 639px) {
        gap: 18px;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Brand = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`;

const LogoMark = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 46px;
    height: 46px;
    border-radius: 13px;
    background: linear-gradient(145deg, #ffffff 0%, #dbeafe 100%);
    color: #2563eb;
    box-shadow: 0 14px 34px -14px rgba(96, 165, 250, 0.9), inset 0 1px 0 #ffffff;

    svg {
        width: 27px;
        height: 27px;
    }

    @media (max-width: 639px) {
        width: 42px;
        height: 42px;
        border-radius: 12px;

        svg {
            width: 25px;
            height: 25px;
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
    color: #ffffff;
`;

const BrandTagline = styled.div`
    font-size: 9.5px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: rgba(168, 203, 255, 0.72);
`;

const Card = styled.div`
    position: relative;
    overflow: hidden;
    width: 100%;
    padding: 36px 34px 32px;
    border-radius: 26px;
    border: 1px solid rgba(132, 181, 255, 0.18);
    background: linear-gradient(165deg, rgba(13, 39, 78, 0.82) 0%, rgba(6, 22, 47, 0.9) 100%);
    box-shadow: 0 40px 90px -36px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(3, 10, 24, 0.4),
        inset 0 1px 0 rgba(255, 255, 255, 0.08);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 12%;
        right: 12%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.6), transparent);
    }

    &::after {
        content: '';
        position: absolute;
        top: -140px;
        right: -120px;
        width: 220px;
        height: 220px;
        border-radius: 9999px;
        background: radial-gradient(circle, rgba(59, 130, 246, 0.24), transparent 68%);
        pointer-events: none;
    }

    @media (max-width: 639px) {
        padding: 28px 22px 24px;
        border-radius: 24px;
    }

    @media (max-width: 360px) {
        padding: 24px 18px 22px;
    }
`;

const CardHeader = styled.div`
    position: relative;
    z-index: 1;
    margin-bottom: 24px;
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
    color: rgba(147, 197, 253, 0.9);
`;

const CardEyebrowDot = styled.span`
    width: 5px;
    height: 5px;
    border-radius: 999px;
    background: #60a5fa;
    box-shadow: 0 0 10px rgba(96, 165, 250, 0.9);
`;

const Title = styled.h2`
    margin: 0;
    font-size: 28px;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.025em;
    color: #ffffff;

    @media (max-width: 639px) {
        font-size: 26px;
    }
`;

const Subtitle = styled.p`
    margin: 10px 0 0;
    font-size: 14px;
    line-height: 1.65;
    color: rgba(180, 205, 240, 0.76);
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
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 6px 14px;
    width: 100%;
    padding: 0 8px;
    font-size: 11px;
    text-align: center;
    color: rgba(146, 176, 216, 0.6);
`;

const FooterSecurity = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;

    svg {
        width: 13px;
        height: 13px;
        color: rgba(134, 239, 172, 0.75);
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
    color: rgba(180, 205, 240, 0.72);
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
    border-top: 1px solid rgba(126, 176, 255, 0.1);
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
    color: #9ecbff;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.03em;
    text-decoration: none;
    transition: color 150ms ease, opacity 150ms ease;

    &:hover {
        color: #ffffff;
    }

    &:focus-visible {
        outline: none;
        border-radius: 6px;
        box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.28);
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
    color: #9ecbff;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.03em;
    cursor: pointer;
    transition: color 150ms ease;

    &:hover {
        color: #ffffff;
    }

    &:focus-visible {
        outline: none;
        border-radius: 6px;
        box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.28);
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
    border: 1px solid rgba(147, 197, 253, 0.35);
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 55%, #1d8cf8 100%);
    color: #ffffff;
    font-family: inherit;
    font-size: 15px;
    font-weight: 600;
    letter-spacing: 0.01em;
    cursor: pointer;
    box-shadow: 0 16px 32px -16px rgba(37, 99, 235, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.22);
    transition: transform 150ms ease, box-shadow 150ms ease, filter 150ms ease;

    &:hover:not(:disabled) {
        filter: brightness(1.08);
        transform: translateY(-1px);
        box-shadow: 0 20px 38px -16px rgba(37, 99, 235, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.24);
    }

    &:active:not(:disabled) {
        transform: translateY(0) scale(0.995);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.32), 0 16px 32px -16px rgba(37, 99, 235, 0.85);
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

export default forwardRef<HTMLFormElement, Props>(({ title, subtitle, eyebrow, children, ...props }, ref) => (
    <Page>
        <HideRecaptchaBadge />
        <Backdrop />
        <GridOverlay />
        <OrbOne />
        <OrbTwo />
        <Shell>
            <Brand aria-label={'AethCloud'}>
                <LogoMark>
                    <CloudGlyphIcon />
                </LogoMark>
                <BrandCopy>
                    <BrandName>AethCloud</BrandName>
                    <BrandTagline>Game Server Hosting Panel</BrandTagline>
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
                <span>&copy; {new Date().getFullYear()} AethCloud</span>
                <FooterSecurity>
                    <LockIcon />
                    Secure control panel
                </FooterSecurity>
            </Footer>
        </Shell>
    </Page>
));
