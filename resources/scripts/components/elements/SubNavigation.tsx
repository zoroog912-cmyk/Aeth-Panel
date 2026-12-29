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
                color: var(--aeth-active-color);
                background: var(--aeth-hover-bg);
                border-color: var(--aeth-card-border);
                transform: translateY(-2px);
                box-shadow: var(--aeth-card-shadow);
            }

            &:active,
            &.active {
                color: var(--aeth-active-color);
                border-color: var(--aeth-active-border);
                background: var(--aeth-active-bg-gradient);
                box-shadow: var(--aeth-card-shadow);
            }

            &:focus-visible {
                outline: none;
                box-shadow: 0 0 0 3px var(--aeth-focus-ring);
            }
        }
    }
`;

export default SubNavigation;
