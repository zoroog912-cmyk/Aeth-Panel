import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import styled, { css, keyframes } from 'styled-components/macro';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faCheck,
    faClock,
    faCopy,
    faExclamationTriangle,
    faNetworkWired,
    faServer,
    faSyncAlt,
} from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import getPublicServerStatus, { PublicServerStatus, ServerStatusError } from '@/api/server/getPublicServerStatus';
import { ArrowRightIcon, CloudGlyphIcon, ShieldCheckIcon } from '@/components/auth/AuthIcons';

const POLL_INTERVAL = 10000;

const rise = keyframes`
    from {
        opacity: 0;
        transform: translateY(18px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
`;

const drift = keyframes`
    0% {
        transform: translate3d(0, 0, 0) scale(1);
    }
    100% {
        transform: translate3d(24px, -26px, 0) scale(1.06);
    }
`;

const floatY = keyframes`
    0% {
        transform: translateY(-12px);
    }
    100% {
        transform: translateY(14px);
    }
`;

const cubeSpin = keyframes`
    from {
        transform: rotateX(-24deg) rotateY(0deg);
    }
    to {
        transform: rotateX(-24deg) rotateY(360deg);
    }
`;

const pulse = keyframes`
    0% {
        box-shadow: 0 0 0 0 currentColor;
        opacity: 1;
    }
    70% {
        box-shadow: 0 0 0 9px transparent;
        opacity: 0.85;
    }
    100% {
        box-shadow: 0 0 0 0 transparent;
        opacity: 1;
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
    flex-direction: column;
    width: 100%;
    min-height: 100vh;
    min-height: 100dvh;
    overflow: hidden;
    background: #050f20;
    color: #f4f8ff;
`;

const Backdrop = styled.div`
    position: absolute;
    inset: 0;
    z-index: -4;
    background: radial-gradient(1000px 660px at 50% -12%, rgba(37, 99, 235, 0.36), transparent 62%),
        radial-gradient(820px 640px at 96% 100%, rgba(14, 165, 233, 0.2), transparent 66%),
        linear-gradient(155deg, #040d1c 0%, #071a36 48%, #040f22 100%);
`;

const GridOverlay = styled.div`
    position: absolute;
    inset: 0;
    z-index: -3;
    pointer-events: none;
    background-image: linear-gradient(rgba(137, 184, 255, 0.055) 1px, transparent 1px),
        linear-gradient(90deg, rgba(137, 184, 255, 0.055) 1px, transparent 1px);
    background-size: 48px 48px;
    mask-image: radial-gradient(ellipse 82% 74% at 50% 40%, #000 20%, transparent 88%);
    -webkit-mask-image: radial-gradient(ellipse 82% 74% at 50% 40%, #000 20%, transparent 88%);
`;

const Floor = styled.div`
    position: absolute;
    left: -30%;
    right: -30%;
    bottom: -26%;
    height: 62%;
    z-index: -3;
    pointer-events: none;
    background-image: linear-gradient(rgba(96, 165, 250, 0.16) 1px, transparent 1px),
        linear-gradient(90deg, rgba(96, 165, 250, 0.16) 1px, transparent 1px);
    background-size: 64px 64px;
    transform: perspective(560px) rotateX(64deg);
    transform-origin: center top;
    mask-image: radial-gradient(ellipse 60% 72% at 50% 0%, #000 8%, transparent 74%);
    -webkit-mask-image: radial-gradient(ellipse 60% 72% at 50% 0%, #000 8%, transparent 74%);
    opacity: 0.55;
`;

