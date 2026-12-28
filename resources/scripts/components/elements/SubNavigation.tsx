import styled from 'styled-components/macro';
import tw from 'twin.macro';

const SubNavigation = styled.div`
    ${tw`w-full overflow-x-auto`};
    padding: 12px 0 4px;

    & > div {
        ${tw`flex items-center text-sm mx-auto px-4 gap-2`};
        max-width: 1200px;

        & > a,
        & > div {
            ${tw`inline-block py-2 px-4 text-neutral-300 no-underline whitespace-nowrap rounded-lg`};
            border: 1px solid transparent;
            transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background 180ms ease, border-color 180ms ease,
                box-shadow 180ms ease, color 180ms ease;

            &:hover {
                color: #ffffff;
                background: rgba(37, 99, 235, 0.14);
                border-color: rgba(126, 176, 255, 0.24);
                transform: translateY(-2px);
                box-shadow: 0 12px 24px -14px rgba(0, 0, 0, 0.9), inset 0 1px 0 rgba(255, 255, 255, 0.08);
            }

            &:active,
            &.active {
                color: #ffffff;
                border-color: rgba(147, 197, 253, 0.42);
                background: linear-gradient(160deg, rgba(59, 130, 246, 0.42), rgba(18, 46, 88, 0.72));
                box-shadow: 0 10px 22px -12px rgba(37, 99, 235, 0.75), inset 0 1px 0 rgba(255, 255, 255, 0.16);
            }

            &:focus-visible {
                outline: none;
                box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.3);
            }
        }
    }
`;

export default SubNavigation;
