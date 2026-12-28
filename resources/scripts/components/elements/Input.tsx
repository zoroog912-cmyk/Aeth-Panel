import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

export interface Props {
    isLight?: boolean;
    hasError?: boolean;
}

const light = css<Props>`
    ${tw`bg-white border-neutral-200 text-neutral-800`};
    background-image: none;
    box-shadow: none;
    &:focus {
        ${tw`border-primary-400`}
    }

    &:disabled {
        ${tw`bg-neutral-100 border-neutral-200`};
    }
`;

const checkboxStyle = css<Props>`
    ${tw`cursor-pointer appearance-none inline-block align-middle select-none flex-shrink-0 w-4 h-4 rounded`};
    color-adjust: exact;
    background-origin: border-box;
    border: 1px solid rgba(126, 176, 255, 0.36);
    background-color: rgba(7, 23, 49, 0.85);
    background-image: linear-gradient(160deg, rgba(37, 99, 235, 0.32), rgba(6, 20, 44, 0.9));
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 0 2px 4px rgba(0, 0, 0, 0.35);
    transition: transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease, background 120ms ease;

    &:hover:not(:disabled) {
        border-color: rgba(147, 197, 253, 0.6);
        transform: translateY(-1px);
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16), 0 6px 12px -6px rgba(37, 99, 235, 0.55);
    }

    &:checked {
        border-color: rgba(147, 197, 253, 0.9);
        background-color: #2563eb;
        background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M5.707 7.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4a1 1 0 0 0-1.414-1.414L7 8.586 5.707 7.293z'/%3e%3c/svg%3e");
        background-size: 100% 100%;
        box-shadow: 0 0 12px rgba(59, 130, 246, 0.55), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }

    &:focus {
        outline: none;
        border-color: rgba(147, 197, 253, 0.8);
        box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.28);
    }
`;

const inputStyle = css<Props>`
    // Reset to normal styling.
    resize: none;
    ${tw`appearance-none outline-none w-full min-w-0`};
    ${tw`p-3 border rounded-lg text-sm transition-all duration-150`};
    background-color: rgba(6, 21, 45, 0.72);
    background-image: linear-gradient(180deg, rgba(4, 14, 32, 0.55), rgba(8, 26, 54, 0.28));
    border-color: rgba(126, 176, 255, 0.18);
    color: #dbeafe;
    box-shadow: inset 0 2px 5px rgba(0, 0, 0, 0.32), inset 0 1px 0 rgba(255, 255, 255, 0.04),
        0 1px 0 rgba(137, 184, 255, 0.06);

    &::placeholder {
        color: rgba(148, 175, 214, 0.5);
    }

    & + .input-help {
        ${tw`mt-1 text-xs`};
        ${(props) => (props.hasError ? tw`text-red-200` : tw`text-neutral-300`)};
    }

    &:required,
    &:invalid {
        ${tw`shadow-none`};
    }

    &:hover:not(:disabled):not(:read-only) {
        border-color: rgba(147, 197, 253, 0.36);
    }

    &:not(:disabled):not(:read-only):focus {
        border-color: rgba(96, 165, 250, 0.85);
        background-color: rgba(6, 21, 45, 0.9);
        box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.16), inset 0 1px 2px rgba(0, 0, 0, 0.32),
            0 14px 34px -20px rgba(37, 99, 235, 0.72);
        ${(props) =>
            props.hasError &&
            css`
                border-color: rgba(252, 165, 165, 0.9);
                box-shadow: 0 0 0 4px rgba(248, 113, 113, 0.14);
            `};
    }

    &:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }

    ${(props) => props.hasError && tw`text-red-100 border-red-400/70 hover:border-red-300`};
    ${(props) => props.isLight && light};
`;

const Input = styled.input<Props>`
    &:not([type='checkbox']):not([type='radio']) {
        ${inputStyle};
    }

    &[type='checkbox'],
    &[type='radio'] {
        ${checkboxStyle};

        &[type='radio'] {
            ${tw`rounded-full`};
        }
    }
`;
const Textarea = styled.textarea<Props>`
    ${inputStyle}
`;

export { Textarea };
export default Input;
