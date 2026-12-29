import React from 'react';
import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';
import Spinner from '@/components/elements/Spinner';

interface Props {
    isLoading?: boolean;
    size?: 'xsmall' | 'small' | 'large' | 'xlarge';
    color?: 'green' | 'red' | 'primary' | 'grey';
    isSecondary?: boolean;
}

const ButtonStyle = styled.button<Omit<Props, 'isLoading'>>`
    ${tw`relative inline-block rounded-lg p-2 uppercase tracking-wide text-sm border`};
    --aeth-spinner-head: currentColor;
    --aeth-spinner-track: rgba(127, 135, 150, 0.28);
    transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 160ms ease, background-color 160ms ease,
        border-color 160ms ease, color 160ms ease;
    text-shadow: 0 1px 1px rgba(3, 12, 28, 0.35);

    &:active:not(:disabled) {
        transform: translateY(1px);
    }

    ${(props) =>
        ((!props.isSecondary && !props.color) || props.color === 'primary') &&
        css<Props>`
            border-color: rgba(147, 197, 253, 0.45);
            background-color: #2563eb;
            background-image: linear-gradient(160deg, #3b82f6 0%, #2563eb 48%, #1d4ed8 100%);
            color: #f8fbff;
            box-shadow: 0 4px 0 rgba(30, 58, 138, 0.75), 0 14px 24px -14px rgba(37, 99, 235, 0.8),
                inset 0 1px 0 rgba(255, 255, 255, 0.24);

            &:hover:not(:disabled) {
                transform: translateY(-2px);
                background-image: linear-gradient(160deg, #60a5fa 0%, #3b82f6 48%, #2563eb 100%);
                box-shadow: 0 6px 0 rgba(30, 58, 138, 0.7), 0 20px 30px -14px rgba(37, 99, 235, 0.85),
                    inset 0 1px 0 rgba(255, 255, 255, 0.3);
            }
        `};

    ${(props) =>
        props.color === 'grey' &&
        css`
            border-color: var(--aeth-btn-text-border);
            background: var(--aeth-btn-text-bg);
            color: var(--aeth-btn-text-color);
            box-shadow: var(--aeth-btn-text-shadow);

            &:hover:not(:disabled) {
                transform: translateY(-2px);
                background: var(--aeth-btn-text-hover-bg);
                box-shadow: var(--aeth-btn-text-hover-shadow);
            }

            &:active:not(:disabled) {
                box-shadow: var(--aeth-btn-text-active-shadow);
            }
        `};

    ${(props) =>
        props.color === 'green' &&
        css<Props>`
            border-color: rgba(110, 231, 183, 0.45);
            background-color: #10b981;
            background-image: linear-gradient(160deg, #34d399 0%, #10b981 50%, #059669 100%);
            color: #ffffff;
            box-shadow: 0 4px 0 rgba(6, 95, 70, 0.75), 0 14px 24px -14px rgba(5, 150, 105, 0.75),
                inset 0 1px 0 rgba(255, 255, 255, 0.24);

            &:hover:not(:disabled) {
                transform: translateY(-2px);
                background-image: linear-gradient(160deg, #6ee7b7 0%, #34d399 48%, #059669 100%);
                box-shadow: 0 6px 0 rgba(6, 95, 70, 0.7), 0 20px 30px -14px rgba(5, 150, 105, 0.8),
                    inset 0 1px 0 rgba(255, 255, 255, 0.3);
            }
        `};

    ${(props) =>
        props.color === 'red' &&
        css<Props>`
            border-color: rgba(253, 164, 175, 0.45);
            background-color: #e11d48;
            background-image: linear-gradient(160deg, #fb7185 0%, #e11d48 50%, #be123c 100%);
            color: #ffffff;
            box-shadow: 0 4px 0 rgba(136, 19, 55, 0.75), 0 14px 24px -14px rgba(225, 29, 72, 0.8),
                inset 0 1px 0 rgba(255, 255, 255, 0.24);

            &:hover:not(:disabled) {
                transform: translateY(-2px);
                background-image: linear-gradient(160deg, #fda4af 0%, #fb7185 48%, #e11d48 100%);
                box-shadow: 0 6px 0 rgba(136, 19, 55, 0.7), 0 20px 30px -14px rgba(225, 29, 72, 0.85),
                    inset 0 1px 0 rgba(255, 255, 255, 0.3);
            }
        `};

    ${(props) => props.size === 'xsmall' && tw`px-2 py-1 text-xs`};
    ${(props) => (!props.size || props.size === 'small') && tw`px-4 py-2`};
    ${(props) => props.size === 'large' && tw`p-4 text-sm`};
    ${(props) => props.size === 'xlarge' && tw`p-4 w-full`};

    ${(props) =>
        props.isSecondary &&
        css<Props>`
            border-color: var(--aeth-field-border);
            background: transparent;
            color: var(--aeth-text);
            background-image: none;
            box-shadow: none;
            text-shadow: none;

            &:hover:not(:disabled) {
                transform: translateY(-2px);
                border-color: var(--aeth-field-border-hover);
                background: var(--aeth-hover-bg);
                color: var(--aeth-text-strong);
                box-shadow: 0 10px 22px -14px var(--aeth-glow);
            }

            ${(props) =>
                props.color === 'grey' &&
                css`
                    border-color: var(--aeth-btn-secondary-border);
                    background: var(--aeth-btn-secondary-bg);
                    color: var(--aeth-btn-secondary-text);
                    box-shadow: var(--aeth-btn-secondary-shadow);

                    &:hover:not(:disabled) {
                        border-color: var(--aeth-btn-secondary-hover-border);
                        background: var(--aeth-btn-secondary-hover-bg);
                        color: var(--aeth-btn-secondary-hover-color);
                        box-shadow: var(--aeth-btn-secondary-hover-shadow);
                    }
                `};

            ${(props) =>
                props.color === 'primary' &&
                css`
                    border-color: var(--aeth-btn-primary-secondary-border);
                    background: var(--aeth-btn-primary-secondary-bg);
                    color: var(--aeth-btn-primary-secondary-text);
                    box-shadow: var(--aeth-btn-primary-secondary-shadow);

                    &:hover:not(:disabled) {
                        border-color: rgba(147, 197, 253, 0.55);
                        background: linear-gradient(160deg, #3b82f6 0%, #2563eb 100%);
                        color: #ffffff;
                        box-shadow: 0 6px 0 rgba(30, 58, 138, 0.7), 0 20px 30px -14px rgba(37, 99, 235, 0.85),
                            inset 0 1px 0 rgba(255, 255, 255, 0.28);
                    }
                `};

            ${(props) =>
                props.color === 'red' &&
                css`
                    border-color: var(--aeth-btn-danger-secondary-border);
                    background: var(--aeth-btn-danger-secondary-bg);
                    color: var(--aeth-btn-danger-secondary-text);
                    box-shadow: var(--aeth-btn-danger-secondary-shadow);

                    &:hover:not(:disabled) {
                        border-color: rgba(253, 164, 175, 0.55);
                        background: linear-gradient(160deg, #f43f5e 0%, #e11d48 100%);
                        color: #ffffff;
                        box-shadow: 0 6px 0 rgba(136, 19, 55, 0.7), 0 20px 30px -14px rgba(225, 29, 72, 0.85),
                            inset 0 1px 0 rgba(255, 255, 255, 0.28);
                    }
                `};

            ${(props) =>
                props.color === 'green' &&
                css`
                    border-color: rgba(16, 185, 129, 0.38);
                    background: rgba(16, 185, 129, 0.08);
                    color: #047857;

                    &:hover:not(:disabled) {
                        border-color: rgba(110, 231, 183, 0.55);
                        background: linear-gradient(160deg, #10b981 0%, #059669 100%);
                        color: #ffffff;
                        box-shadow: 0 6px 0 rgba(6, 95, 70, 0.7), 0 20px 30px -14px rgba(5, 150, 105, 0.85),
                            inset 0 1px 0 rgba(255, 255, 255, 0.28);
                    }
                `};
        `};

    &:disabled {
        opacity: 0.55;
        cursor: default;
        transform: none;
    }
`;

type ComponentProps = Omit<JSX.IntrinsicElements['button'], 'ref' | keyof Props> & Props;

const Button: React.FC<ComponentProps> = ({ children, isLoading, ...props }) => (
    <ButtonStyle {...props}>
        {isLoading && (
            <div css={tw`flex absolute justify-center items-center w-full h-full left-0 top-0`}>
                <Spinner size={'small'} />
            </div>
        )}
        <span css={isLoading ? tw`text-transparent` : undefined}>{children}</span>
    </ButtonStyle>
);

type LinkProps = Omit<JSX.IntrinsicElements['a'], 'ref' | keyof Props> & Props;

const LinkButton: React.FC<LinkProps> = (props) => <ButtonStyle as={'a'} {...props} />;

export { LinkButton, ButtonStyle };
export default Button;
