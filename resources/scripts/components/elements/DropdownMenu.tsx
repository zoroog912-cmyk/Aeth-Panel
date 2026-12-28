import React, { createRef } from 'react';
import styled from 'styled-components/macro';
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
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 8px 18px -12px rgba(0, 0, 0, 0.9);
        ${(props) => (props.danger ? tw`text-red-100 bg-red-500/25` : tw`text-white bg-blue-500/25`)};
    }

    &:focus-visible {
        outline: none;
        box-shadow: 0 0 0 3px rgba(96, 165, 250, 0.3);
    }
`;

const Menu = styled.div`
    ${tw`absolute p-2 rounded-xl z-50`};
    border: 1px solid rgba(126, 176, 255, 0.2);
    background: linear-gradient(160deg, rgba(18, 46, 88, 0.98) 0%, rgba(7, 23, 49, 0.99) 100%);
    box-shadow: 0 30px 60px -24px rgba(0, 0, 0, 0.95), 0 18px 40px -24px rgba(37, 99, 235, 0.5),
        inset 0 1px 0 rgba(255, 255, 255, 0.09);
    color: #cfe3ff;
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
