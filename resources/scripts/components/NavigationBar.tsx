import * as React from 'react';
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCogs, faLayerGroup, faSignOutAlt } from '@fortawesome/free-solid-svg-icons';
import { useStoreState } from 'easy-peasy';
import { ApplicationStore } from '@/state';
import SearchContainer from '@/components/dashboard/search/SearchContainer';
import tw from 'twin.macro';
import styled from 'styled-components/macro';
import http from '@/api/http';
import SpinnerOverlay from '@/components/elements/SpinnerOverlay';
import Tooltip from '@/components/elements/tooltip/Tooltip';
import Avatar from '@/components/Avatar';

const NavBar = styled.div`
    position: sticky;
    top: 0;
    z-index: 30;
    width: 100%;
    overflow-x: auto;
    background: linear-gradient(180deg, rgba(8, 25, 52, 0.9) 0%, rgba(5, 16, 36, 0.84) 100%);
    border-bottom: 1px solid rgba(126, 176, 255, 0.14);
    box-shadow: 0 18px 40px -24px rgba(0, 0, 0, 0.95), inset 0 1px 0 rgba(255, 255, 255, 0.06);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
`;

const NavInner = styled.div`
    ${tw`mx-auto w-full flex items-center px-1`};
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
    background: linear-gradient(180deg, #ffffff 0%, #bfdbfe 100%);
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
    filter: drop-shadow(0 6px 14px rgba(37, 99, 235, 0.45));
    transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), filter 180ms ease;

    &::before {
        content: '';
        width: 26px;
        height: 26px;
        flex: none;
        border-radius: 9px;
        background: linear-gradient(145deg, #ffffff 0%, #dbeafe 100%);
        box-shadow: 0 10px 22px -10px rgba(96, 165, 250, 0.95), inset 0 1px 0 #ffffff;
        transform: rotate(-6deg);
        transition: transform 220ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 220ms ease;
    }

    &:hover {
        transform: translateY(-1px);
        filter: drop-shadow(0 10px 20px rgba(59, 130, 246, 0.7));
    }

    &:hover::before {
        transform: rotate(6deg) scale(1.06);
    }
`;

const RightNavigation = styled.div`
    & > a,
    & > button,
    & > .navigation-link {
        position: relative;
        ${tw`flex items-center h-full no-underline text-neutral-300 px-5 cursor-pointer`};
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
            box-shadow: 0 0 12px rgba(96, 165, 250, 0.85);
            transform: scaleX(0);
            transform-origin: center;
            transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        svg {
            transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), filter 180ms ease;
        }

        &:hover,
        &.active {
            color: #ffffff;
            background: rgba(59, 130, 246, 0.12);
        }

        &:hover {
            transform: translateY(-1px);
        }

        &:hover svg,
        &.active svg {
            transform: scale(1.1);
            filter: drop-shadow(0 0 10px rgba(96, 165, 250, 0.8));
        }

        &:hover::after,
        &.active::after {
            transform: scaleX(1);
        }

        &:focus-visible {
            outline: none;
            box-shadow: inset 0 0 0 2px rgba(96, 165, 250, 0.45);
        }
    }
`;

export default () => {
    const name = useStoreState((state: ApplicationStore) => state.settings.data!.name);
    const rootAdmin = useStoreState((state: ApplicationStore) => state.user.data!.rootAdmin);
    const [isLoggingOut, setIsLoggingOut] = useState(false);

    const onTriggerLogout = () => {
        setIsLoggingOut(true);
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
                    <Logo to={'/'}>{name}</Logo>
                </div>
                <RightNavigation className={'flex h-full items-center justify-center'}>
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
                    <Tooltip placement={'bottom'} content={'Sign Out'}>
                        <button onClick={onTriggerLogout}>
                            <FontAwesomeIcon icon={faSignOutAlt} />
                        </button>
                    </Tooltip>
                </RightNavigation>
            </NavInner>
        </NavBar>
    );
};
