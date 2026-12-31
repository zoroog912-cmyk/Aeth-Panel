import tw from 'twin.macro';
import { createGlobalStyle } from 'styled-components/macro';
// @ts-expect-error untyped font file
import font from '@fontsource-variable/ibm-plex-sans/files/ibm-plex-sans-latin-wght-normal.woff2';

export default createGlobalStyle`
    @font-face {
        font-family: 'IBM Plex Sans';
        font-style: normal;
        font-display: swap;
        font-weight: 100 700;
        src: url(${font}) format('woff2-variations');
        unicode-range: U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD;
    }

    html {
        min-height: 100%;
        background-color: var(--aeth-bg);
        scroll-behavior: smooth;
        -webkit-overflow-scrolling: touch;
    }

    @media (prefers-reduced-motion: reduce) {
        html {
            scroll-behavior: auto;
        }
    }

    body,
    body[class] {
        ${tw`font-sans text-neutral-200`};
        min-height: 100vh;
        overflow-x: hidden;
        letter-spacing: 0.015em;
        background-color: var(--aeth-bg);
        background-image: var(--aeth-page-backdrop);
        background-size: auto, auto, auto, 48px 48px, 48px 48px;
        background-attachment: fixed;
        color: var(--aeth-text);
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
        text-rendering: optimizeLegibility;
    }

    @media (max-width: 1024px) {
        body,
        body[class] {
            background-attachment: scroll;
        }
    }

    #app {
        min-height: 100vh;
    }

    h1, h2, h3, h4, h5, h6 {
        ${tw`font-medium tracking-normal font-header`};
        color: var(--aeth-text-heading);
    }

    p {
        ${tw`text-neutral-200 leading-snug font-sans`};
    }

    form {
        ${tw`m-0`};
    }

    textarea, select, input, button, button:focus, button:focus-visible {
        ${tw`outline-none`};
    }

    ::selection {
        background: var(--aeth-mark-bg);
        color: var(--aeth-mark-color);
    }

    input[type=number]::-webkit-outer-spin-button,
    input[type=number]::-webkit-inner-spin-button {
        -webkit-appearance: none !important;
        margin: 0;
    }

    input[type=number] {
        -moz-appearance: textfield !important;
    }

    /* Elevated surfaces for panels that use literal Tailwind utility classes. */
    #app [class~='bg-neutral-700'],
    #app [class~='bg-gray-600'] {
        box-shadow: inset 0 1px 0 var(--aeth-card-highlight), 0 20px 40px -28px var(--aeth-glow);
    }

    /* Scroll Bar Style */
    ::-webkit-scrollbar {
        background: none;
        width: 10px;
        height: 10px;
    }

    ::-webkit-scrollbar-thumb {
        border: solid 2px transparent;
        background: linear-gradient(180deg, var(--aeth-scroll-thumb-1), var(--aeth-scroll-thumb-2));
        background-clip: padding-box;
        border-radius: 999px;
        box-shadow: inset 0 1px 0 var(--aeth-card-highlight);
    }

    ::-webkit-scrollbar-thumb:hover {
        background: linear-gradient(180deg, var(--aeth-scroll-thumb-hover-1), var(--aeth-scroll-thumb-hover-2));
        background-clip: padding-box;
    }

    ::-webkit-scrollbar-track-piece {
        margin: 4px 0;
        background: var(--aeth-scroll-track);
    }

    ::-webkit-scrollbar-thumb:horizontal {
        background: linear-gradient(90deg, var(--aeth-scroll-thumb-1), var(--aeth-scroll-thumb-2));
        background-clip: padding-box;
    }

    ::-webkit-scrollbar-thumb:horizontal:hover {
        background: linear-gradient(90deg, var(--aeth-scroll-thumb-hover-1), var(--aeth-scroll-thumb-hover-2));
        background-clip: padding-box;
    }

    ::-webkit-scrollbar-corner {
        background: transparent;
    }
`;
