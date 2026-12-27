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
    validate?: (value: any) => undefined | string | Promise<any>;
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
    color: rgba(203, 225, 255, 0.78);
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
    background: rgba(5, 17, 36, 0.62);
    border: 1px solid ${(props) => (props.$hasError ? 'rgba(248, 113, 113, 0.72)' : 'rgba(126, 176, 255, 0.16)')};
    box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.03), 0 1px 2px rgba(0, 0, 0, 0.18);
    transition: border-color 180ms ease, box-shadow 180ms ease, background 180ms ease;

    &:hover {
        border-color: ${(props) => (props.$hasError ? 'rgba(248, 113, 113, 0.85)' : 'rgba(126, 176, 255, 0.3)')};
    }

    &:focus-within {
        border-color: ${(props) => (props.$hasError ? 'rgba(252, 165, 165, 0.95)' : 'rgba(96, 165, 250, 0.85)')};
        background: rgba(7, 21, 44, 0.88);
        box-shadow: 0 0 0 4px ${(props) => (props.$hasError ? 'rgba(248, 113, 113, 0.14)' : 'rgba(59, 130, 246, 0.16)')},
            0 14px 34px -20px rgba(37, 99, 235, 0.7);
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
    color: #f5f9ff;
    font-family: inherit;
    font-size: 16px;
    letter-spacing: 0.01em;
    padding: 0 ${(props) => (props.$hasTrailing ? '50px' : '16px')} 0 ${(props) => (props.$hasIcon ? '46px' : '16px')};
    transition: color 150ms ease;

    &::placeholder {
        color: rgba(148, 163, 184, 0.58);
    }

    &:disabled {
        cursor: not-allowed;
        -webkit-text-fill-color: rgba(226, 238, 255, 0.72);
    }

    &:-webkit-autofill,
    &:-webkit-autofill:hover,
    &:-webkit-autofill:focus {
        -webkit-text-fill-color: #f5f9ff;
        caret-color: #f5f9ff;
        transition: background-color 9999s ease-out 0s;
        box-shadow: 0 0 0 1000px #081a33 inset;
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
    color: rgba(148, 184, 232, 0.72);
    pointer-events: none;

    svg {
        width: 19px;
        height: 19px;
    }
`;

const TrailingSlot = styled.span`
    position: absolute;
    right: 7px;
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
    color: ${(props) => (props.$error ? '#fca5a5' : props.$notice ? '#fcd34d' : 'rgba(148, 175, 214, 0.72)')};
`;

export const PasswordToggleButton = styled.button`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 38px;
    height: 38px;
    padding: 0;
    border: 0;
    border-radius: 11px;
    background: transparent;
    color: rgba(166, 194, 232, 0.75);
    cursor: pointer;
    transition: background 150ms ease, color 150ms ease;

    &:hover:not(:disabled) {
        background: rgba(126, 176, 255, 0.1);
        color: #dbeafe;
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.3);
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
    ({ id, name, label, description, notice, icon, labelAction, rightElement, validate, ...props }, ref) => (
        <FormikField innerRef={ref} name={name} validate={validate}>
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
