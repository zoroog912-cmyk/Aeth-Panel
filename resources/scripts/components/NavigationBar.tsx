import * as React from 'react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCogs, faLayerGroup, faSignOutAlt, faUser } from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import SearchContainer from '@/components/dashboard/search/SearchContainer';
import tw from 'twin.macro';
import styled, { css } from 'styled-components/macro';
import http from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import ThemeToggle from '@/components/elements/ThemeToggle';

interface Props {
    children?: React.ReactNode;
}

const SIDEBAR_WIDTH = '230px';

const Sidebar = styled.aside`
    display: none;

    @media (min-width: 768px) {
        position: fixed;
        top: 0;
        bottom: 0;
        left: 0;
        z-index: 30;
        display: flex;
        flex-direction: column;
        width: ${SIDEBAR_WIDTH};
        background: var(--aeth-nav-bg);
        border-right: 1px solid var(--aeth-nav-border);
        box-shadow: var(--aeth-nav-shadow);
        backdrop-filter: blur(18px);
        -webkit-backdrop-filter: blur(18px);
    }
`;

const SidebarBrand = styled.div`
    display: flex;
    flex: none;
    align-items: center;
    height: 60px;
    padding: 0 8px;
    border-bottom: 1px solid var(--aeth-border-subtle);

    & > a {
        padding: 0 10px;
        font-size: 1.3rem;
    }
`;

const SidebarBody = styled.div`
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
    min-height: 0;
    padding: 14px 10px;
    overflow-y: auto;
`;

const SidebarSection = styled.div`
    padding: 2px 10px 8px;
    color: var(--aeth-text-subtle);
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
`;

const sidebarItemStyles = css`
    position: relative;
    display: flex;
    align-items: center;
    gap: 11px;
    width: 100%;
    padding: 10px 12px;
    border-radius: 10px;
    border: 1px solid transparent;
    background: transparent;
    color: var(--aeth-nav-text);
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.2;
    text-align: left;
    text-decoration: none;
    cursor: pointer;
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background 180ms ease, border-color 180ms ease,
        box-shadow 180ms ease, color 180ms ease;

    svg {
        width: 15px;
        height: 15px;
        flex: none;
        color: var(--aeth-link);
        transition: transform 180ms ease;
    }

    span {
        color: inherit;
    }

    &:hover,
    &.active {
        color: var(--aeth-active-color);
        background: var(--aeth-hover-bg);
        border-color: var(--aeth-card-border);
        box-shadow: var(--aeth-card-shadow);

        svg {
            transform: scale(1.12);
        }
    }

    &:hover {
        transform: translateX(2px);
    }

    &.active {
        background: var(--aeth-active-bg-gradient);
        border-color: var(--aeth-active-border);
        box-shadow: inset 3px 0 0 var(--aeth-link), var(--aeth-card-shadow);
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }

    @media (prefers-reduced-motion: reduce) {
        transition: none;

        &:hover {
            transform: none;
        }
    }
`;

const SidebarLink = styled.a`
    ${sidebarItemStyles}
`;

const SidebarButton = styled.button`
    ${sidebarItemStyles}
`;

const SidebarSearch = styled.div`
    & .navigation-link {
        ${sidebarItemStyles}
    }
`;

const SidebarFooter = styled.div`
    display: flex;
    flex: none;
    flex-direction: column;
    gap: 8px;
    padding: 12px 10px 14px;
    border-top: 1px solid var(--aeth-border-subtle);
`;

const SidebarTheme = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 2px 4px 2px 10px;
    color: var(--aeth-text-subtle);
    font-size: 10.5px;
    font-weight: 700;
    letter-spacing: 0.14em;
    text-transform: uppercase;
`;

const MainContent = styled.div`
    min-height: 100vh;

    @media (min-width: 768px) {
        margin-left: ${SIDEBAR_WIDTH};
    }
`;

const MobileBar = styled.div`
    position: sticky;
    top: 0;
    z-index: 30;
    width: 100%;
    background: var(--aeth-nav-bg);
    border-bottom: 1px solid var(--aeth-nav-border);
    box-shadow: var(--aeth-nav-shadow);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);

    @media (min-width: 768px) {
        display: none;
    }
`;

const NavInner = styled.div`
    ${tw`relative mx-auto w-full flex items-center px-1`};
    height: 3.5rem;
    max-width: 1200px;
