import React, { forwardRef } from 'react';
import { Form } from 'formik';
import styled, { keyframes } from 'styled-components/macro';
import { Link } from 'react-router-dom';
import FlashMessageRender from '@/components/FlashMessageRender';
import { ArrowRightIcon, CloudGlyphIcon, LockIcon } from '@/components/auth/AuthIcons';

type Props = React.DetailedHTMLProps<React.FormHTMLAttributes<HTMLFormElement>, HTMLFormElement> & {
    title?: string;
    subtitle?: string;
};

const drift = keyframes`
    0% {
        transform: translate3d(0, 0, 0) scale(1);
    }
    100% {
        transform: translate3d(26px, -28px, 0) scale(1.07);
    }
`;

const pulse = keyframes`
    0%,
    100% {
        opacity: 1;
    }
    50% {
        opacity: 0.45;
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
    padding: 40px 32px;
    background: #061326;
    color: #f4f8ff;

    @media (max-width: 1023px) {
        align-items: flex-start;
        padding: max(20px, env(safe-area-inset-top)) 16px max(28px, env(safe-area-inset-bottom));
    }
`;

const Backdrop = styled.div`
    position: absolute;
    inset: 0;
    z-index: -3;
    background: radial-gradient(1000px 700px at 8% 10%, rgba(37, 99, 235, 0.3), transparent 62%),
        radial-gradient(900px 700px at 92% 88%, rgba(14, 165, 233, 0.18), transparent 65%),
        linear-gradient(135deg, #050f20 0%, #071a36 48%, #051327 100%);
`;

const GridOverlay = styled.div`
    position: absolute;
    inset: 0;
    z-index: -2;
    pointer-events: none;
    background-image: linear-gradient(rgba(137, 184, 255, 0.055) 1px, transparent 1px),
        linear-gradient(90deg, rgba(137, 184, 255, 0.055) 1px, transparent 1px);
    background-size: 52px 52px;
    mask-image: radial-gradient(ellipse 85% 85% at 50% 45%, #000 30%, transparent 88%);
    -webkit-mask-image: radial-gradient(ellipse 85% 85% at 50% 45%, #000 30%, transparent 88%);
`;

const OrbOne = styled.div`
    position: absolute;
    z-index: -1;
    top: -190px;
    right: -150px;
    width: 480px;
    height: 480px;
    border-radius: 9999px;
    background: radial-gradient(
        circle at 30% 30%,
        rgba(96, 165, 250, 0.45),
        rgba(37, 99, 235, 0.08) 60%,
        transparent 72%
    );
    filter: blur(70px);
    opacity: 0.55;
    animation: ${drift} 14s ease-in-out infinite alternate;

    @media (max-width: 1023px) {
        top: -140px;
        right: -140px;
        width: 330px;
        height: 330px;
        opacity: 0.42;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const OrbTwo = styled.div`
    position: absolute;
    z-index: -1;
    bottom: -240px;
    left: -180px;
    width: 520px;
    height: 520px;
    border-radius: 9999px;
    background: radial-gradient(
        circle at 60% 40%,
        rgba(14, 165, 233, 0.3),
        rgba(29, 78, 216, 0.06) 62%,
        transparent 74%
    );
    filter: blur(84px);
    opacity: 0.5;
    animation: ${drift} 18s 1s ease-in-out infinite alternate-reverse;

    @media (max-width: 1023px) {
        bottom: -180px;
        left: -160px;
        width: 340px;
        height: 340px;
        opacity: 0.34;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Layout = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1.06fr) minmax(400px, 0.94fr);
    align-items: center;
    gap: clamp(32px, 5vw, 76px);
    width: 100%;
    max-width: 1180px;

    @media (max-width: 1023px) {
        grid-template-columns: minmax(0, 1fr);
        gap: 22px;
        max-width: 460px;
    }
