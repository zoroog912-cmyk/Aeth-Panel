import React from 'react';
import styled, { keyframes } from 'styled-components/macro';

const floatY = keyframes`
    0% {
        transform: translateY(-9px);
    }
    100% {
        transform: translateY(11px);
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

const orbDrift = keyframes`
    0% {
        transform: translate3d(0, 0, 0) scale(1);
    }
    100% {
        transform: translate3d(18px, -16px, 0) scale(1.06);
    }
`;

const dotPulse = keyframes`
    0% {
        box-shadow: 0 0 0 0 currentColor;
        opacity: 1;
    }
    70% {
        box-shadow: 0 0 0 6px transparent;
        opacity: 0.85;
    }
    100% {
        box-shadow: 0 0 0 0 transparent;
        opacity: 1;
    }
`;

const Hero = styled.section`
    position: relative;
    isolation: isolate;
    display: flex;
    align-items: center;
    gap: 18px;
    margin-bottom: 18px;
    padding: 24px 26px;
    overflow: hidden;
    border-radius: 20px;
    border: 1px solid var(--aeth-status-card-border);
    background: var(--aeth-status-card-bg);
    box-shadow: var(--aeth-status-card-shadow);
    transition: border-color 240ms ease, box-shadow 240ms ease;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 12%;
        right: 12%;
        z-index: 3;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--aeth-status-shine), transparent);
        opacity: 0.75;
        pointer-events: none;
    }

    &:hover {
        border-color: var(--aeth-status-card-border-hover);
        box-shadow: var(--aeth-status-card-shadow-hover);
    }

    @media (max-width: 639px) {
        gap: 14px;
        padding: 18px 16px;
        border-radius: 16px;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;
    }
`;

const Backdrop = styled.div`
    position: absolute;
    inset: 0;
    z-index: 0;
    overflow: hidden;
    pointer-events: none;
