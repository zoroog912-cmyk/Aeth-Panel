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
    border: 1px solid rgba(126, 176, 255, 0.14);
    background: linear-gradient(158deg, rgba(20, 50, 94, 0.72) 0%, rgba(8, 26, 54, 0.88) 100%);
    box-shadow: 0 24px 48px -28px rgba(0, 0, 0, 0.92), inset 0 1px 0 rgba(255, 255, 255, 0.07);
    transition: transform 240ms cubic-bezier(0.22, 1, 0.36, 1), border-color 240ms ease, box-shadow 240ms ease;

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

const Header = styled.div`
    position: relative;
    ${tw`p-3 px-4`};
    background: linear-gradient(180deg, rgba(10, 30, 62, 0.88) 0%, rgba(7, 22, 46, 0.72) 100%);
    border-bottom: 1px solid rgba(126, 176, 255, 0.12);
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);

    p {
        display: flex;
        align-items: center;
        color: #e6effc;
        letter-spacing: 0.08em;
        text-shadow: 0 4px 14px rgba(2, 10, 24, 0.6);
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
                    {icon && <FontAwesomeIcon icon={icon} css={tw`mr-2 text-blue-300`} />}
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
