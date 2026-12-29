import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

export default styled.div<{ $hoverable?: boolean }>`
    position: relative;
    ${tw`flex rounded-xl no-underline text-neutral-200 items-center p-4 border overflow-hidden`};
    border-color: var(--aeth-card-border);
    background: var(--aeth-card-bg);
    box-shadow: var(--aeth-card-shadow);
    transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease,
        background 220ms ease;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 9%;
        right: 9%;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--aeth-card-shine), transparent);
        opacity: 0.55;
        pointer-events: none;
        transition: opacity 220ms ease;
    }

    ${(props) =>
        props.$hoverable !== false &&
        css`
            &:hover {
                transform: translateY(-3px);
                border-color: var(--aeth-card-border-hover);
                background: var(--aeth-card-bg-hover);
                box-shadow: var(--aeth-card-shadow-hover);
            }

            &:hover::before {
                opacity: 1;
            }

            &:active {
                transform: translateY(-1px) scale(0.996);
            }
        `};

    & .icon {
        ${tw`rounded-xl w-16 flex items-center justify-center p-3`};
        color: var(--aeth-icon-tile-color);
        background: var(--aeth-status-icon-bg);
        border: 1px solid var(--aeth-status-action-border);
        box-shadow: var(--aeth-status-icon-shadow);
        transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;
    }

    &:hover .icon {
        transform: translateY(-2px) rotate(-5deg) scale(1.05);
        box-shadow: var(--aeth-status-icon-hover-shadow);
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover,
        &:hover .icon {
            transform: none;
        }
    }
`;
