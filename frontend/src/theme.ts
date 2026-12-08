import overpassFont from '@fontsource-variable/overpass/files/overpass-latin-wght-normal.woff2';
import { createTheme } from '@mui/material/styles';

export const colors = {
    primary: '#175b57',
    secondary: '#b44b35',
    background: '#f6f2ea',
    surface: '#fffdfa',
    selectedSurface: '#e3eeea',
    text: '#18332f',
    muted: '#52665f',
    border: '#75887e',
    divider: '#cfd8ce',
    white: '#ffffff',
    routeMuted: '#7b8b85',
};

export const theme = createTheme({
    palette: {
        primary: { main: colors.primary, contrastText: colors.white },
        secondary: { main: colors.secondary, contrastText: colors.white },
        text: { primary: colors.text, secondary: colors.muted },
        background: { default: colors.background, paper: colors.surface },
        divider: colors.divider,
        action: { selected: colors.selectedSurface },
    },
    typography: {
        fontFamily: '"Overpass Variable", system-ui, sans-serif',
        h1: {
            fontFamily: 'Georgia, "Times New Roman", serif',
            fontSize: 'clamp(2.35rem, 5vw, 3.8rem)',
            fontWeight: 400,
            lineHeight: 1.1,
            letterSpacing: '-0.035em',
        },
        h2: { fontSize: '1.3rem', fontWeight: 750, lineHeight: 1.3 },
        button: { textTransform: 'none', fontWeight: 700 },
        overline: {
            fontSize: '0.7rem',
            fontWeight: 700,
            letterSpacing: '0.12em',
        },
    },
    shape: { borderRadius: 12 },
    components: {
        MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
                root: { minHeight: 48, borderRadius: 24, paddingInline: 28 },
            },
        },
        MuiOutlinedInput: {
            styleOverrides: { notchedOutline: { borderColor: colors.border } },
        },
        MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
        MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
        MuiCssBaseline: {
            styleOverrides: {
                '@font-face': {
                    fontFamily: 'Overpass Variable',
                    fontWeight: '100 900',
                    fontDisplay: 'swap',
                    src: `url(${overpassFont}) format('woff2')`,
                    ascentOverride: '98%',
                    descentOverride: '28%',
                    lineGapOverride: '0%',
                },
                ':root': {
                    '--skyhaul-primary': colors.primary,
                    colorScheme: 'light',
                },
                body: { fontVariantNumeric: 'tabular-nums' },
                'button:focus-visible, a:focus-visible': {
                    outline: `3px solid ${colors.primary}`,
                    outlineOffset: 3,
                },
                '.maplibregl-map .maplibregl-popup-content': {
                    background: colors.surface,
                    color: colors.text,
                    border: `1px solid ${colors.border}`,
                    borderRadius: 12,
                    padding: 18,
                },
                '.maplibregl-map .maplibregl-popup-close-button': {
                    color: colors.text,
                    fontSize: '1.5rem',
                    padding: '0 6px',
                },
                '@media (prefers-reduced-motion: reduce)': {
                    '.MuiSkeleton-root, .MuiSkeleton-root::after, .MuiCircularProgress-root, .MuiCircularProgress-circle':
                        { animation: 'none' },
                },
            },
        },
    },
});
