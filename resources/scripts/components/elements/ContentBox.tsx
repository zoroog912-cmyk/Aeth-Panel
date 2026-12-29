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
    text-shadow: var(--aeth-heading-shadow);
`;

const Box = styled.div<{ $accent?: boolean }>`
    position: relative;
    ${tw`p-4 rounded-2xl relative`};
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    box-shadow: var(--aeth-card-shadow);
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease, box-shadow 240ms ease;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 8%;
        right: 8%;
        height: 1px;
        background: linear-gradient(90deg, transparent, var(--aeth-card-shine), transparent);
        pointer-events: none;
    }

    ${(props) => props.$accent && `border-top-width: 4px;`};

    &:hover {
        transform: translateY(-3px);
        border-color: var(--aeth-card-border-hover);
        box-shadow: var(--aeth-card-shadow-hover);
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
