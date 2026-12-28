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
            `;
        default:
            return css``;
    }
};

const Container = styled.div<{ $type?: FlashMessageType }>`
    ${tw`relative p-3 px-4 border items-center leading-normal rounded-xl flex w-full text-sm text-white overflow-hidden`};
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: 0 18px 36px -22px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.16);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 180ms ease;

    &::before {
        content: '';
        position: absolute;
        inset: 1px 1px auto 1px;
        height: 44%;
        border-radius: inherit;
        background: linear-gradient(180deg, rgba(255, 255, 255, 0.14), transparent);
        pointer-events: none;
    }

    &:hover {
        transform: translateY(-1px);
        box-shadow: 0 22px 42px -22px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.2);
    }

    ${(props) => {
        switch (props.$type) {
            case 'error':
                return css`
                    background: linear-gradient(150deg, rgba(225, 29, 72, 0.8) 0%, rgba(136, 19, 55, 0.72) 100%);
                    border-color: rgba(253, 164, 175, 0.45);
                `;
            case 'info':
                return css`
                    background: linear-gradient(150deg, rgba(37, 99, 235, 0.82) 0%, rgba(30, 58, 138, 0.72) 100%);
                    border-color: rgba(147, 197, 253, 0.45);
                `;
            case 'success':
                return css`
                    background: linear-gradient(150deg, rgba(5, 150, 105, 0.8) 0%, rgba(6, 78, 59, 0.72) 100%);
                    border-color: rgba(110, 231, 183, 0.42);
                `;
            case 'warning':
                return css`
                    background: linear-gradient(150deg, rgba(217, 119, 6, 0.82) 0%, rgba(120, 53, 15, 0.72) 100%);
                    border-color: rgba(252, 211, 77, 0.42);
                `;
            default:
                return css`
                    background: linear-gradient(150deg, rgba(37, 99, 235, 0.7) 0%, rgba(8, 26, 54, 0.78) 100%);
                    border-color: rgba(126, 176, 255, 0.24);
                `;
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
