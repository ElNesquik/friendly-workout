// Friendly Workout "mecha cockpit" theme.
// Direction (from E:\Claude Projects\UI References): monochrome wireframe monitors on near-black, thin light lines,
// one warm amber accent (body-scan HUD), light-weight technical type.
// Rebuild after edits:  npm run theme
import {defineTheme} from '@astryxdesign/core/theme';
import {neutralTheme} from '@astryxdesign/theme-neutral';

// The app always runs in dark mode, so light and dark get the same value.
const both = (v: string): [string, string] => [v, v];

export const mechaTheme = defineTheme({
  name: 'mecha',
  extends: neutralTheme,
  typography: {
    heading: {family: 'Rajdhani', fallbacks: '"Segoe UI", system-ui, sans-serif'},
    body: {family: 'Barlow', fallbacks: 'system-ui, -apple-system, sans-serif'},
  },
  radius: {base: 0, multiplier: 0},
  tokens: {
    // amber HUD accent
    '--color-accent': both('#f2b155'),
    '--color-on-accent': both('#160e02'),
    '--color-accent-muted': both('#f2b15524'),
    '--color-text-accent': both('#f6c47e'),
    '--color-icon-accent': both('#f6c47e'),

    // near-black monitor glass
    '--color-background-body': both('#06080b'),
    '--color-background-surface': both('#0a0d11'),
    '--color-background-card': both('#0c1015'),
    '--color-background-popover': both('#11161d'),
    '--color-background-muted': both('#080b0e'),
    '--color-overlay-hover': both('#ffffff0f'),
    '--color-overlay-pressed': both('#ffffff1f'),

    // white line-work
    '--color-text-primary': both('#e9ecef'),
    '--color-text-secondary': both('#8b949e'),
    '--color-text-disabled': both('#4f5761'),
    '--color-icon-primary': both('#e9ecef'),
    '--color-icon-secondary': both('#8b949e'),
    '--color-border': both('#262c33'),
    '--color-border-emphasized': both('#5b646e'),
    '--color-track': both('#1a1f25'),
    '--color-skeleton': both('#1a1f25'),

    // status
    '--color-success': both('#8fe0a6'),
    '--color-on-success': both('#04130a'),
    '--color-warning': both('#ff8a3d'),
    '--color-on-warning': both('#1a0a00'),
    '--color-error': both('#ff5252'),
    '--color-on-error': both('#160303'),
  },
});