`;

const Showcase = styled.section`
    display: flex;
    flex-direction: column;
    gap: 42px;
    padding: 12px 0;
    animation: ${rise} 600ms ease both;

    @media (max-width: 1023px) {
        display: none;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Brand = styled.div`
    display: flex;
    align-items: center;
    gap: 14px;
`;

const LogoMark = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 48px;
    height: 48px;
    border-radius: 14px;
    background: linear-gradient(145deg, #ffffff 0%, #dbeafe 100%);
    color: #2563eb;
    box-shadow: 0 14px 34px -14px rgba(96, 165, 250, 0.9), inset 0 1px 0 #ffffff;

    svg {
        width: 29px;
        height: 29px;
    }
`;

const BrandCopy = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
`;

const BrandName = styled.div`
    font-size: 22px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    color: #ffffff;
`;

const BrandTagline = styled.div`
    font-size: 10px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.19em;
    text-transform: uppercase;
    color: rgba(168, 203, 255, 0.72);
`;

const Hero = styled.div`
    max-width: 570px;
`;

const Eyebrow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 20px;
    font-size: 11px;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: rgba(164, 201, 255, 0.82);
`;

const EyebrowLine = styled.span`
    display: inline-block;
    width: 28px;
    height: 1px;
    background: linear-gradient(90deg, rgba(147, 197, 253, 0.95), transparent);
`;

const HeroTitle = styled.h1`
    margin: 0;
    font-size: clamp(44px, 4.5vw, 66px);
    font-weight: 700;
    line-height: 1.02;
    letter-spacing: -0.035em;
    color: #f8fbff;
`;

const HeroAccent = styled.span`
    display: block;
    background: linear-gradient(100deg, #93c5fd 0%, #62a8ff 45%, #c7e2ff 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
`;

const HeroText = styled.p`
    max-width: 520px;
    margin: 22px 0 0;
    font-size: 16px;
    line-height: 1.7;
    color: rgba(191, 216, 250, 0.78);
`;

const FeatureRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 26px;
`;

const featureTones = {
    blue: 'rgba(96, 165, 250, 0.55)',
    cyan: 'rgba(34, 211, 238, 0.55)',
    green: 'rgba(52, 211, 153, 0.55)',
};

const FeatureChip = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 8px 14px;
    border-radius: 999px;
    border: 1px solid rgba(126, 176, 255, 0.16);
    background: rgba(10, 31, 64, 0.52);
    color: rgba(213, 230, 255, 0.86);
    font-size: 12px;
    font-weight: 500;
    letter-spacing: 0.01em;
`;

const ChipDot = styled.span<{ $tone: keyof typeof featureTones }>`
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: ${(props) => featureTones[props.$tone]};
    box-shadow: 0 0 10px ${(props) => featureTones[props.$tone]};
`;

const StatusCard = styled.div`
    width: 100%;
    max-width: 390px;
    padding: 18px 18px 16px;
    border-radius: 24px;
    border: 1px solid rgba(128, 177, 255, 0.18);
    background: linear-gradient(155deg, rgba(12, 37, 74, 0.78), rgba(6, 22, 46, 0.74));
    box-shadow: 0 30px 70px -30px rgba(0, 0, 0, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.07);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    animation: ${rise} 700ms 120ms ease both;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const StatusHeader = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
    padding: 0 2px;
`;

const StatusLabel = styled.div`
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(167, 202, 255, 0.74);
`;

const OnlinePill = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border-radius: 999px;
    border: 1px solid rgba(52, 211, 153, 0.25);
    background: rgba(16, 185, 129, 0.1);
    color: #86efac;
    font-size: 10px;
    font-weight: 600;
    letter-spacing: 0.06em;
    text-transform: uppercase;
`;

const LiveDot = styled.span`
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: #34d399;
    box-shadow: 0 0 10px rgba(52, 211, 153, 0.9);
    animation: ${pulse} 2.4s ease-in-out infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const StatusRow = styled.div<{ $active?: boolean }>`
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 11px 12px;
    border-radius: 12px;
    border: 1px solid rgba(126, 176, 255, 0.09);
    background: rgba(6, 20, 42, 0.55);

    & + & {
        margin-top: 8px;
    }

    ${(props) => props.$active && 'border-color: rgba(52, 211, 153, 0.2);'};
`;

const RowDot = styled.span<{ $tone: 'green' | 'blue' }>`
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: ${(props) => (props.$tone === 'green' ? '#34d399' : '#60a5fa')};
    box-shadow: 0 0 10px
        ${(props) => (props.$tone === 'green' ? 'rgba(52, 211, 153, 0.75)' : 'rgba(96, 165, 250, 0.75)')};
`;

const Bar = styled.span<{ $width: string; $dim?: boolean }>`
    display: block;
    flex: none;
    width: ${(props) => props.$width};
    height: 5px;
    border-radius: 999px;
    background: ${(props) => (props.$dim ? 'rgba(125, 165, 225, 0.16)' : 'rgba(139, 183, 248, 0.32)')};
`;

const StatusFooter = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-top: 14px;
    padding: 2px 4px 0;
    font-size: 11px;
    color: rgba(166, 196, 235, 0.7);
`;

const StatusTime = styled.span`
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 10px;
    font-variant-numeric: tabular-nums;
    letter-spacing: 0.04em;
    color: rgba(190, 224, 180, 0.88);
`;

const FormSide = styled.section`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 20px;
    width: 100%;
    animation: ${rise} 550ms 50ms ease both;

    @media (max-width: 1023px) {
        align-items: stretch;
        gap: 18px;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const MobileHeader = styled.div`
    display: none;
    flex-direction: column;
    gap: 16px;
    padding: 2px 2px 0;

    @media (max-width: 1023px) {
        display: flex;
    }
`;

const MobileLogoRow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;

    & > ${LogoMark} {
        width: 42px;
        height: 42px;
        border-radius: 12px;

        svg {
            width: 25px;
            height: 25px;
        }
    }
`;

const MobileTagline = styled.div`
    font-size: 23px;
    font-weight: 700;
    line-height: 1.18;
    letter-spacing: -0.025em;
    color: #ffffff;

    span {
        background: linear-gradient(100deg, #93c5fd 0%, #62a8ff 50%, #c7e2ff 100%);
        -webkit-background-clip: text;
        background-clip: text;
        color: transparent;
    }
`;

const Card = styled.div`
    position: relative;
    overflow: hidden;
    width: 100%;
    max-width: 480px;
    padding: 38px 36px 30px;
    border-radius: 28px;
    border: 1px solid rgba(132, 181, 255, 0.18);
    background: linear-gradient(165deg, rgba(13, 39, 78, 0.78) 0%, rgba(6, 22, 47, 0.88) 100%);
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

    @media (max-width: 1023px) {
        max-width: 100%;
        padding: 28px 24px 24px;
        border-radius: 24px;
    }

    @media (max-width: 360px) {
        padding: 24px 18px 22px;
    }
`;

const CardHeader = styled.div`
    position: relative;
    z-index: 1;
    margin-bottom: 26px;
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
    font-size: 30px;
    font-weight: 600;
    line-height: 1.15;
    letter-spacing: -0.025em;
    color: #ffffff;

    @media (max-width: 1023px) {
        font-size: 27px;
    }
`;

const Subtitle = styled.p`
    margin: 12px 0 0;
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
    justify-content: space-between;
    gap: 12px;
    width: 100%;
    max-width: 480px;
    padding: 0 4px;
    font-size: 11px;
    color: rgba(146, 176, 216, 0.62);

    @media (max-width: 1023px) {
        flex-direction: column;
        gap: 8px;
        max-width: 100%;
        text-align: center;
    }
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
`;

export const AuthFootLinks = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12px;
    margin-top: 22px;
    padding-top: 18px;
    border-top: 1px solid rgba(126, 176, 255, 0.1);
    text-align: center;
`;

export const AuthLink = styled(Link)`
    color: #9ecbff;
    font-size: 12px;
    font-weight: 600;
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
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    color: #9ecbff;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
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

export default forwardRef<HTMLFormElement, Props>(({ title, subtitle, children, ...props }, ref) => (
    <Page>
        <Backdrop />
        <GridOverlay />
        <OrbOne />
        <OrbTwo />
        <Layout>
            <Showcase aria-label={'AethCloud panel overview'}>
                <Brand>
                    <LogoMark>
                        <CloudGlyphIcon />
                    </LogoMark>
                    <BrandCopy>
                        <BrandName>AethCloud</BrandName>
                        <BrandTagline>Game Server Hosting Panel</BrandTagline>
                    </BrandCopy>
                </Brand>

                <Hero>
                    <Eyebrow>
                        <EyebrowLine />
                        Game Server Hosting
                    </Eyebrow>
                    <HeroTitle>
                        Your servers,
                        <HeroAccent>one calm place.</HeroAccent>
                    </HeroTitle>
                    <HeroText>
                        Deploy, monitor, and manage game servers from one clean, fast control panel. Live console,
                        backups, databases, and real-time status.
                    </HeroText>
                    <FeatureRow>
                        <FeatureChip>
                            <ChipDot $tone={'blue'} />
                            Live Console
                        </FeatureChip>
                        <FeatureChip>
                            <ChipDot $tone={'cyan'} />
                            Backups &amp; Databases
                        </FeatureChip>
                        <FeatureChip>
                            <ChipDot $tone={'green'} />
                            Real-time Status
                        </FeatureChip>
                    </FeatureRow>
                </Hero>

                <StatusCard aria-hidden={'true'}>
                    <StatusHeader>
                        <StatusLabel>Server Status</StatusLabel>
                        <OnlinePill>
                            <LiveDot />
                            Online
                        </OnlinePill>
                    </StatusHeader>
                    <StatusRow>
                        <RowDot $tone={'green'} />
                        <Bar $width={'42%'} />
                        <Bar $width={'14%'} $dim />
                        <Bar $width={'17%'} $dim />
                    </StatusRow>
                    <StatusRow>
                        <RowDot $tone={'blue'} />
                        <Bar $width={'36%'} />
                        <Bar $width={'13%'} $dim />
                        <Bar $width={'20%'} $dim />
                    </StatusRow>
                    <StatusRow $active>
                        <RowDot $tone={'green'} />
                        <Bar $width={'46%'} />
                        <Bar $width={'12%'} $dim />
                        <Bar $width={'17%'} $dim />
                    </StatusRow>
                    <StatusFooter>
                        <span>Uptime &middot; stable</span>
                        <StatusTime>02:14:38</StatusTime>
                    </StatusFooter>
                </StatusCard>
            </Showcase>

            <FormSide>
                <MobileHeader>
                    <MobileLogoRow>
                        <LogoMark>
                            <CloudGlyphIcon />
                        </LogoMark>
                        <BrandCopy>
                            <BrandName>AethCloud</BrandName>
                            <BrandTagline>Game Server Hosting Panel</BrandTagline>
                        </BrandCopy>
                    </MobileLogoRow>
                    <MobileTagline>
                        Your servers, <span>one calm place.</span>
                    </MobileTagline>
                </MobileHeader>

                <Card>
                    <CardHeader>
                        <CardEyebrow>
                            <CardEyebrowDot />
                            Secure Access
                        </CardEyebrow>
                        {title ? <Title>{title}</Title> : null}
                        {subtitle ? <Subtitle>{subtitle}</Subtitle> : null}
                    </CardHeader>
                    <FlashArea>
                        <FlashMessageRender />
                    </FlashArea>
                    <FormContainer>
                        <Form {...props} ref={ref}>
                            {children}
                        </Form>
                    </FormContainer>
                </Card>

                <Footer>
                    <span>&copy; {new Date().getFullYear()} AethCloud. All rights reserved.</span>
                    <FooterSecurity>
                        <LockIcon />
                        Secure control panel
                    </FooterSecurity>
                </Footer>
            </FormSide>
        </Layout>
    </Page>
));
