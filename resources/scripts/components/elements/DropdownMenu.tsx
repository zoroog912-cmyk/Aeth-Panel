import React, { createRef } from 'react';
import styled, { css } from 'styled-components/macro';
import tw from 'twin.macro';
import Fade from '@/components/elements/Fade';

interface Props {
    children: React.ReactNode;
    renderToggle: (onClick: (e: React.MouseEvent<any, MouseEvent>) => void) => React.ReactChild;
}

export const DropdownButtonRow = styled.button<{ danger?: boolean }>`
    ${tw`p-2 flex items-center rounded-lg w-full text-neutral-300`};
    transition: transform 150ms cubic-bezier(0.22, 1, 0.36, 1), background 150ms ease, color 150ms ease,
        box-shadow 150ms ease;

    &:hover {
        transform: translateX(2px);
        box-shadow: var(--aeth-card-shadow);
        ${(props) =>
            props.danger
                ? css`
                      color: var(--aeth-tone-offline-text);
                      background: var(--aeth-tone-offline-bg);
                  `
                : css`
                      color: var(--aeth-active-color);
                      background: var(--aeth-active-bg);
                  `};
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px var(--aeth-focus-ring);
    }
`;

const Menu = styled.div`
    ${tw`absolute p-2 rounded-xl z-50`};
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-menu-bg);
    box-shadow: var(--aeth-modal-shadow);
    color: var(--aeth-text);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
`;

interface State {
    posX: number;
    visible: boolean;
}

class DropdownMenu extends React.PureComponent<Props, State> {
    menu = createRef<HTMLDivElement>();

    state: State = {
        posX: 0,
        visible: false,
    };

    componentWillUnmount() {
        this.removeListeners();
    }

    componentDidUpdate(prevProps: Readonly<Props>, prevState: Readonly<State>) {
        const menu = this.menu.current;

        if (this.state.visible && !prevState.visible && menu) {
            document.addEventListener('click', this.windowListener);
            document.addEventListener('contextmenu', this.contextMenuListener);
            menu.style.left = `${Math.round(this.state.posX - menu.clientWidth)}px`;
        }

        if (!this.state.visible && prevState.visible) {
            this.removeListeners();
        }
    }

    removeListeners = () => {
        document.removeEventListener('click', this.windowListener);
        document.removeEventListener('contextmenu', this.contextMenuListener);
    };

    onClickHandler = (e: React.MouseEvent<any, MouseEvent>) => {
        e.preventDefault();
        this.triggerMenu(e.clientX);
    };

    contextMenuListener = () => this.setState({ visible: false });

    windowListener = (e: MouseEvent) => {
        const menu = this.menu.current;

        if (e.button === 2 || !this.state.visible || !menu) {
            return;
        }

        if (e.target === menu || menu.contains(e.target as Node)) {
            return;
        }

        if (e.target !== menu && !menu.contains(e.target as Node)) {
            this.setState({ visible: false });
        }
    };

    triggerMenu = (posX: number) =>
        this.setState((s) => ({
            posX: !s.visible ? posX : s.posX,
            visible: !s.visible,
        }));

    render() {
        return (
            <div>
                {this.props.renderToggle(this.onClickHandler)}
                <Fade timeout={150} in={this.state.visible} unmountOnExit>
                    <Menu
                        ref={this.menu}
                        onClick={(e) => {
                            e.stopPropagation();
                            this.setState({ visible: false });
                        }}
                        style={{ width: '12rem' }}
                    >
                        {this.props.children}
                    </Menu>
                </Fade>
            </div>
        );
    }
}

export default DropdownMenu;