`;

const Logo = styled(Link)<{ $hasLogo?: boolean }>`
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

    img {
        width: 28px;
        height: 28px;
        flex: none;
        border-radius: 8px;
        object-fit: contain;
    }

    ${({ $hasLogo }) =>
        !$hasLogo &&
        css`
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

            &:hover::before {
                transform: rotate(6deg) scale(1.06);
                box-shadow: var(--aeth-logo-shadow-hover);
            }
        `}

    &:hover {
        transform: translateY(-1px);
        filter: drop-shadow(0 10px 20px var(--aeth-nav-logo-glow));
    }

    @media (max-width: 767px) {
        padding: 0 8px;
        font-size: 1.32rem;
    }
`;

const MobileMenuButton = styled.div`
    display: none;
    align-items: center;
    padding-left: 4px;

    @media (max-width: 767px) {
        display: flex;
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

const MobileSearch = styled.div`
    display: inline-flex;

    & .navigation-link {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 12px;
        border: 1px solid var(--aeth-card-border);
        background: var(--aeth-card-bg);
        color: var(--aeth-text-strong);
        cursor: pointer;
        box-shadow: var(--aeth-card-shadow);
        transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), border-color 180ms ease, box-shadow 180ms ease;

        svg {
            width: 15px;
            height: 15px;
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
    }
`;

const MenuButton = styled.button<{ $open: boolean }>`
    position: relative;
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 40px;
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

export default ({ children }: Props) => {
    const name = useStoreState((state: ApplicationStore) => state.settings.data?.name) || 'Krypton Hosting';
    const logoUrl =
        useStoreState((state: ApplicationStore) => state.settings.data?.logoUrl) ||
        '/images/branding/krypton-hosting-logo.png';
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
        <>
            <SpinnerOverlay visible={isLoggingOut} fixed />
            <Sidebar>
                <SidebarBrand>
                    <Logo to={'/'} $hasLogo={Boolean(logoUrl)}>
                        {logoUrl ? <img src={logoUrl} alt={''} /> : null}
                        {name}
                    </Logo>
                </SidebarBrand>
                <SidebarBody>
                    <SidebarSection>Navigation</SidebarSection>
                    <SidebarSearch>
                        <SearchContainer withLabel />
                    </SidebarSearch>
                    <SidebarLink as={NavLink} to={'/'} exact>
                        <FontAwesomeIcon icon={faLayerGroup} />
                        Dashboard
                    </SidebarLink>
                    {rootAdmin && (
                        <SidebarLink href={'/admin'} rel={'noreferrer'}>
                            <FontAwesomeIcon icon={faCogs} />
                            Admin Area
                        </SidebarLink>
                    )}
                    <SidebarLink as={NavLink} to={'/account'}>
                        <FontAwesomeIcon icon={faUser} />
                        Account Settings
                    </SidebarLink>
                </SidebarBody>
                <SidebarFooter>
                    <SidebarTheme>
                        <span>Appearance</span>
                        <ThemeToggle compact />
                    </SidebarTheme>
                    <SidebarButton type={'button'} onClick={onTriggerLogout}>
                        <FontAwesomeIcon icon={faSignOutAlt} />
                        Sign Out
                    </SidebarButton>
                </SidebarFooter>
            </Sidebar>
            <MobileBar>
                <NavInner>
                    <MobileMenuButton>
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
                    </MobileMenuButton>
                    <div id={'logo'} className={'flex-1'}>
                        <Logo to={'/'} $hasLogo={Boolean(logoUrl)} onClick={() => setMenuOpen(false)}>
                            {logoUrl ? <img src={logoUrl} alt={''} /> : null}
                            {name}
                        </Logo>
                    </div>
                    <MobileActions>
                        <MobileSearch>
                            <SearchContainer />
                        </MobileSearch>
                        <ThemeToggle compact />
                    </MobileActions>
                    <MobileMenu id={'mobile-navigation'} $open={menuOpen} aria-hidden={!menuOpen}>
                        <MobileLink
                            as={NavLink}
                            to={'/'}
                            exact
                            onClick={() => setMenuOpen(false)}
                            aria-label={'Dashboard'}
                        >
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
                        <MobileButton type={'button'} onClick={onTriggerLogout}>
                            <FontAwesomeIcon icon={faSignOutAlt} />
                            Sign Out
                        </MobileButton>
                    </MobileMenu>
                </NavInner>
            </MobileBar>
            <MainContent>{children}</MainContent>
        </>
    );
};
