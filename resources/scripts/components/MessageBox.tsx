import * as React from 'react';
import tw from 'twin.macro';
import styled, { css } from 'styled-components/macro';

export type FlashMessageType = 'success' | 'info' | 'warning' | 'error';

interface Props {
    title?: string;
    children: string;
    type?: FlashMessageType;
}

const getBackground = (type?: FlashMessageType) => {
    switch (type) {
        case 'error':
            return css`
                background: linear-gradient(160deg, #fb7185 0%, #e11d48 100%);
                box-shadow: 0 6px 14px -8px rgba(225, 29, 72, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.3);
            `;
        case 'info':
            return css`
                background: linear-gradient(160deg, #60a5fa 0%, #2563eb 100%);
                box-shadow: 0 6px 14px -8px rgba(37, 99, 235, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.3);
            `;
        case 'success':
            return css`
                background: linear-gradient(160deg, #34d399 0%, #059669 100%);
                box-shadow: 0 6px 14px -8px rgba(5, 150, 105, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.3);
            `;
        case 'warning':
            return css`
                background: linear-gradient(160deg, #fbbf24 0%, #d97706 100%);
                box-shadow: 0 6px 14px -8px rgba(217, 119, 6, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.3);
                color: #2b1602;
            `;
        default:
            return css`
                background: var(--aeth-tone-neutral-bg);
                color: var(--aeth-tone-neutral-text);
                box-shadow: none;
            `;
    }
};

const Container = styled.div<{ $type?: FlashMessageType }>`
    ${tw`relative p-3 px-4 border items-center leading-normal rounded-xl flex w-full text-sm overflow-hidden`};
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    color: var(--aeth-text-strong);
    background: var(--aeth-modal-bg);
    border-color: var(--aeth-modal-border);
    box-shadow: var(--aeth-card-shadow);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease;

    &::before {
        content: '';
        position: absolute;
        inset: 1px 1px auto 1px;
        height: 44%;
        border-radius: inherit;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.2), transparent);
        opacity: 0.55;
        pointer-events: none;
    }

    &:hover {
        transform: translateY(-1px);
        box-shadow: var(--aeth-card-shadow-hover);
    }

    ${(props) => {
        switch (props.$type) {
            case 'error':
                return css`
                    color: #ffffff;
                    background: linear-gradient(150deg, rgba(244, 63, 94, 0.96) 0%, rgba(190, 18, 60, 0.96) 100%);
                    border-color: rgba(253, 164, 175, 0.6);
                    box-shadow: 0 18px 36px -22px rgba(190, 18, 60, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.22);

                    &:hover {
                        box-shadow: 0 22px 42px -22px rgba(190, 18, 60, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.28);
                    }
                `;
            case 'info':
                return css`
                    color: #ffffff;
                    background: linear-gradient(150deg, rgba(59, 130, 246, 0.96) 0%, rgba(29, 78, 216, 0.96) 100%);
                    border-color: rgba(147, 197, 253, 0.55);
                    box-shadow: 0 18px 36px -22px rgba(37, 99, 235, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.22);

                    &:hover {
                        box-shadow: 0 22px 42px -22px rgba(37, 99, 235, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.28);
                    }
                `;
            case 'success':
                return css`
                    color: #ffffff;
                    background: linear-gradient(150deg, rgba(16, 185, 129, 0.96) 0%, rgba(5, 150, 105, 0.96) 100%);
                    border-color: rgba(110, 231, 183, 0.5);
                    box-shadow: 0 18px 36px -22px rgba(5, 150, 105, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.22);

                    &:hover {
                        box-shadow: 0 22px 42px -22px rgba(5, 150, 105, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.28);
                    }
                `;
            case 'warning':
                return css`
                    color: #2b1602;
                    background: linear-gradient(150deg, rgba(251, 191, 36, 0.98) 0%, rgba(217, 119, 6, 0.98) 100%);
                    border-color: rgba(252, 211, 77, 0.55);
                    box-shadow: 0 18px 36px -22px rgba(217, 119, 6, 0.65), inset 0 1px 0 rgba(255, 255, 255, 0.24);

                    &:hover {
                        box-shadow: 0 22px 42px -22px rgba(217, 119, 6, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.3);
                    }
                `;
            default:
                return null;
        }
    }}
`;
Container.displayName = 'MessageBox.Container';

const MessageBox = ({ title, children, type }: Props) => (
    <Container css={tw`lg:inline-flex`} $type={type} role={'alert'}>
        {title && (
            <span
                className={'title'}
                css={[
                    tw`relative flex rounded-full uppercase px-2 py-1 text-xs font-bold mr-3 leading-none`,
                    getBackground(type),
                ]}
            >
                {title}
            </span>
        )}
        <span css={tw`relative mr-2 text-left flex-auto`}>{children}</span>
    </Container>
);
MessageBox.displayName = 'MessageBox';

export default MessageBox;
