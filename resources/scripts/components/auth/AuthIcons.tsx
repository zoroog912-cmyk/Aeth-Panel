import React from 'react';

type IconProps = React.SVGProps<SVGSVGElement>;

const baseProps: IconProps = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
    focusable: false,
};

export const CloudGlyphIcon = (props: IconProps) => (
    <svg viewBox={'0 0 24 24'} fill={'currentColor'} aria-hidden={true} focusable={false} {...props}>
        <path d={'M6.85 18.25h9.7a4.1 4.1 0 0 0 .67-8.14 6.25 6.25 0 0 0-12 1.46 3.6 3.6 0 0 0 1.63 6.68Z'} />
        <path
            d={'M8.1 13.6a2.75 2.75 0 0 1 2.65-3.45 4.2 4.2 0 0 1 7.55 1.45'}
            fill={'none'}
            stroke={'currentColor'}
            strokeOpacity={0.45}
            strokeWidth={1.25}
            strokeLinecap={'round'}
        />
    </svg>
);

export const UserIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <path d={'M16 19v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 17.5V19'} />
        <circle cx={'10'} cy={'8'} r={'3.25'} />
    </svg>
);

export const LockIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <rect x={'5'} y={'10.5'} width={'14'} height={'10'} rx={'2.5'} />
        <path d={'M8 10.5V7.75a4 4 0 0 1 8 0v2.75'} />
        <path d={'M12 14.5v2'} />
    </svg>
);

export const MailIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <rect x={'3.5'} y={'5.5'} width={'17'} height={'13'} rx={'2.5'} />
        <path d={'m4.5 7 7.5 6 7.5-6'} />
    </svg>
);

export const ShieldCheckIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <path d={'M12 3.5 5.5 6v5.2c0 4.1 2.7 7.4 6.5 9.3 3.8-1.9 6.5-5.2 6.5-9.3V6L12 3.5Z'} />
        <path d={'m9.2 12.2 2 2 3.6-4'} />
    </svg>
);

export const KeyIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <circle cx={'8.5'} cy={'15.5'} r={'3.5'} />
        <path d={'m11 13 8-8'} />
        <path d={'m16 8 2 2'} />
        <path d={'m13.5 10.5 2 2'} />
    </svg>
);

export const EyeIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <path d={'M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z'} />
        <circle cx={'12'} cy={'12'} r={'2.75'} />
    </svg>
);

export const EyeOffIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <path d={'M3 3l18 18'} />
        <path d={'M10.6 6.1A9.7 9.7 0 0 1 12 6c6 0 9.5 6 9.5 6a17 17 0 0 1-2.3 3.1'} />
        <path d={'M6.5 6.6C4 8.2 2.5 12 2.5 12s3.5 6 9.5 6c1.4 0 2.7-.3 3.9-.8'} />
        <path d={'M9.9 9.9a3 3 0 0 0 4.2 4.2'} />
    </svg>
);

export const ArrowRightIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <path d={'M4.5 12h15'} />
        <path d={'m13.5 6 6 6-6 6'} />
    </svg>
);

export const ArrowLeftIcon = (props: IconProps) => (
    <svg {...baseProps} {...props}>
        <path d={'M19.5 12h-15'} />
        <path d={'m10.5 6-6 6 6 6'} />
    </svg>
);

export const GoogleIcon = (props: IconProps) => (
    <svg viewBox={'0 0 24 24'} aria-hidden={true} focusable={false} {...props}>
        <path
            fill={'#4285F4'}
            d={
                'M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z'
            }
        />
        <path
            fill={'#34A853'}
            d={
                'M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z'
            }
        />
        <path
            fill={'#FBBC05'}
            d={
                'M5.27 14.29A7.18 7.18 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A12 12 0 0 0 0 12c0 1.94.47 3.76 1.29 5.38l3.98-3.09Z'
            }
        />
        <path
            fill={'#EA4335'}
            d={
                'M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z'
            }
        />
    </svg>
);

export const GitHubIcon = (props: IconProps) => (
    <svg viewBox={'0 0 24 24'} aria-hidden={true} focusable={false} {...props}>
        <path
            fill={'currentColor'}
            d={
                'M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2.17c-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z'
            }
        />
    </svg>
);

export const DiscordIcon = (props: IconProps) => (
    <svg viewBox={'0 0 24 24'} aria-hidden={true} focusable={false} {...props}>
        <path
            fill={'#5865F2'}
            d={
                'M20.32 4.57A19.79 19.79 0 0 0 15.45 3c-.21.38-.45.9-.62 1.31a18.27 18.27 0 0 0-5.66 0c-.17-.41-.42-.93-.63-1.31a19.74 19.74 0 0 0-4.87 1.57C.58 9.35-.29 14.02.15 18.62a19.9 19.9 0 0 0 6.05 3.06c.49-.66.92-1.37 1.29-2.11-.71-.27-1.39-.59-2.03-.98.17-.12.34-.25.5-.38a14.2 14.2 0 0 0 12.08 0c.17.13.33.26.5.38-.65.39-1.33.72-2.04.99.37.74.8 1.44 1.29 2.1a19.86 19.86 0 0 0 6.06-3.06c.51-5.33-.88-9.96-3.53-14.05ZM8.02 15.78c-1.18 0-2.15-1.08-2.15-2.4 0-1.32.95-2.4 2.15-2.4 1.2 0 2.17 1.08 2.15 2.4 0 1.32-.95 2.4-2.15 2.4Zm7.96 0c-1.18 0-2.15-1.08-2.15-2.4 0-1.32.95-2.4 2.15-2.4 1.2 0 2.17 1.08 2.15 2.4 0 1.32-.95 2.4-2.15 2.4Z'
            }
        />
    </svg>
);