const OrbOne = styled.div`
    position: absolute;
    z-index: -2;
    top: -220px;
    right: -170px;
    width: 470px;
    height: 470px;
    border-radius: 9999px;
    background: radial-gradient(
        circle at 30% 30%,
        rgba(96, 165, 250, 0.42),
        rgba(37, 99, 235, 0.08) 60%,
        transparent 72%
    );
    filter: blur(76px);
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
    z-index: -2;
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
    filter: blur(88px);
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

const CubeScene = styled.div<{ $size: number; $top: string; $left?: string; $right?: string; $delay: string }>`
    position: absolute;
    top: ${(props) => props.$top};
    left: ${(props) => props.$left ?? 'auto'};
    right: ${(props) => props.$right ?? 'auto'};
    z-index: -1;
    width: ${(props) => props.$size}px;
    height: ${(props) => props.$size}px;
    perspective: 700px;
    pointer-events: none;
    opacity: 0.6;
    animation: ${floatY} 9s ease-in-out ${(props) => props.$delay} infinite alternate;

    @media (max-width: 1099px) {
        display: none;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const CubeBody = styled.div`
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    animation: ${cubeSpin} 26s linear infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
        transform: rotateX(-24deg) rotateY(38deg);
    }
`;

const CubeFace = styled.span<{ $transform: string }>`
    position: absolute;
    inset: 0;
    border-radius: 10px;
    border: 1px solid rgba(147, 197, 253, 0.4);
    background: linear-gradient(135deg, rgba(59, 130, 246, 0.32), rgba(14, 165, 233, 0.05));
    box-shadow: inset 0 0 24px rgba(96, 165, 250, 0.22);
    transform: ${(props) => props.$transform};
`;

const FloatingCube = ({
    size,
    top,
    left,
    right,
    delay,
}: {
    size: number;
    top: string;
    left?: string;
    right?: string;
    delay: string;
}) => {
    const half = size / 2;

    return (
        <CubeScene $size={size} $top={top} $left={left} $right={right} $delay={delay} aria-hidden={true}>
            <CubeBody>
                <CubeFace $transform={`translateZ(${half}px)`} />
                <CubeFace $transform={`rotateY(180deg) translateZ(${half}px)`} />
                <CubeFace $transform={`rotateY(90deg) translateZ(${half}px)`} />
                <CubeFace $transform={`rotateY(-90deg) translateZ(${half}px)`} />
                <CubeFace $transform={`rotateX(90deg) translateZ(${half}px)`} />
                <CubeFace $transform={`rotateX(-90deg) translateZ(${half}px)`} />
            </CubeBody>
        </CubeScene>
    );
};

const Header = styled.header`
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    max-width: 1120px;
    margin: 0 auto;
    padding: 26px 24px 0;

    @media (max-width: 639px) {
        padding: 20px 16px 0;
    }
`;

const Brand = styled(Link)`
    display: inline-flex;
    align-items: center;
    gap: 12px;
    text-decoration: none;
`;

const LogoMark = styled.span`
    display: flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 44px;
    height: 44px;
    border-radius: 13px;
    background: linear-gradient(145deg, #ffffff 0%, #dbeafe 100%);
    color: #2563eb;
    box-shadow: 0 14px 34px -14px rgba(96, 165, 250, 0.9), inset 0 1px 0 #ffffff;
    transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;

    svg {
        width: 26px;
        height: 26px;
    }

    ${Brand}:hover & {
        transform: translateY(-2px) rotate(-4deg) scale(1.04);
        box-shadow: 0 20px 40px -14px rgba(96, 165, 250, 1), inset 0 1px 0 #ffffff;
    }

    @media (max-width: 639px) {
        width: 40px;
        height: 40px;
        border-radius: 12px;

        svg {
            width: 23px;
            height: 23px;
        }
    }
`;

const BrandCopy = styled.span`
    display: flex;
    flex-direction: column;
    gap: 3px;
`;

const BrandName = styled.span`
    font-size: 20px;
    font-weight: 700;
    line-height: 1.1;
    letter-spacing: -0.02em;
    color: #ffffff;
`;

const BrandTagline = styled.span`
    font-size: 9.5px;
    font-weight: 600;
    line-height: 1.2;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: rgba(168, 203, 255, 0.72);
`;

const PanelLink = styled(Link)`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 42px;
    padding: 0 18px;
    border-radius: 13px;
    border: 1px solid rgba(147, 197, 253, 0.22);
    background: linear-gradient(160deg, rgba(30, 64, 128, 0.62), rgba(7, 24, 52, 0.72));
    color: #e6f1ff;
    font-size: 13px;
    font-weight: 600;
    letter-spacing: 0.02em;
    text-decoration: none;
    box-shadow: 0 12px 26px -14px rgba(0, 0, 0, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, box-shadow 180ms ease,
        background 180ms ease;

    svg {
        width: 16px;
        height: 16px;
        transition: transform 180ms ease;
    }

    &:hover {
        transform: translateY(-2px);
        border-color: rgba(147, 197, 253, 0.5);
        background: linear-gradient(160deg, rgba(37, 99, 235, 0.72), rgba(12, 40, 88, 0.82));
        box-shadow: 0 18px 34px -14px rgba(37, 99, 235, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.16);
        color: #ffffff;
    }

    &:hover svg {
        transform: translateX(3px);
    }

    &:active {
        transform: translateY(0) scale(0.98);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.28), 0 18px 34px -14px rgba(37, 99, 235, 0.75);
    }

    @media (max-width: 479px) {
        min-height: 38px;
        padding: 0 13px;
        font-size: 12px;
    }
`;

const Main = styled.div`
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    width: 100%;
    padding: 34px 20px 44px;

    @media (max-width: 639px) {
        padding: 24px 14px 32px;
    }
`;

const Stage = styled.div`
    display: flex;
    justify-content: center;
    width: 100%;
    max-width: 860px;
    perspective: 1400px;
`;

const Card = styled.section`
    --rx: 0deg;
    --ry: 0deg;
    --mx: 50%;
    --my: 50%;

    position: relative;
    width: 100%;
    padding: 34px 34px 26px;
    border-radius: 30px;
    border: 1px solid rgba(132, 181, 255, 0.2);
    background: linear-gradient(
        155deg,
        rgba(14, 42, 84, 0.86) 0%,
        rgba(6, 21, 46, 0.94) 62%,
        rgba(5, 16, 36, 0.97) 100%
    );
    box-shadow: 0 50px 110px -44px rgba(0, 0, 0, 0.92), 0 26px 64px -34px rgba(37, 99, 235, 0.55),
        0 0 0 1px rgba(3, 10, 24, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.09);
    backdrop-filter: blur(24px);
    -webkit-backdrop-filter: blur(24px);
    transform: perspective(1400px) rotateX(var(--rx)) rotateY(var(--ry));
    transform-style: preserve-3d;
    transition: transform 320ms cubic-bezier(0.22, 1, 0.36, 1), border-color 280ms ease, box-shadow 280ms ease;
    animation: ${rise} 550ms ease both;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        height: 1px;
        border-radius: 999px;
        background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.7), transparent);
        pointer-events: none;
    }

    &::after {
        content: '';
        position: absolute;
        inset: 0;
        z-index: 1;
        border-radius: inherit;
        background: radial-gradient(
            circle at var(--mx) var(--my),
            rgba(147, 197, 253, 0.16),
            rgba(96, 165, 250, 0.04) 28%,
            transparent 48%
        );
        opacity: 0;
        transition: opacity 280ms ease;
        pointer-events: none;
    }

    &:hover {
        border-color: rgba(147, 197, 253, 0.38);
        box-shadow: 0 60px 130px -44px rgba(0, 0, 0, 0.95), 0 34px 74px -32px rgba(37, 99, 235, 0.7),
            0 0 0 1px rgba(59, 130, 246, 0.22), inset 0 1px 0 rgba(255, 255, 255, 0.12);
    }

    &:hover::after {
        opacity: 1;
    }

    @media (max-width: 639px) {
        padding: 24px 18px 20px;
        border-radius: 24px;
    }

    @media (prefers-reduced-motion: reduce) {
        animation: none;
        transition: none;
    }
`;

const CardTop = styled.div`
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 12px;
    margin-bottom: 24px;
`;

const ToneValues = {
    online: { text: '#6ee7b7', dot: '#34d399', bg: 'rgba(16, 185, 129, 0.14)', border: 'rgba(52, 211, 153, 0.4)' },
    pending: { text: '#fcd34d', dot: '#fbbf24', bg: 'rgba(245, 158, 11, 0.14)', border: 'rgba(251, 191, 36, 0.42)' },
    offline: { text: '#fda4af', dot: '#fb7185', bg: 'rgba(244, 63, 94, 0.14)', border: 'rgba(251, 113, 133, 0.42)' },
    suspended: { text: '#fdba74', dot: '#fb923c', bg: 'rgba(249, 115, 22, 0.14)', border: 'rgba(251, 146, 60, 0.42)' },
    neutral: { text: '#bfdbfe', dot: '#60a5fa', bg: 'rgba(59, 130, 246, 0.14)', border: 'rgba(96, 165, 250, 0.4)' },
};

type Tone = keyof typeof ToneValues;

const StatusBadge = styled.div<{ $tone: Tone }>`
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 8px 14px 8px 12px;
    border-radius: 999px;
    border: 1px solid ${(props) => ToneValues[props.$tone].border};
    background: ${(props) => ToneValues[props.$tone].bg};
    color: ${(props) => ToneValues[props.$tone].text};
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.1), 0 10px 22px -14px rgba(0, 0, 0, 0.8);
`;

const BadgeDot = styled.span<{ $tone: Tone }>`
    position: relative;
    width: 9px;
    height: 9px;
    border-radius: 999px;
    background: ${(props) => ToneValues[props.$tone].dot};
    color: ${(props) => ToneValues[props.$tone].dot};
    box-shadow: 0 0 12px ${(props) => ToneValues[props.$tone].dot};
    animation: ${pulse} 2.2s ease-out infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const TopActions = styled.div`
    display: inline-flex;
    align-items: center;
    gap: 10px;
`;

const LiveTag = styled.div<{ $stale: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 7px 12px;
    border-radius: 999px;
    border: 1px solid ${(props) => (props.$stale ? 'rgba(251, 191, 36, 0.35)' : 'rgba(126, 176, 255, 0.18)')};
    background: rgba(5, 17, 36, 0.55);
    color: ${(props) => (props.$stale ? '#fcd34d' : 'rgba(191, 219, 254, 0.85)')};
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;

    span {
        color: rgba(148, 184, 232, 0.6);
        font-weight: 600;
        letter-spacing: 0.06em;
    }
`;

const LiveDot = styled.span<{ $stale: boolean }>`
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: ${(props) => (props.$stale ? '#fbbf24' : '#34d399')};
    box-shadow: 0 0 10px ${(props) => (props.$stale ? '#fbbf24' : '#34d399')};
    animation: ${pulse} 1.8s ease-out infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const RefreshButton = styled.button<{ $spinning?: boolean }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    padding: 0;
    border-radius: 12px;
    border: 1px solid rgba(126, 176, 255, 0.18);
    background: linear-gradient(160deg, rgba(23, 54, 100, 0.7), rgba(6, 19, 40, 0.78));
    color: rgba(191, 219, 254, 0.85);
    cursor: pointer;
    box-shadow: 0 10px 20px -12px rgba(0, 0, 0, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.08);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, color 180ms ease,
        box-shadow 180ms ease;

    svg {
        width: 14px;
        height: 14px;
        ${(props) => props.$spinning && `animation: ${spin} 900ms linear infinite;`}
    }

    &:hover:not(:disabled) {
        transform: translateY(-2px) rotate(8deg);
        border-color: rgba(147, 197, 253, 0.5);
        color: #ffffff;
        box-shadow: 0 16px 26px -12px rgba(37, 99, 235, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.14);
    }

    &:active:not(:disabled) {
        transform: translateY(0) scale(0.95);
    }

    &:disabled {
        opacity: 0.65;
        cursor: default;
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.28);
    }
`;

const Identity = styled.div`
    position: relative;
    z-index: 2;
    transform: translateZ(26px);
    margin-bottom: 26px;
`;

const ServerName = styled.h1`
    margin: 0;
    font-size: clamp(28px, 5vw, 40px);
    font-weight: 700;
    line-height: 1.12;
    letter-spacing: -0.03em;
    color: #ffffff;
    overflow-wrap: anywhere;

    @media (max-width: 639px) {
        font-size: 27px;
    }
`;

const ServerMeta = styled.p`
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 6px 10px;
    margin: 10px 0 0;
    font-size: 12px;
    line-height: 1.4;
    color: rgba(160, 190, 230, 0.72);
    letter-spacing: 0.04em;

    strong {
        color: rgba(191, 219, 254, 0.9);
        font-weight: 600;
    }

    code {
        padding: 2px 7px;
        border-radius: 6px;
        border: 1px solid rgba(126, 176, 255, 0.14);
        background: rgba(4, 14, 30, 0.55);
        color: rgba(147, 197, 253, 0.85);
        font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
        font-size: 11px;
        letter-spacing: 0.02em;
        overflow-wrap: anywhere;
    }
`;

const MetricsGrid = styled.div`
    position: relative;
    z-index: 2;
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 16px;
    transform-style: preserve-3d;

    @media (max-width: 819px) {
        grid-template-columns: 1fr;
        gap: 12px;
    }
`;

const MetricTile = styled.div<{ $tone?: Tone; $interactive?: boolean }>`
    --tile-rx: 0deg;
    --tile-ry: 0deg;

    position: relative;
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-height: 148px;
    padding: 18px 18px 16px;
    border-radius: 20px;
    border: 1px solid rgba(126, 176, 255, 0.14);
    background: linear-gradient(158deg, rgba(24, 56, 104, 0.62) 0%, rgba(7, 23, 49, 0.82) 100%);
    box-shadow: 0 22px 40px -26px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255, 255, 255, 0.08),
        inset 0 -1px 0 rgba(2, 8, 20, 0.6);
    transform: translateZ(36px);
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease,
        background 220ms ease;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 14px;
        right: 14px;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.45), transparent);
        opacity: 0.7;
    }

    ${(props) =>
        props.$interactive !== false &&
        css`
            &:hover {
                transform: translateZ(58px) translateY(-5px);
                border-color: rgba(147, 197, 253, 0.42);
                background: linear-gradient(158deg, rgba(33, 76, 138, 0.72) 0%, rgba(8, 28, 60, 0.88) 100%);
                box-shadow: 0 30px 54px -24px rgba(0, 0, 0, 0.95), 0 20px 44px -22px rgba(37, 99, 235, 0.62),
                    inset 0 1px 0 rgba(255, 255, 255, 0.12);
            }
        `}

    @media (max-width: 819px) {
        min-height: 0;
        transform: none;

        &:hover {
            transform: translateY(-3px);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover {
            transform: none;
        }
    }
`;

const MetricHead = styled.div`
    display: flex;
    align-items: center;
    gap: 10px;
`;

const IconTile = styled.span<{ $tone: Tone }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    width: 34px;
    height: 34px;
    border-radius: 11px;
    border: 1px solid ${(props) => ToneValues[props.$tone].border};
    background: linear-gradient(150deg, rgba(37, 99, 235, 0.5), rgba(8, 30, 64, 0.85));
    color: ${(props) => ToneValues[props.$tone].text};
    font-size: 14px;
    box-shadow: 0 12px 22px -12px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.2);
    transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;

    ${MetricTile}:hover & {
        transform: translateY(-2px) rotate(-4deg) scale(1.05);
        box-shadow: 0 16px 26px -12px rgba(37, 99, 235, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.26);
    }
