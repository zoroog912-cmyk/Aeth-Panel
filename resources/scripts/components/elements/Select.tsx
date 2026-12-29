import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

interface Props {
    hideDropdownArrow?: boolean;
}

const Select = styled.select<Props>`
    ${tw`shadow-none block p-3 pr-8 rounded-lg border w-full text-sm transition-all duration-150 ease-linear`};

    &,
    &:hover:not(:disabled),
    &:focus {
        ${tw`outline-none`};
    }

    -webkit-appearance: none;
    -moz-appearance: none;
    background-color: var(--aeth-field-bg);
    background-image: var(--aeth-field-gradient);
    border-color: var(--aeth-field-border);
    color: var(--aeth-field-text);
    box-shadow: var(--aeth-field-shadow);
    background-size: auto, 1rem;
    background-repeat: no-repeat;
    background-position-x: 0, calc(100% - 0.75rem);
    background-position-y: 0, center;

    & option {
        background-color: var(--aeth-bg-elevated);
        color: var(--aeth-field-text);
    }

    &::-ms-expand {
        display: none;
    }

    &:hover:not(:disabled) {
        border-color: var(--aeth-field-border-hover);
        box-shadow: var(--aeth-field-shadow), 0 8px 22px -16px var(--aeth-glow);
    }

    &:focus {
        border-color: var(--aeth-field-focus-border);
        background-color: var(--aeth-field-bg-focus);
        box-shadow: var(--aeth-field-focus-shadow);
    }

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }

    ${(props) =>
        !props.hideDropdownArrow &&
        css`
            background-image: var(--aeth-field-gradient), var(--aeth-select-arrow);
        `};
`;

export default Select;
