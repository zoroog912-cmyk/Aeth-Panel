import React, { forwardRef } from 'react';
import { Field as FormikField, FieldProps } from 'formik';
import styled from 'styled-components/macro';

interface OwnProps {
    name: string;
    label?: string;
    description?: string;
    notice?: string;
    icon?: React.ReactNode;
    labelAction?: React.ReactNode;
    rightElement?: React.ReactNode;
}

type Props = OwnProps & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name'>;

const FieldWrapper = styled.div`
    width: 100%;
`;

const LabelRow = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 8px;
`;

const StyledLabel = styled.label`
    display: block;
    font-size: 11px;
    line-height: 1.2;
    font-weight: 600;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--aeth-auth-label);
`;

const LabelAction = styled.div`
    display: inline-flex;
    align-items: center;
    flex: none;
`;

const InputShell = styled.div<{ $hasError: boolean; $disabled?: boolean }>`
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
    border-radius: 14px;
    background: var(--aeth-auth-field-bg);
    border: 1px solid
        ${(props) => (props.$hasError ? 'var(--aeth-auth-error-border)' : 'var(--aeth-auth-field-border)')};
    box-shadow: var(--aeth-auth-field-shadow);
    transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;

    &:hover {
        border-color: ${(props) =>
            props.$hasError ? 'var(--aeth-auth-error-border-hover)' : 'var(--aeth-auth-field-border-hover)'};
    }

    &:focus-within {
        border-color: ${(props) =>
            props.$hasError ? 'var(--aeth-auth-error-focus)' : 'var(--aeth-auth-field-focus-border)'};
        background: var(--aeth-auth-field-bg-focus);
        box-shadow: ${(props) =>
            props.$hasError
                ? '0 0 0 4px var(--aeth-auth-error-ring), 0 14px 34px -20px var(--aeth-glow-strong)'
                : 'var(--aeth-auth-field-focus-shadow)'};
    }

    ${(props) => props.$disabled && 'opacity: 0.66;'}
`;

const StyledInput = styled.input<{ $hasIcon: boolean; $hasTrailing: boolean }>`
    width: 100%;
    height: 52px;
    margin: 0;
    border: 0;
    outline: none;
    background: transparent;
    color: var(--aeth-auth-field-text);
    font-family: inherit;
    font-size: 16px;
    letter-spacing: 0.01em;
    padding: 0 ${(props) => (props.$hasTrailing ? '54px' : '16px')} 0 ${(props) => (props.$hasIcon ? '46px' : '16px')};
    transition: color 150ms ease;

    &::placeholder {
        color: var(--aeth-auth-field-placeholder);
    }

    &:disabled {
        cursor: not-allowed;
        -webkit-text-fill-color: var(--aeth-auth-muted);
    }

    &:-webkit-autofill,
    &:-webkit-autofill:hover,
    &:-webkit-autofill:focus {
        -webkit-text-fill-color: var(--aeth-autofill-text);
        caret-color: var(--aeth-autofill-text);
        transition: background-color 9999s ease-out 0s;
        box-shadow: 0 0 0 1000px var(--aeth-autofill-bg) inset;
    }
`;

const IconSlot = styled.span`
    position: absolute;
    left: 15px;
    top: 50%;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    color: var(--aeth-auth-icon);
    pointer-events: none;

    svg {
        width: 19px;
        height: 19px;
    }
`;

const TrailingSlot = styled.span`
    position: absolute;
    right: 4px;
    top: 50%;
    transform: translateY(-50%);
    display: inline-flex;
    align-items: center;
    justify-content: center;
`;

const HelpText = styled.p<{ $error?: boolean; $notice?: boolean }>`
    margin: 8px 2px 0;
    font-size: 12px;
    line-height: 1.45;
    color: ${(props) =>
        props.$error
            ? 'var(--aeth-auth-error-text)'
            : props.$notice
            ? 'var(--aeth-auth-notice-text)'
            : 'var(--aeth-auth-help)'};
`;

export const PasswordToggleButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 44px;
    height: 44px;
    padding: 0;
    border: 0;
    border-radius: 12px;
    background: transparent;
    color: var(--aeth-auth-icon);
    cursor: pointer;
    transition: background 150ms ease, color 150ms ease;

    &:hover:not(:disabled) {
        background: var(--aeth-hover-bg);
        color: var(--aeth-auth-title);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    svg {
        width: 19px;
        height: 19px;
    }
`;

const AuthField = forwardRef<HTMLInputElement, Props>(
    ({ id, name, label, description, notice, icon, labelAction, rightElement, ...props }, ref) => (
        <FormikField innerRef={ref} name={name}>
            {({ field, form: { errors, touched } }: FieldProps) => {
                const inputId = id || name;
                const hasError = Boolean(touched[field.name] && errors[field.name]);
                const rawError = hasError ? String(errors[field.name]) : '';
                const errorMessage = rawError ? rawError.charAt(0).toUpperCase() + rawError.slice(1) : '';
                const helpId = `${inputId}-help`;
                const showHelp = Boolean(errorMessage || description || notice);

                return (
                    <FieldWrapper>
                        {(label || labelAction) && (
                            <LabelRow>
                                {label ? <StyledLabel htmlFor={inputId}>{label}</StyledLabel> : <span />}
                                {labelAction ? <LabelAction>{labelAction}</LabelAction> : null}
                            </LabelRow>
                        )}
                        <InputShell $hasError={hasError} $disabled={props.disabled}>
                            {icon ? <IconSlot>{icon}</IconSlot> : null}
                            <StyledInput
                                id={inputId}
                                $hasIcon={Boolean(icon)}
                                $hasTrailing={Boolean(rightElement)}
                                aria-invalid={hasError || undefined}
                                aria-describedby={showHelp ? helpId : undefined}
                                {...field}
                                {...props}
                            />
                            {rightElement ? <TrailingSlot>{rightElement}</TrailingSlot> : null}
                        </InputShell>
                        {errorMessage ? (
                            <HelpText $error id={helpId} role={'alert'}>
                                {errorMessage}
                            </HelpText>
                        ) : notice ? (
                            <HelpText $notice id={helpId} role={'status'}>
                                {notice}
                            </HelpText>
                        ) : description ? (
                            <HelpText id={helpId}>{description}</HelpText>
                        ) : null}
                    </FieldWrapper>
                );
            }}
        </FormikField>
    )
);
AuthField.displayName = 'AuthField';

export default AuthField;
