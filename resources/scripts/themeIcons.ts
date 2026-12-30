import {
    faBolt,
    faCircle,
    faFire,
    faGem,
    faHeart,
    faLeaf,
    faMoon,
    faStar,
    faSun,
    faTint,
} from '@fortawesome/free-solid-svg-icons';

const THEME_ICONS: Record<string, typeof faSun> = {
    sun: faSun,
    moon: faMoon,
    gem: faGem,
    bolt: faBolt,
    leaf: faLeaf,
    heart: faHeart,
    tint: faTint,
    fire: faFire,
    star: faStar,
    circle: faCircle,
};

export const getThemeIcon = (icon?: string) => THEME_ICONS[icon ?? ''] ?? faCircle;
