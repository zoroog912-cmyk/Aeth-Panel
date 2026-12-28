import React from 'react';
import styled from 'styled-components/macro';
import tw from 'twin.macro';
import FlashMessageRender from '@/components/FlashMessageRender';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';

type Props = Readonly<
    React.DetailedHTMLProps<React.HTMLAttributes<HTMLDivElement>, HTMLDivElement> & {
        title?: string;
        borderColor?: string;
        showFlashes?: string | boolean;
        showLoadingOverlay?: boolean;
    }
>;

const Title = styled.h2`
    ${tw`text-neutral-100 mb-4 px-1 text-2xl font-semibold tracking-tight`};
    text-shadow: 0 8px 22px rgba(2, 10, 24, 0.65);
`;

const Box = styled.div<{ $accent?: boolean }>`
    position: relative;
    ${tw`p-4 rounded-2xl relative`};
    border: 1px solid rgba(126, 176, 255, 0.14);
    background: linear-gradient(158deg, rgba(20, 50, 94, 0.74) 0%, rgba(8, 26, 54, 0.88) 100%);
    box-shadow: 0 24px 48px -28px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255, 255, 255, 0.07);
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease, box-shadow 240ms ease;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 8%;
        right: 8%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.55), transparent);
        pointer-events: none;
    }

    ${(props) => props.$accent && `border-top-width: 4px;`};

    &:hover {
        transform: translateY(-3px);
        border-color: rgba(147, 197, 253, 0.34);
        box-shadow: 0 32px 58px -28px rgba(0, 0, 0, 0.95), 0 20px 42px -26px rgba(37, 99, 235, 0.45),
            inset 0 1px 0 rgba(255, 255, 255, 0.1);
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover {
            transform: none;
        }
    }
`;

const ContentBox = ({ title, borderColor, showFlashes, showLoadingOverlay, children, ...props }: Props) => (
    <div {...props}>
        {title && <Title>{title}</Title>}
        {showFlashes && (
            <FlashMessageRender byKey={typeof showFlashes === 'string' ? showFlashes : undefined} css={tw`mb-4`} />
        )}
        <Box $accent={!!borderColor} style={borderColor ? { borderTopColor: borderColor } : undefined}>
            <SpinnerOverlay visible={showLoadingOverlay || false} />
            {children}
        </Box>
    </div>
);

export default ContentBox;
