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