`;

const GridOverlay = styled.div`
    position: absolute;
    inset: 0;
    background-image: linear-gradient(var(--aeth-status-grid-line) 1px, transparent 1px),
        linear-gradient(90deg, var(--aeth-status-grid-line) 1px, transparent 1px);
    background-size: 38px 38px;
    mask-image: radial-gradient(ellipse 86% 85% at 78% 45%, #000 10%, transparent 80%);
    -webkit-mask-image: radial-gradient(ellipse 86% 85% at 78% 45%, #000 10%, transparent 80%);
    opacity: 0.85;
`;

const Floor = styled.div`
    position: absolute;
    left: 35%;
    right: -18%;
    bottom: -58%;
    height: 125%;
    background-image: linear-gradient(var(--aeth-status-floor-line) 1px, transparent 1px),
        linear-gradient(90deg, var(--aeth-status-floor-line) 1px, transparent 1px);
    background-size: 46px 46px;
    transform: perspective(520px) rotateX(64deg);
    transform-origin: center top;
    mask-image: radial-gradient(ellipse 62% 70% at 50% 0%, #000 8%, transparent 78%);
    -webkit-mask-image: radial-gradient(ellipse 62% 70% at 50% 0%, #000 8%, transparent 78%);
    opacity: 0.55;

    @media (max-width: 767px) {
        left: -10%;
        right: -10%;
    }
`;

const OrbOne = styled.div`
    position: absolute;
    top: -150px;
    right: -50px;
    width: 300px;
    height: 300px;
    border-radius: 9999px;
    background: radial-gradient(
        circle at 30% 30%,
        var(--aeth-orb-blue),
        var(--aeth-orb-blue-soft) 60%,
        transparent 72%
    );
    filter: blur(42px);
    opacity: 0.65;
    animation: ${orbDrift} 14s ease-in-out infinite alternate;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const OrbTwo = styled.div`
    position: absolute;
    bottom: -170px;
    left: 18%;
    width: 280px;
    height: 280px;
    border-radius: 9999px;
    background: radial-gradient(circle at 60% 40%, var(--aeth-orb-cyan), var(--aeth-orb-navy) 62%, transparent 74%);
    filter: blur(48px);
    opacity: 0.45;
    animation: ${orbDrift} 18s 1s ease-in-out infinite alternate-reverse;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const CubeScene = styled.div<{ $size: number; $top: string; $right: string; $delay: string }>`
    position: absolute;
    top: ${(props) => props.$top};
    right: ${(props) => props.$right};
    z-index: 1;
    width: ${(props) => props.$size}px;
    height: ${(props) => props.$size}px;
    perspective: 680px;
    opacity: 0.62;
    animation: ${floatY} 9s ease-in-out ${(props) => props.$delay} infinite alternate;

    @media (max-width: 1023px) {
        opacity: 0.28;
    }

    @media (max-width: 767px) {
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
    animation: ${cubeSpin} 24s linear infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
        transform: rotateX(-24deg) rotateY(38deg);
    }
`;

const CubeFace = styled.span<{ $transform: string }>`
    position: absolute;
    inset: 0;
    border-radius: 8px;
    border: 1px solid var(--aeth-status-cube-border);
    background: var(--aeth-status-cube-bg);
    box-shadow: var(--aeth-status-cube-shadow);
    transform: ${(props) => props.$transform};
`;

const FloatingCube = ({ size, top, right, delay }: { size: number; top: string; right: string; delay: string }) => {
    const half = size / 2;

    return (
        <CubeScene $size={size} $top={top} $right={right} $delay={delay} aria-hidden={true}>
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

const HeroIcon = styled.div`
    position: relative;
    z-index: 2;
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 58px;
    height: 58px;
    border-radius: 17px;
    border: 1px solid var(--aeth-status-action-border);
    background: var(--aeth-status-icon-bg);
    box-shadow: var(--aeth-status-icon-shadow);
    transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;

    ${Hero}:hover & {
        transform: translateY(-2px) rotate(-4deg) scale(1.04);
        box-shadow: var(--aeth-status-icon-hover-shadow);
    }

    @media (max-width: 639px) {
        width: 48px;
        height: 48px;
        border-radius: 14px;
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        ${Hero}:hover & {
            transform: none;
        }
    }
`;

const MiniCubeScene = styled.span`
    position: relative;
    display: block;
    width: 24px;
    height: 24px;
    perspective: 220px;
`;

const MiniCubeBody = styled.span`
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
    animation: ${cubeSpin} 16s linear infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
        transform: rotateX(-24deg) rotateY(38deg);
    }
`;

const MiniCubeFace = styled.span<{ $transform: string }>`
    position: absolute;
    inset: 0;
    border-radius: 4px;
    border: 1px solid var(--aeth-status-cube-border);
    background: var(--aeth-status-cube-bg);
    box-shadow: var(--aeth-status-cube-shadow);
    transform: ${(props) => props.$transform};
`;

const MiniCube = () => (
    <MiniCubeScene aria-hidden={true}>
        <MiniCubeBody>
            <MiniCubeFace $transform={'translateZ(12px)'} />
            <MiniCubeFace $transform={'rotateY(180deg) translateZ(12px)'} />
            <MiniCubeFace $transform={'rotateY(90deg) translateZ(12px)'} />
            <MiniCubeFace $transform={'rotateY(-90deg) translateZ(12px)'} />
            <MiniCubeFace $transform={'rotateX(90deg) translateZ(12px)'} />
            <MiniCubeFace $transform={'rotateX(-90deg) translateZ(12px)'} />
        </MiniCubeBody>
    </MiniCubeScene>
);

const Copy = styled.div`
    position: relative;
    z-index: 2;
    flex: 1;
    min-width: 0;
`;

const MetaRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px 10px;
    margin-bottom: 6px;
`;

const Eyebrow = styled.span`
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--aeth-status-label);
`;

const Badge = styled.span`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border-radius: 999px;
    border: 1px solid var(--aeth-tone-online-border);
    background: var(--aeth-tone-online-bg);
    color: var(--aeth-tone-online-text);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    box-shadow: var(--aeth-status-badge-shadow);
`;

const BadgeDot = styled.span`
    width: 6px;
    height: 6px;
    border-radius: 999px;
    background: var(--aeth-tone-online-dot);
    color: var(--aeth-tone-online-dot);
    animation: ${dotPulse} 2.4s ease-out infinite;

    @media (prefers-reduced-motion: reduce) {
        animation: none;
    }
`;

const Title = styled.h1`
    margin: 0;
    font-size: clamp(1.35rem, 2.3vw, 1.7rem);
    font-weight: 700;
    line-height: 1.15;
    letter-spacing: -0.02em;
    color: var(--aeth-status-text);
    text-shadow: var(--aeth-heading-shadow);
`;

const Description = styled.p`
    max-width: 680px;
    margin: 0.35rem 0 0;
    font-size: 0.85rem;
    line-height: 1.55;
    color: var(--aeth-status-sub);
`;

export const ActivityListPanel = styled.div`
    position: relative;
    overflow: hidden;
    border-radius: 18px;
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    box-shadow: var(--aeth-card-shadow);

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 10%;
        right: 10%;
        z-index: 2;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--aeth-card-shine), transparent);
        opacity: 0.7;
        pointer-events: none;
    }
`;

interface ActivityHeroProps {
    eyebrow?: string;
    title: string;
    description: string;
    badge?: string;
}

const ActivityHero = ({ eyebrow = 'Audit trail', title, description, badge = 'Live audit' }: ActivityHeroProps) => (
    <Hero>
        <Backdrop aria-hidden={true}>
            <GridOverlay />
            <Floor />
            <OrbOne />
            <OrbTwo />
            <FloatingCube size={58} top={'12%'} right={'5%'} delay={'0s'} />
            <FloatingCube size={32} top={'60%'} right={'17%'} delay={'-5s'} />
            <FloatingCube size={42} top={'20%'} right={'22%'} delay={'-9s'} />
        </Backdrop>
        <HeroIcon aria-hidden={true}>
            <MiniCube />
        </HeroIcon>
        <Copy>
            <MetaRow>
                <Eyebrow>{eyebrow}</Eyebrow>
                {badge ? (
                    <Badge>
                        <BadgeDot />
                        {badge}
                    </Badge>
                ) : null}
            </MetaRow>
            <Title>{title}</Title>
            <Description>{description}</Description>
        </Copy>
    </Hero>
);

export default ActivityHero;
