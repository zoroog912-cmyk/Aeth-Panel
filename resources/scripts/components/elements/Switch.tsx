import React, { useMemo } from 'react';
import styled from 'styled-components/macro';
import { v4 } from 'uuid';
import tw from 'twin.macro';
import Label from '@/components/elements/Label';
import Input from '@/components/elements/Input';

const ToggleContainer = styled.div`
    ${tw`relative select-none w-12 leading-normal`};

    & > input[type='checkbox'] {
        ${tw`hidden`};
    }

    & > label {
        position: relative;
        ${tw`mb-0 block overflow-hidden cursor-pointer rounded-full h-6`};
        background: var(--aeth-field-bg);
        border: 1px solid var(--aeth-field-border);
        box-shadow: var(--aeth-field-shadow);
        transition: background 200ms ease, border-color 200ms ease, box-shadow 200ms ease;

        &::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 0.14rem;
            width: 1.1rem;
            height: 1.1rem;
            margin-top: -0.55rem;
            border-radius: 999px;
            background: var(--aeth-logo-bg);
            box-shadow: var(--aeth-checkbox-shadow);
            transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 200ms ease;
        }
    }

    & > label:hover {
        border-color: var(--aeth-field-border-hover);
    }

    & > input[type='checkbox']:checked + label {
        background: var(--aeth-accent-gradient-compact);
        border-color: var(--aeth-accent-border-strong);
        box-shadow: inset 0 2px 5px rgba(3, 12, 28, 0.4), 0 0 18px var(--aeth-glow);

        &::before {
            transform: translateX(1.42rem);
            background: linear-gradient(160deg, #ffffff, var(--aeth-accent-light));
            box-shadow: 0 0 12px var(--aeth-focus-ring), inset 0 1px 0 #ffffff;
        }
    }
`;

export interface SwitchProps {
    name: string;
    label?: string;
    description?: string;
    defaultChecked?: boolean;
    readOnly?: boolean;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    children?: React.ReactNode;
}

const Switch = ({ name, label, description, defaultChecked, readOnly, onChange, children }: SwitchProps) => {
    const uuid = useMemo(() => v4(), []);

    return (
        <div css={tw`flex items-center`}>
            <ToggleContainer css={tw`flex-none`}>
                {children || (
                    <Input
                        id={uuid}
                        name={name}
                        type={'checkbox'}
                        onChange={(e) => onChange && onChange(e)}
                        defaultChecked={defaultChecked}
                        disabled={readOnly}
                    />
                )}
                <Label htmlFor={uuid} />
            </ToggleContainer>
            {(label || description) && (
                <div css={tw`ml-4 w-full`}>
                    {label && (
                        <Label css={[tw`cursor-pointer`, !!description && tw`mb-0`]} htmlFor={uuid}>
                            {label}
                        </Label>
                    )}
                    {description && <p css={tw`text-neutral-400 text-sm mt-2`}>{description}</p>}
                </div>
            )}
        </div>
    );
};

export default Switch;
