import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

export default styled.div<{ $hoverable?: boolean }>`
    position: relative;
    ${tw`flex rounded-xl no-underline text-neutral-200 items-center p-4 border overflow-hidden`};
    border-color: rgba(126, 176, 255, 0.13);
    background: linear-gradient(155deg, rgba(22, 53, 98, 0.72) 0%, rgba(8, 25, 52, 0.86) 100%);
    box-shadow: 0 20px 40px -28px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.07);
    transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), border-color 220ms ease, box-shadow 220ms ease,
        background 220ms ease;

    &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 9%;
        right: 9%;
        height: 1px;
        background: linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.55), transparent);
        opacity: 0.55;
        pointer-events: none;
        transition: opacity 220ms ease;
    }

    ${(props) =>
        props.$hoverable !== false &&
        css`
            &:hover {
                transform: translateY(-3px);
                border-color: rgba(147, 197, 253, 0.38);
                background: linear-gradient(155deg, rgba(31, 72, 132, 0.78) 0%, rgba(9, 29, 60, 0.92) 100%);
                box-shadow: 0 30px 54px -26px rgba(0, 0, 0, 0.95), 0 18px 40px -24px rgba(37, 99, 235, 0.5),
                    inset 0 1px 0 rgba(255, 255, 255, 0.12);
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
        color: #cfe3ff;
        background: linear-gradient(150deg, rgba(37, 99, 235, 0.55), rgba(8, 30, 64, 0.9));
        border: 1px solid rgba(147, 197, 253, 0.28);
        box-shadow: 0 14px 26px -14px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.2);
        transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;
    }

    &:hover .icon {
        transform: translateY(-2px) rotate(-5deg) scale(1.05);
        box-shadow: 0 18px 30px -14px rgba(37, 99, 235, 0.7), inset 0 1px 0 rgba(255, 255, 255, 0.26);
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover,
        &:hover .icon {
            transform: none;
        }
    }
`;
