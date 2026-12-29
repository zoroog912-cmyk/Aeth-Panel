import React, { memo } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { IconProp } from '@fortawesome/fontawesome-svg-core';
import tw from 'twin.macro';
import styled from 'styled-components/macro';
import isEqual from 'react-fast-compare';

interface Props {
    icon?: IconProp;
    title: string | React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

const Box = styled.div`
    position: relative;
    ${tw`rounded-2xl overflow-hidden`};
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    box-shadow: var(--aeth-card-shadow);
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease, box-shadow 240ms ease;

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

const Header = styled.div`
    position: relative;
    ${tw`p-3 px-4`};
    background: var(--aeth-card-header-bg);
    border-bottom: 1px solid var(--aeth-card-border);
    box-shadow: inset 0 1px 0 var(--aeth-card-highlight);

    p {
        display: flex;
        align-items: center;
        color: var(--aeth-text-heading);
        letter-spacing: 0.08em;
        text-shadow: var(--aeth-heading-shadow);
    }
`;

const Body = styled.div`
    ${tw`p-3`};
`;

const TitledGreyBox = ({ icon, title, children, className }: Props) => (
    <Box className={className}>
        <Header>
            {typeof title === 'string' ? (
                <p css={tw`text-sm uppercase font-semibold`}>
                    {icon && (
                        <FontAwesomeIcon icon={icon} css={tw`mr-2`} style={{ color: 'var(--aeth-icon-tile-color)' }} />
                    )}
                    {title}
                </p>
            ) : (
                title
            )}
        </Header>
        <Body>{children}</Body>
    </Box>
);

export default memo(TitledGreyBox, isEqual);