`;

const MetricLabel = styled.span`
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: rgba(147, 197, 253, 0.8);
`;

const MetricValue = styled.div<{ $tone?: Tone; $mono?: boolean }>`
    margin-top: auto;
    font-family: ${(props) => (props.$mono ? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace' : 'inherit')};
    font-size: ${(props) => (props.$mono ? '19px' : '26px')};
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: ${(props) => (props.$mono ? '-0.02em' : '-0.025em')};
    color: ${(props) => (props.$tone ? ToneValues[props.$tone].text : '#ffffff')};
    font-variant-numeric: tabular-nums;
    overflow-wrap: anywhere;
    transition: transform 220ms ease;

    ${MetricTile}:hover & {
        transform: translateZ(16px);
    }

    @media (max-width: 639px) {
        font-size: ${(props) => (props.$mono ? '17px' : '24px')};
    }
`;

const MetricSub = styled.div`
    font-size: 11.5px;
    line-height: 1.45;
    color: rgba(148, 175, 214, 0.7);
`;

const AddressRow = styled.div`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 10px;
    margin-top: auto;

    ${MetricValue} {
        margin-top: 0;
        min-width: 0;
    }
`;

const CopyButton = styled.button<{ $copied: boolean }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    flex: none;
    min-height: 32px;
    padding: 0 11px;
    border-radius: 10px;
    border: 1px solid ${(props) => (props.$copied ? 'rgba(52, 211, 153, 0.45)' : 'rgba(126, 176, 255, 0.2)')};
    background: ${(props) =>
        props.$copied
            ? 'linear-gradient(160deg, rgba(16, 185, 129, 0.32), rgba(6, 40, 34, 0.8))'
            : 'linear-gradient(160deg, rgba(30, 64, 128, 0.58), rgba(6, 20, 44, 0.78))'};
    color: ${(props) => (props.$copied ? '#a7f3d0' : '#c7ddff')};
    font-family: inherit;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    box-shadow: 0 8px 16px -10px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, color 180ms ease,
        box-shadow 180ms ease;

    svg {
        width: 11px;
        height: 11px;
    }

    &:hover {
        transform: translateY(-2px);
        border-color: rgba(147, 197, 253, 0.5);
        color: #ffffff;
        box-shadow: 0 14px 22px -10px rgba(37, 99, 235, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.16);
    }

    &:active {
        transform: translateY(0) scale(0.96);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.3);
    }

    @media (max-width: 380px) {
        padding: 0 9px;

        span {
            display: none;
        }
    }
`;

const CardFooter = styled.div`
    position: relative;
    z-index: 2;
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 8px 16px;
    margin-top: 24px;
    padding-top: 16px;
    border-top: 1px solid rgba(126, 176, 255, 0.1);
    font-size: 11.5px;
    line-height: 1.5;
    color: rgba(146, 176, 216, 0.64);
    transform: translateZ(18px);
`;

const FooterNote = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;

    svg {
        width: 13px;
        height: 13px;
        color: rgba(134, 239, 172, 0.72);
    }
`;

const StateCard = styled(Card)`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 46px 32px 40px;
    animation: ${rise} 420ms ease both;
`;

const StateIcon = styled.div<{ $tone: Tone }>`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 68px;
    height: 68px;
    margin-bottom: 20px;
    border-radius: 20px;
    border: 1px solid ${(props) => ToneValues[props.$tone].border};
    background: linear-gradient(150deg, rgba(37, 99, 235, 0.42), rgba(7, 24, 50, 0.9));
    color: ${(props) => ToneValues[props.$tone].text};
    font-size: 26px;
    box-shadow: 0 24px 44px -20px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255, 255, 255, 0.16);
`;

const StateTitle = styled.h1`
    margin: 0;
    font-size: clamp(24px, 4vw, 32px);
    font-weight: 700;
    letter-spacing: -0.025em;
    color: #ffffff;
`;

const StateMessage = styled.p`
    max-width: 440px;
    margin: 10px 0 0;
    font-size: 14px;
    line-height: 1.65;
    color: rgba(180, 205, 240, 0.76);
`;

const StateActions = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 24px;
`;

const PrimaryAction = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 9px;
    min-height: 46px;
    padding: 0 20px;
    border-radius: 13px;
    border: 1px solid rgba(147, 197, 253, 0.36);
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 55%, #1d8cf8 100%);
    color: #ffffff;
    font-family: inherit;
    font-size: 13.5px;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 16px 32px -16px rgba(37, 99, 235, 0.85), inset 0 1px 0 rgba(255, 255, 255, 0.22);
    transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 160ms ease, filter 160ms ease;

    svg {
        width: 14px;
        height: 14px;
    }

    &:hover {
        transform: translateY(-2px);
        filter: brightness(1.08);
        box-shadow: 0 22px 40px -16px rgba(37, 99, 235, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.24);
    }

    &:active {
        transform: translateY(0) scale(0.98);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.32), 0 16px 32px -16px rgba(37, 99, 235, 0.85);
    }
