import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';

export interface Props {
    isLight?: boolean;
    hasError?: boolean;
}

const light = css<Props>`
    background-color: var(--aeth-field-bg);
    background-image: none;
    border-color: var(--aeth-field-border);
    color: var(--aeth-field-text);
    box-shadow: none;

    &:focus {
        border-color: var(--aeth-field-focus-border);
    }

    &:disabled {
        background-color: var(--aeth-bg-soft);
        border-color: var(--aeth-field-border);
    }
`;

const checkboxStyle = css<Props>`
    ${tw`cursor-pointer appearance-none inline-block align-middle select-none flex-shrink-0 w-4 h-4 rounded`};
    color-adjust: exact;
    background-origin: border-box;
    border: 1px solid var(--aeth-checkbox-border);
    background-color: var(--aeth-field-bg);
    background-image: var(--aeth-checkbox-bg);
    box-shadow: var(--aeth-checkbox-shadow);
    transition: transform 120ms ease, box-shadow 120ms ease, border-color 120ms ease, background 120ms ease;

    &:hover:not(:disabled) {
        border-color: var(--aeth-field-border-hover);
        transform: translateY(-1px);
        box-shadow: 0 6px 12px -6px var(--aeth-glow);
    }

    &:checked {
        border-color: var(--aeth-accent-border-strong);
        background-color: var(--aeth-accent);
        background-image: url("data:image/svg+xml,%3csvg viewBox='0 0 16 16' fill='white' xmlns='http://www.w3.org/2000/svg'%3e%3cpath d='M5.707 7.293a1 1 0 0 0-1.414 1.414l2 2a1 1 0 0 0 1.414 0l4-4a1 1 0 0 0-1.414-1.414L7 8.586 5.707 7.293z'/%3e%3c/svg%3e");
        background-size: 100% 100%;
        box-shadow: 0 0 12px var(--aeth-glow), inset 0 1px 0 rgba(255, 255, 255, 0.3);
    }

    &:focus {
        outline: none;
        border-color: var(--aeth-field-focus-border);
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }
`;

const inputStyle = css<Props>`
    // Reset to normal styling.
    resize: none;
    ${tw`appearance-none outline-none w-full min-w-0`};
    ${tw`p-3 border rounded-lg text-sm transition-all duration-150`};
    background-color: var(--aeth-field-bg);
    background-image: var(--aeth-field-gradient);
    border-color: var(--aeth-field-border);
    color: var(--aeth-field-text);
    box-shadow: var(--aeth-field-shadow);

    &::placeholder {
        color: var(--aeth-field-placeholder);
    }

    & + .input-help {
        ${tw`mt-1 text-xs`};
        ${(props) =>
            props.hasError
                ? css`
                      color: var(--aeth-auth-error-text);
                  `
                : tw`text-neutral-300`};
    }

    &:required,
    &:invalid {
        ${tw`shadow-none`};
    }

    &:hover:not(:disabled):not(:read-only) {
        border-color: var(--aeth-field-border-hover);
    }

    &:not(:disabled):not(:read-only):focus {
        border-color: var(--aeth-field-focus-border);
        background-color: var(--aeth-field-bg-focus);
        box-shadow: var(--aeth-field-focus-shadow);
        ${(props) =>
            props.hasError &&
            css`
                border-color: var(--aeth-auth-error-focus);
                box-shadow: 0 0 0 4px var(--aeth-auth-error-ring);
            `};
    }

    &:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }

    ${(props) =>
        props.hasError &&
        css`
            border-color: var(--aeth-auth-error-border);
            color: var(--aeth-auth-error-text);

            &:hover:not(:disabled):not(:read-only) {
                border-color: var(--aeth-auth-error-border-hover);
            }
        `};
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
