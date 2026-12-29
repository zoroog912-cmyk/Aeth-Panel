import React from 'react';
import styled from 'styled-components/macro';
import classNames from 'classnames';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
import { useThemeMode } from '@/themeMode';

interface Props {
    className?: string;
    floating?: boolean;
    compact?: boolean;
}

const Toggle = styled.div<{ $floating?: boolean; $compact?: boolean }>`
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border-radius: 999px;
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    box-shadow: 0 10px 22px -14px var(--aeth-glow), inset 0 1px 0 var(--aeth-card-highlight);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    transition: border-color 180ms ease, box-shadow 180ms ease;

    ${(props) =>
        props.$floating &&
        `
        position: fixed;
        top: max(16px, env(safe-area-inset-top));
        right: 16px;
        z-index: 70;
    `}

    &:hover {
        border-color: var(--aeth-card-border-hover);
        box-shadow: 0 14px 28px -14px var(--aeth-glow-strong), inset 0 1px 0 var(--aeth-card-highlight);
    }

    & > button {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: ${(props) => (props.$compact ? '30px' : '34px')};
        height: ${(props) => (props.$compact ? '28px' : '30px')};
        padding: 0;
        border: 0;
        border-radius: 999px;
        background: transparent;
        color: var(--aeth-text-muted);
        cursor: pointer;
        transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background 180ms ease, color 180ms ease,
            box-shadow 180ms ease;

        svg {
            width: 13px;
            height: 13px;
            transition: transform 180ms ease, filter 180ms ease;
        }

        &:hover {
            color: var(--aeth-text-strong);
            transform: translateY(-1px);
            background: var(--aeth-hover-bg);

            svg {
                transform: scale(1.1);
            }
        }

        &:active {
            transform: translateY(0) scale(0.95);
        }

        &[aria-pressed='true'] {
            color: #ffffff;
            background: linear-gradient(160deg, #3b82f6 0%, #2563eb 55%, #1d4ed8 100%);
            box-shadow: 0 6px 14px -8px rgba(37, 99, 235, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.3);

            svg {
                filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.45));
            }
        }

        &:focus-visible {
            outline: none;
            box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.35);
        }
    }

    @media (prefers-reduced-motion: reduce) {
        &,
        & > button,
        & > button svg {
            transition: none;
        }
    }
`;

const ThemeToggle = ({ className, floating, compact }: Props) => {
    const { theme, setTheme } = useThemeMode();

    return (
        <Toggle
            className={classNames('aeth-theme-toggle', className)}
            $floating={floating}
            $compact={compact}
            role={'group'}
            aria-label={'Color theme'}
        >
            <button
                type={'button'}
                aria-label={'Light mode'}
                title={'Light mode'}
                aria-pressed={theme === 'light'}
                onClick={() => setTheme('light')}
            >
                <FontAwesomeIcon icon={faSun} />
            </button>
            <button
                type={'button'}
                aria-label={'Dark mode'}
                title={'Dark mode'}
                aria-pressed={theme === 'dark'}
                onClick={() => setTheme('dark')}
            >
                <FontAwesomeIcon icon={faMoon} />
            </button>
        </Toggle>
    );
};

export default ThemeToggle;
