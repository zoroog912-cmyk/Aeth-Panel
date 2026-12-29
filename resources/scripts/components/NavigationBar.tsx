import * as React from 'react';
import { useState } from 'react';
import { css } from 'styled-components/macro';
import { Link, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCogs, faLayerGroup, faSignOutAlt, faSearch, faUser } from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import SearchContainer from '@/components/dashboard/search/SearchContainer';
import tw from 'twin.macro';
import styled from 'styled-components/macro';
import http from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import Avatar from '@/components/Avatar';
import ThemeToggle from '@/components/elements/ThemeToggle';

const NavBar = styled.div`
    position: sticky;
    top: 0;
    z-index: 30;
    width: 100%;
    background: var(--aeth-nav-bg);
    border-bottom: 1px solid var(--aeth-nav-border);
    box-shadow: var(--aeth-nav-shadow);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
`;

const NavInner = styled.div`
    ${tw`relative mx-auto w-full flex items-center px-1`};
    height: 3.5rem;
    max-width: 1200px;
`;

const Logo = styled(Link)`
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 0 14px;
    font-size: 1.45rem;
    font-weight: 700;
    letter-spacing: -0.02em;
    text-decoration: none;
    background: var(--aeth-nav-logo-gradient);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 6px 14px var(--aeth-nav-logo-glow));
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), filter 180ms ease;

    &::before {
        content: '';
        width: 26px;
        height: 26px;
        flex: none;
        border-radius: 9px;
        background: var(--aeth-logo-bg);
        box-shadow: var(--aeth-logo-shadow);
        transform: rotate(-6deg);
        transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;
    }

    &:hover {
        transform: translateY(-1px);
        filter: drop-shadow(0 10px 20px var(--aeth-nav-logo-glow));
    }

    &:hover::before {
        transform: rotate(6deg) scale(1.06);
        box-shadow: var(--aeth-logo-shadow-hover);
    }

    @media (max-width: 767px) {
        padding-left: 6px;
        font-size: 1.32rem;
    }
`;

const DesktopNavigation = styled.div`
    ${tw`flex h-full items-center justify-center`};

    & > a,
    & > button,
    & > div > .navigation-link,
    & > .navigation-link {
        position: relative;
        ${tw`flex items-center h-full no-underline px-5 cursor-pointer`};
        color: var(--aeth-nav-text);
        transition: color 180ms ease, background 180ms ease, transform 180ms ease;

        &::after {
            content: '';
            position: absolute;
            left: 16px;
            right: 16px;
            bottom: 9px;
            height: 2px;
            border-radius: 999px;
            background: linear-gradient(90deg, #60a5fa, #22d3ee);
            box-shadow: 0 0 12px var(--aeth-glow-strong);
            transform: scaleX(0);
            transform-origin: center;
            transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        svg {
            transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), filter 180ms ease;
        }

        &:hover,
        &.active {
            color: var(--aeth-nav-text-active);
            background: var(--aeth-nav-hover-bg);
        }

        &:hover {
            transform: translateY(-1px);
        }

        &:hover svg,
        &.active svg {
            transform: scale(1.1);
            filter: drop-shadow(0 0 10px var(--aeth-glow-strong));
        }

        &:hover::after,
        &.active::after {
            transform: scaleX(1);
        }

        &:focus-visible {
            outline: none;
            box-shadow: inset 0 0 0 2px var(--aeth-focus-ring);
        }
    }

    & .aeth-theme-toggle {
        margin: 0 8px;
    }

    @media (max-width: 767px) {
        display: none;
    }
`;

const MobileActions = styled.div`
    display: none;
    align-items: center;
    gap: 6px;

    @media (max-width: 767px) {
        display: flex;
    }
`;

const MenuButton = styled.button<{ $open: boolean }>`
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 42px;
    height: 40px;
    padding: 0;
    border-radius: 12px;
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    color: var(--aeth-text-strong);
    cursor: pointer;
    box-shadow: var(--aeth-card-shadow);
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, box-shadow 180ms ease;

    & > span {
        display: block;
        width: 18px;
        height: 2px;
        border-radius: 999px;
        background: currentColor;
        transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease;
    }

    &:hover {
        transform: translateY(-1px);
        border-color: var(--aeth-card-border-hover);
        box-shadow: var(--aeth-card-shadow-hover);
    }

    &:active {
        transform: scale(0.96);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }

    ${(props) =>
        props.$open &&
        `
        & > span:nth-child(1) {
            transform: translateY(7px) rotate(45deg);
        }

        & > span:nth-child(2) {
            opacity: 0;
        }

        & > span:nth-child(3) {
            transform: translateY(-7px) rotate(-45deg);
        }
    `}
`;

const MobileMenu = styled.div<{ $open: boolean }>`
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    z-index: 40;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    border-bottom: 1px solid var(--aeth-nav-border);
    background: var(--aeth-nav-bg);
    box-shadow: var(--aeth-card-shadow-hover);
    backdrop-filter: blur(22px);
    -webkit-backdrop-filter: blur(22px);
    opacity: ${(props) => (props.$open ? 1 : 0)};
    transform: translateY(${(props) => (props.$open ? '0' : '-10px')});
    pointer-events: ${(props) => (props.$open ? 'auto' : 'none')};
    transition: opacity 180ms ease, transform 200ms cubic-bezier(0.22, 1, 0.36, 1);

    @media (min-width: 768px) {
        display: none;
    }
`;

