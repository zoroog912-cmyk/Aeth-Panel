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
    background-color: rgba(6, 21, 45, 0.72);
    background-image: linear-gradient(180deg, rgba(4, 14, 32, 0.55), rgba(8, 26, 54, 0.28));
    border-color: rgba(126, 176, 255, 0.18);
    color: #dbeafe;
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.04),
        0 1px 0 rgba(137, 184, 255, 0.06);
    background-size: auto, 1rem;
    background-repeat: no-repeat;
    background-position-x: 0, calc(100% - 0.75rem);
    background-position-y: 0, center;

    &::-ms-expand {
        display: none;
    }

    &:hover:not(:disabled) {
        border-color: rgba(147, 197, 253, 0.4);
        box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.06),
            0 8px 22px -16px rgba(37, 99, 235, 0.65);
    }

    &:focus {
        border-color: rgba(96, 165, 250, 0.85);
        box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.16), 0 14px 34px -20px rgba(37, 99, 235, 0.72);
    }

    &:disabled {
        opacity: 0.65;
        cursor: not-allowed;
    }

    ${(props) =>
        !props.hideDropdownArrow &&
        css`
            background-image: linear-gradient(180deg, rgba(4, 14, 32, 0.55), rgba(8, 26, 54, 0.28)),
                url("data:image/svg+xml;charset=UTF-8,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 20 20'%3e%3cpath fill='%2393C5FD' d='M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z'/%3e%3c/svg%3e");
        `};
`;

export default Select;
