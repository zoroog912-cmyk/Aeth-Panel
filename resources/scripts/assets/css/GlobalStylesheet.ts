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

    :root {
        color-scheme: dark;
        --aeth-bg: #050c18;
        --aeth-border: rgba(126, 176, 255, 0.16);
        --aeth-glow: rgba(59, 130, 246, 0.45);
    }

    html {
        min-height: 100%;
        background-color: #050c18;
    }

    body,
    body[class] {
        ${tw`font-sans text-neutral-200`};
        min-height: 100vh;
        letter-spacing: 0.015em;
        background-color: #050c18;
        background-image: radial-gradient(1100px 720px at 10% -12%, rgba(37, 99, 235, 0.22), transparent 60%),
            radial-gradient(940px 680px at 100% 0%, rgba(14, 165, 233, 0.13), transparent 58%),
            radial-gradient(1000px 820px at 50% 122%, rgba(29, 78, 216, 0.17), transparent 62%),
            linear-gradient(rgba(137, 184, 255, 0.028) 1px, transparent 1px),
            linear-gradient(90deg, rgba(137, 184, 255, 0.028) 1px, transparent 1px);
        background-size: auto, auto, auto, 48px 48px, 48px 48px;
        background-attachment: fixed;
        -webkit-font-smoothing: antialiased;
        -moz-osx-font-smoothing: grayscale;
    }

    #app {
        min-height: 100vh;
    }

    h1, h2, h3, h4, h5, h6 {
        ${tw`font-medium tracking-normal font-header`};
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
        background: rgba(59, 130, 246, 0.45);
        color: #ffffff;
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
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 20px 40px -28px rgba(0, 0, 0, 0.85);
    }

    /* Scroll Bar Style */
    ::-webkit-scrollbar {
        background: none;
        width: 14px;
        height: 14px;
    }

    ::-webkit-scrollbar-thumb {
        border: solid 3px transparent;
        background: linear-gradient(180deg, #2f5a94, #17315c);
        background-clip: padding-box;
        border-radius: 999px;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.18);
    }

    ::-webkit-scrollbar-thumb:hover {
        background: linear-gradient(180deg, #3b82f6, #1d4ed8);
        background-clip: padding-box;
    }

    ::-webkit-scrollbar-track-piece {
        margin: 4px 0;
        background: rgba(4, 14, 30, 0.45);
    }

    ::-webkit-scrollbar-thumb:horizontal {
        background: linear-gradient(90deg, #2f5a94, #17315c);
        background-clip: padding-box;
    }

    ::-webkit-scrollbar-thumb:horizontal:hover {
        background: linear-gradient(90deg, #3b82f6, #1d4ed8);
        background-clip: padding-box;
    }

    ::-webkit-scrollbar-corner {
        background: transparent;
    }
`;