const mobileItemStyles = css`
    display: flex;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 11px 12px;
    border-radius: 12px;
    border: 1px solid transparent;
    color: var(--aeth-text);
    font-size: 14px;
    font-weight: 600;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    background: transparent;
    transition: transform 160ms cubic-bezier(0.22, 1, 0.36, 1), background 160ms ease, border-color 160ms ease,
        color 160ms ease, box-shadow 160ms ease;

    svg {
        width: 16px;
        height: 16px;
        color: var(--aeth-link);
        transition: transform 160ms ease;
    }

    &:hover,
    &.active {
        color: var(--aeth-active-color);
        background: var(--aeth-hover-bg);
        border-color: var(--aeth-card-border);
        transform: translateX(2px);
        box-shadow: var(--aeth-card-shadow);
    }

    &:hover svg,
    &.active svg {
        transform: scale(1.1);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }
`;

const MobileLink = styled.a`
    ${mobileItemStyles}
`;

const MobileButton = styled.button`
    ${mobileItemStyles}
`;

const MobileDivider = styled.div`
    height: 1px;
    margin: 6px 4px;
    background: var(--aeth-border-subtle);
`;

const MobileSearchRow = styled.div`
    padding: 0;

    & .navigation-link {
        ${mobileItemStyles}
    }
`;

export default () => {
    const name = useStoreState((state: ApplicationStore) => state.settings.data!.name);
    const rootAdmin = useStoreState((state: ApplicationStore) => state.user.data!.rootAdmin);
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);

    const onTriggerLogout = () => {
        setIsLoggingOut(true);
        setMenuOpen(false);
        http.post('/auth/logout').finally(() => {
            // @ts-expect-error this is valid
            window.location = '/';
        });
    };

    return (
        <NavBar>
            <SpinnerOverlay visible={isLoggingOut} fixed />
            <NavInner>
                <div id={'logo'} className={'flex-1'}>
                    <Logo to={'/'} onClick={() => setMenuOpen(false)}>
                        {name}
                    </Logo>
                </div>
                <DesktopNavigation>
                    <SearchContainer />
                    <Tooltip placement={'bottom'} content={'Dashboard'}>
                        <NavLink to={'/'} exact>
                            <FontAwesomeIcon icon={faLayerGroup} />
                        </NavLink>
                    </Tooltip>
                    {rootAdmin && (
                        <Tooltip placement={'bottom'} content={'Admin'}>
                            <a href={'/admin'} rel={'noreferrer'}>
                                <FontAwesomeIcon icon={faCogs} />
                            </a>
                        </Tooltip>
                    )}
                    <Tooltip placement={'bottom'} content={'Account Settings'}>
                        <NavLink to={'/account'}>
                            <span className={'flex items-center w-5 h-5'}>
                                <Avatar.User />
                            </span>
                        </NavLink>
                    </Tooltip>
                    <ThemeToggle compact />
                    <Tooltip placement={'bottom'} content={'Sign Out'}>
                        <button onClick={onTriggerLogout}>
                            <FontAwesomeIcon icon={faSignOutAlt} />
                        </button>
                    </Tooltip>
                </DesktopNavigation>
                <MobileActions>
                    <ThemeToggle compact />
                    <MenuButton
                        type={'button'}
                        $open={menuOpen}
                        onClick={() => setMenuOpen((open) => !open)}
                        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                        aria-expanded={menuOpen}
                        aria-controls={'mobile-navigation'}
                    >
                        <span />
                        <span />
                        <span />
                    </MenuButton>
                </MobileActions>
                <MobileMenu id={'mobile-navigation'} $open={menuOpen} aria-hidden={!menuOpen}>
                    <MobileLink as={NavLink} to={'/'} exact onClick={() => setMenuOpen(false)} aria-label={'Dashboard'}>
                        <FontAwesomeIcon icon={faLayerGroup} />
                        Dashboard
                    </MobileLink>
                    {rootAdmin && (
                        <MobileLink href={'/admin'} rel={'noreferrer'} onClick={() => setMenuOpen(false)}>
                            <FontAwesomeIcon icon={faCogs} />
                            Admin Area
                        </MobileLink>
                    )}
                    <MobileLink as={NavLink} to={'/account'} onClick={() => setMenuOpen(false)}>
                        <FontAwesomeIcon icon={faUser} />
                        Account Settings
                    </MobileLink>
                    <MobileDivider />
                    <MobileSearchRow>
                        <SearchContainer withLabel />
                    </MobileSearchRow>
                    <MobileDivider />
                    <MobileButton type={'button'} onClick={onTriggerLogout}>
                        <FontAwesomeIcon icon={faSignOutAlt} />
                        Sign Out
                    </MobileButton>
                </MobileMenu>
            </NavInner>
        </NavBar>
    );
};
