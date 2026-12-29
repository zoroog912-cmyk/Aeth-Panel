import * as React from 'react';
import ContentBox from '@/components/elements/ContentBox';
import UpdatePasswordForm from '@/components/dashboard/forms/UpdatePasswordForm';
import UpdateEmailAddressForm from '@/components/dashboard/forms/UpdateEmailAddressForm';
import ConfigureTwoFactorForm from '@/components/dashboard/forms/ConfigureTwoFactorForm';
import PageContentBlock from '@/components/elements/PageContentBlock';
import tw from 'twin.macro';
import { breakpoint } from '@/theme';
import styled, { css } from 'styled-components/macro';
import MessageBox from '@/components/MessageBox';
import { useLocation } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
import { useThemeMode, ThemeMode } from '@/themeMode';

const Container = styled.div`
    ${tw`flex flex-wrap`};

    & > div {
        ${tw`w-full`};

        ${breakpoint('sm')`
      width: calc(50% - 1rem);
    `}

        ${breakpoint('md')`
      ${tw`w-auto flex-1`};
    `}
    }
`;

const AppearanceGrid = styled.div`
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 0.85rem;

    ${breakpoint('sm')`
        grid-template-columns: repeat(2, minmax(0, 1fr));
    `}
`;

const AppearanceOption = styled.button<{ $active: boolean }>`
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.85rem;
    width: 100%;
    padding: 0.85rem 0.95rem;
    text-align: left;
    border-radius: 0.9rem;
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    color: var(--aeth-text);
    cursor: pointer;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, box-shadow 180ms ease,
        background 180ms ease;

    &:hover {
        transform: translateY(-2px);
        border-color: var(--aeth-card-border-hover);
        box-shadow: var(--aeth-card-shadow-hover);
    }

    &:active {
        transform: translateY(0);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }

    ${(props) =>
        props.$active &&
        css`
            border-color: var(--aeth-active-border);
            background: var(--aeth-active-bg-gradient);
            color: var(--aeth-active-color);
            box-shadow: 0 16px 34px -20px var(--aeth-glow-strong), inset 0 1px 0 var(--aeth-card-highlight);
        `}

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover {
            transform: none;
        }
    }
`;

const OptionIcon = styled.span<{ $active: boolean }>`
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    width: 2.4rem;
    height: 2.4rem;
    border-radius: 0.75rem;
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-header-bg);
    color: var(--aeth-text-muted);
    transition: background 180ms ease, color 180ms ease, box-shadow 180ms ease, transform 180ms ease;

    ${(props) =>
        props.$active &&
        css`
            border-color: rgba(147, 197, 253, 0.5);
            background: linear-gradient(160deg, #3b82f6 0%, #2563eb 55%, #1d4ed8 100%);
            color: #ffffff;
            box-shadow: 0 10px 20px -12px var(--aeth-glow-strong), inset 0 1px 0 rgba(255, 255, 255, 0.3);
            transform: scale(1.03);
        `}

    svg {
        width: 1rem;
        height: 1rem;
    }
`;

const OptionTitle = styled.span`
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.9rem;
    font-weight: 600;
    color: var(--aeth-text-strong);
`;

const OptionDescription = styled.span`
    display: block;
    margin-top: 0.15rem;
    font-size: 0.75rem;
    color: var(--aeth-text-muted);
`;

const ActiveTag = styled.span`
    display: inline-flex;
    align-items: center;
    padding: 0.1rem 0.45rem;
    border-radius: 999px;
    border: 1px solid var(--aeth-active-border);
    background: var(--aeth-pill-bg);
    color: var(--aeth-link);
    font-size: 0.625rem;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
`;

const AppearanceSettings = () => {
    const { theme, setTheme } = useThemeMode();

    const options: Array<{
        value: ThemeMode;
        label: string;
        description: string;
        icon: typeof faSun;
    }> = [
        {
            value: 'light',
            label: 'White',
            description: 'Bright, clean workspace',
            icon: faSun,
        },
        {
            value: 'dark',
            label: 'Dark Navy',
            description: 'Deep navy, easy on the eyes',
            icon: faMoon,
        },
    ];

    return (
        <div>
            <p css={tw`text-sm text-neutral-300 mb-4`}>
                Choose how AethCloud looks. Your selection is saved to your account and follows you across devices.
            </p>
            <AppearanceGrid role={'group'} aria-label={'Color theme'}>
                {options.map((option) => {
                    const active = theme === option.value;

                    return (
                        <AppearanceOption
                            key={option.value}
                            type={'button'}
                            $active={active}
                            aria-pressed={active}
                            onClick={() => setTheme(option.value)}
                        >
                            <OptionIcon $active={active}>
                                <FontAwesomeIcon icon={option.icon} />
                            </OptionIcon>
                            <span css={tw`min-w-0`}>
                                <OptionTitle>
                                    {option.label}
                                    {active && <ActiveTag>Active</ActiveTag>}
                                </OptionTitle>
                                <OptionDescription>{option.description}</OptionDescription>
                            </span>
                        </AppearanceOption>
                    );
                })}
            </AppearanceGrid>
        </div>
    );
};

export default () => {
    const { state } = useLocation<undefined | { twoFactorRedirect?: boolean }>();

    return (
        <PageContentBlock title={'Account Overview'}>
            {state?.twoFactorRedirect && (
                <MessageBox title={'2-Factor Required'} type={'error'}>
                    Your account must have two-factor authentication enabled in order to continue.
                </MessageBox>
            )}

            <ContentBox title={'Appearance'} css={state?.twoFactorRedirect ? tw`mt-4` : tw`mt-10`}>
                <AppearanceSettings />
            </ContentBox>

            <Container css={[tw`lg:grid lg:grid-cols-3 mb-10 mt-8`]}>
                <ContentBox title={'Update Password'} showFlashes={'account:password'}>
                    <UpdatePasswordForm />
                </ContentBox>
                <ContentBox css={tw`mt-8 sm:mt-0 sm:ml-8`} title={'Update Email Address'} showFlashes={'account:email'}>
                    <UpdateEmailAddressForm />
                </ContentBox>
                <ContentBox css={tw`md:ml-8 mt-8 md:mt-0`} title={'Two-Step Verification'}>
                    <ConfigureTwoFactorForm />
                </ContentBox>
            </Container>
        </PageContentBlock>
    );
};