`;

const GhostAction = styled(Link)`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 46px;
    padding: 0 20px;
    border-radius: 13px;
    border: 1px solid rgba(126, 176, 255, 0.2);
    background: rgba(7, 24, 52, 0.55);
    color: #cfe3ff;
    font-size: 13.5px;
    font-weight: 600;
    text-decoration: none;
    transition: transform 160ms ease, border-color 160ms ease, background 160ms ease, color 160ms ease;

    &:hover {
        transform: translateY(-2px);
        border-color: rgba(147, 197, 253, 0.45);
        background: rgba(23, 54, 100, 0.7);
        color: #ffffff;
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 4px rgba(96, 165, 250, 0.28);
    }
`;

const LoaderRing = styled.span`
    width: 46px;
    height: 46px;
    margin-bottom: 20px;
    border-radius: 999px;
    border: 3px solid rgba(126, 176, 255, 0.18);
    border-top-color: #60a5fa;
    box-shadow: 0 0 26px -6px rgba(96, 165, 250, 0.55);
    animation: ${spin} 900ms linear infinite;

    @media (prefers-reduced-motion: reduce) {
        animation-duration: 2.4s;
    }
`;

const Footer = styled.footer`
    position: relative;
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-wrap: wrap;
    gap: 6px 14px;
    width: 100%;
    padding: 0 20px max(22px, env(safe-area-inset-bottom));
    font-size: 11px;
    text-align: center;
    color: rgba(146, 176, 216, 0.58);
