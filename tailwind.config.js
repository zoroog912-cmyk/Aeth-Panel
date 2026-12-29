const colors = require('tailwindcss/colors');

const gray = {
    50: 'rgb(var(--aeth-neutral-50) / <alpha-value>)',
    100: 'rgb(var(--aeth-neutral-100) / <alpha-value>)',
    200: 'rgb(var(--aeth-neutral-200) / <alpha-value>)',
    300: 'rgb(var(--aeth-neutral-300) / <alpha-value>)',
    400: 'rgb(var(--aeth-neutral-400) / <alpha-value>)',
    500: 'rgb(var(--aeth-neutral-500) / <alpha-value>)',
    600: 'rgb(var(--aeth-neutral-600) / <alpha-value>)',
    700: 'rgb(var(--aeth-neutral-700) / <alpha-value>)',
    800: 'rgb(var(--aeth-neutral-800) / <alpha-value>)',
    900: 'rgb(var(--aeth-neutral-900) / <alpha-value>)',
};

const primary = {
    50: '#eff6ff',
    100: '#dbeafe',
    200: '#bfdbfe',
    300: '#93c5fd',
    400: '#60a5fa',
    500: '#3b82f6',
    600: '#2563eb',
    700: '#1d4ed8',
    800: '#1e40af',
    900: '#1e3a8a',
};

module.exports = {
    content: ['./resources/scripts/**/*.{js,ts,tsx}'],
    theme: {
        extend: {
            fontFamily: {
                header: ['"IBM Plex Sans"', '"Roboto"', 'system-ui', 'sans-serif'],
            },
            colors: {
                black: '#050c18',
                // "primary" and "neutral" are deprecated, prefer the use of "blue" and "gray"
                // in new code.
                primary: primary,
                blue: primary,
                gray: gray,
                neutral: gray,
                cyan: colors.cyan,
            },
            fontSize: {
                '2xs': '0.625rem',
            },
            transitionDuration: {
                250: '250ms',
            },
            borderColor: (theme) => ({
                default: theme('colors.neutral.400', 'currentColor'),
            }),
        },
    },
    plugins: [
        require('@tailwindcss/line-clamp'),
        require('@tailwindcss/forms')({
            strategy: 'class',
        }),
    ],
};