`;

const formatUptime = (totalSeconds: number): string => {
    const seconds = Math.max(0, Math.floor(totalSeconds));
    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    const pad = (value: number) => String(value).padStart(2, '0');

    if (days > 0) {
        return `${days}d ${pad(hours)}h ${pad(minutes)}m ${pad(secs)}s`;
    }

    return `${pad(hours)}h ${pad(minutes)}m ${pad(secs)}s`;
};

const getStateMeta = (status: PublicServerStatus): { tone: Tone; badge: string; title: string; detail: string } => {
    if (status.suspended) {
        return {
            tone: 'suspended',
            badge: 'Suspended',
            title: 'Server Suspended',
            detail: 'This server is currently suspended.',
        };
    }

    switch (status.state) {
        case 'running':
            return {
                tone: 'online',
                badge: 'Running',
                title: 'Running',
                detail: 'Server is online and accepting connections.',
            };
        case 'starting':
            return {
                tone: 'pending',
                badge: 'Starting',
                title: 'Starting',
                detail: 'Server is booting up. This may take a moment.',
            };
        case 'stopping':
            return {
                tone: 'pending',
                badge: 'Stopping',
                title: 'Stopping',
                detail: 'Server is shutting down.',
            };
        default:
            return {
                tone: 'offline',
                badge: 'Offline',
                title: 'Offline',
                detail: 'Server is not running right now.',
            };
    }
};

const ServerStatusContainer = () => {
    const { uuid } = useParams<{ uuid?: string }>();
    const isAuthenticated = useStoreState((state: ApplicationStore) => !!state.user.data?.uuid);

    const [status, setStatus] = useState<PublicServerStatus | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [stale, setStale] = useState(false);
    const [error, setError] = useState<{ message: string; status?: number } | null>(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [fetchedAt, setFetchedAt] = useState(0);
    const [now, setNow] = useState(() => Date.now());
    const [copied, setCopied] = useState(false);

    const hasStatusRef = useRef(false);
    const cardRef = useRef<HTMLElement>(null);
    const copyTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

    useEffect(() => {
        document.title = status ? `${status.name} • Server Status | AethCloud` : 'Server Status | AethCloud';
    }, [status?.name]);

    useEffect(() => {
        hasStatusRef.current = false;
        setStatus(null);
        setError(null);
        setStale(false);
        setLoading(true);
        setCopied(false);
    }, [uuid]);

    useEffect(() => {
        let active = true;
        let timer: ReturnType<typeof setTimeout> | undefined;

        if (!uuid) {
            setLoading(false);
            setError({ message: 'No server ID was provided.', status: 404 });
            return;
        }

        if (!hasStatusRef.current) {
            setLoading(true);
        }

        const load = async () => {
            try {
                const data = await getPublicServerStatus(uuid);
                if (!active) return;

                hasStatusRef.current = true;
                setStatus(data);
                setError(null);
                setStale(false);
                setFetchedAt(Date.now());
            } catch (err) {
                if (!active) return;

                const isStatusError = err instanceof ServerStatusError;
                const code = isStatusError ? (err as ServerStatusError).status : undefined;

                if (code === 404) {
                    hasStatusRef.current = false;
                    setStatus(null);
                    setError({ message: 'We could not find a server with that ID.', status: 404 });
                    return;
                }

                if (hasStatusRef.current) {
                    setStale(true);
                } else {
                    setError({
                        message: isStatusError && err ? err.message : 'Unable to load server status.',
                    });
                }
            } finally {
                if (active) {
                    setLoading(false);
                    setRefreshing(false);
                }
            }

            if (active) {
                timer = setTimeout(load, POLL_INTERVAL);
            }
        };

        load();

        return () => {
            active = false;
            if (timer) clearTimeout(timer);
        };
    }, [uuid, reloadKey]);

    useEffect(() => {
        const interval = setInterval(() => setNow(Date.now()), 1000);

        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        return () => {
            if (copyTimer.current) clearTimeout(copyTimer.current);
        };
    }, []);

    const manualRefresh = useCallback(() => {
        setRefreshing(true);
        setReloadKey((key) => key + 1);
    }, []);

    const meta = useMemo(() => (status ? getStateMeta(status) : null), [status]);

    const liveUptime = useMemo(() => {
        if (!status) return 0;
        const elapsed = status.running && fetchedAt ? Math.max(0, Math.floor((now - fetchedAt) / 1000)) : 0;
        return status.uptime + elapsed;
    }, [status, fetchedAt, now]);

    const address = status?.ip ? `${status.ip}${status.port ? `:${status.port}` : ''}` : null;

    const copyAddress = async () => {
        if (!address) return;

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(address);
            }
        } catch {
            // Clipboard permissions may be denied; the address remains selectable.
        }

        setCopied(true);
        if (copyTimer.current) clearTimeout(copyTimer.current);
        copyTimer.current = setTimeout(() => setCopied(false), 1800);
    };

    const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
        if (event.pointerType !== 'mouse' || !status || !cardRef.current) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

        const rect = cardRef.current.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;

        cardRef.current.style.setProperty('--rx', `${((0.5 - y) * 6).toFixed(2)}deg`);
        cardRef.current.style.setProperty('--ry', `${((x - 0.5) * 8).toFixed(2)}deg`);
        cardRef.current.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        cardRef.current.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    };

    const resetTilt = () => {
        const card = cardRef.current;
        if (!card) return;

        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
        card.style.setProperty('--mx', '50%');
        card.style.setProperty('--my', '50%');
    };

    useEffect(() => {
        resetTilt();
    }, [status?.uuid, error]);

    const renderContent = () => {
        if (loading && !status) {
            return (
                <StateCard aria-busy={true} aria-live='polite'>
                    <LoaderRing aria-hidden={true} />
                    <StateTitle>Checking server status</StateTitle>
                    <StateMessage>
                        Fetching the latest live status from the node. This only takes a moment.
                    </StateMessage>
                </StateCard>
            );
        }

        if (error && !status) {
            const notFound = error.status === 404;

            return (
                <StateCard role={'alert'}>
                    <StateIcon $tone={notFound ? 'neutral' : 'offline'}>
                        <FontAwesomeIcon icon={notFound ? faServer : faExclamationTriangle} />
                    </StateIcon>
                    <StateTitle>{notFound ? 'Server Not Found' : 'Status Unavailable'}</StateTitle>
                    <StateMessage>
                        {notFound
                            ? 'We could not find a server with that ID. Double-check the status link and try again.'
                            : error.message}
                    </StateMessage>
                    <StateActions>
                        {!notFound && (
                            <PrimaryAction type={'button'} onClick={manualRefresh}>
                                <FontAwesomeIcon icon={faSyncAlt} />
                                Try again
                            </PrimaryAction>
                        )}
                        <GhostAction to={'/auth/login'}>Go to AethCloud</GhostAction>
                    </StateActions>
                </StateCard>
            );
        }

        if (!status || !meta) {
            return null;
        }

        const uptimeActive = status.running || status.state === 'starting' || status.state === 'stopping';

        return (
            <Card ref={cardRef} aria-live='polite'>
                <CardTop>
                    <StatusBadge $tone={meta.tone}>
                        <BadgeDot $tone={meta.tone} />
                        {meta.badge}
                    </StatusBadge>
                    <TopActions>
                        <LiveTag $stale={stale}>
                            <LiveDot $stale={stale} />
                            {stale ? 'Reconnecting' : 'Live'}
                            <span>· 10s</span>
                        </LiveTag>
                        <RefreshButton
                            type={'button'}
                            onClick={manualRefresh}
                            disabled={loading || refreshing}
                            $spinning={refreshing || (loading && !!status)}
                            aria-label={'Refresh status'}
                            title={'Refresh status'}
                        >
                            <FontAwesomeIcon icon={faSyncAlt} />
                        </RefreshButton>
                    </TopActions>
                </CardTop>

                <Identity>
                    <ServerName>{status.name}</ServerName>
                    <ServerMeta>
                        <span>
                            Status: <strong>{meta.title}</strong>
                        </span>
                        {status.identifier && (
                            <span>
                                ID: <strong>{status.identifier}</strong>
                            </span>
                        )}
                        <code>{status.uuid}</code>
                    </ServerMeta>
                </Identity>

                <MetricsGrid>
                    <MetricTile $tone={meta.tone} $interactive={false}>
                        <MetricHead>
                            <IconTile $tone={meta.tone}>
                                <FontAwesomeIcon icon={meta.tone === 'online' ? faServer : faExclamationTriangle} />
                            </IconTile>
                            <MetricLabel>Status</MetricLabel>
                        </MetricHead>
                        <MetricValue $tone={meta.tone}>{meta.title}</MetricValue>
                        <MetricSub>{meta.detail}</MetricSub>
                    </MetricTile>

                    <MetricTile $tone={'neutral'}>
                        <MetricHead>
                            <IconTile $tone={'neutral'}>
                                <FontAwesomeIcon icon={faNetworkWired} />
                            </IconTile>
                            <MetricLabel>Server IP</MetricLabel>
                        </MetricHead>
                        {address ? (
                            <AddressRow>
                                <MetricValue $mono={true} title={address}>
                                    {address}
                                </MetricValue>
                                <CopyButton
                                    type={'button'}
                                    onClick={copyAddress}
                                    $copied={copied}
                                    aria-label={'Copy server address'}
                                    title={'Copy server address'}
                                >
                                    <FontAwesomeIcon icon={copied ? faCheck : faCopy} />
                                    <span>{copied ? 'Copied' : 'Copy'}</span>
                                </CopyButton>
                            </AddressRow>
                        ) : (
                            <MetricValue $mono={true}>Unavailable</MetricValue>
                        )}
                        <MetricSub>Default server address</MetricSub>
                    </MetricTile>

                    <MetricTile $tone={status.running ? 'online' : meta.tone} $interactive={false}>
                        <MetricHead>
                            <IconTile $tone={status.running ? 'online' : meta.tone}>
                                <FontAwesomeIcon icon={faClock} />
                            </IconTile>
                            <MetricLabel>Uptime</MetricLabel>
                        </MetricHead>
                        <MetricValue $mono={true} $tone={uptimeActive ? undefined : meta.tone}>
                            {uptimeActive && liveUptime > 0
                                ? formatUptime(liveUptime)
                                : uptimeActive
                                ? 'Starting…'
                                : '—'}
                        </MetricValue>
                        <MetricSub>
                            {uptimeActive ? 'Live counter, updates every second' : 'Server is not running'}
                        </MetricSub>
                    </MetricTile>
                </MetricsGrid>

                <CardFooter>
                    <span>
                        Last checked{' '}
                        {fetchedAt
                            ? new Date(fetchedAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                  second: '2-digit',
                              })
                            : 'just now'}
                        {stale ? ' · retrying automatically' : ' · auto-refreshes every 10 seconds'}
                    </span>
                    <FooterNote>
                        <ShieldCheckIcon />
                        AethCloud live status
                    </FooterNote>
                </CardFooter>
            </Card>
        );
    };

    return (
        <Page>
            <Backdrop />
            <GridOverlay />
            <Floor />
            <OrbOne />
            <OrbTwo />
            <FloatingCube size={74} top={'17%'} left={'7%'} delay={'0s'} />
            <FloatingCube size={52} top={'64%'} right={'8%'} delay={'-5s'} />
            <FloatingCube size={38} top={'28%'} right={'13%'} delay={'-8s'} />

            <Header>
                <Brand to={isAuthenticated ? '/' : '/auth/login'} aria-label={'AethCloud'}>
                    <LogoMark>
                        <CloudGlyphIcon />
                    </LogoMark>
                    <BrandCopy>
                        <BrandName>AethCloud</BrandName>
                        <BrandTagline>Live Server Status</BrandTagline>
                    </BrandCopy>
                </Brand>
                <PanelLink to={isAuthenticated ? '/' : '/auth/login'}>
                    {isAuthenticated ? 'Open Panel' : 'Sign In'}
                    <ArrowRightIcon />
                </PanelLink>
            </Header>

            <Main>
                <Stage onPointerMove={handlePointerMove} onPointerLeave={resetTilt}>
                    {renderContent()}
                </Stage>
            </Main>

            <Footer>
                <span>&copy; {new Date().getFullYear()} AethCloud</span>
                <span>·</span>
                <span>Real-time server status</span>
            </Footer>
        </Page>
    );
};

export default ServerStatusContainer;
