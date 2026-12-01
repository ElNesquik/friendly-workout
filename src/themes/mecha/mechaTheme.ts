// Friendly Workout theme, matched to the Digital Closet "Dot + one-color glass" look (Cockpit Dot mood).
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
    heading: {family: 'Chakra Petch', fallbacks: 'Bahnschrift, "Segoe UI", system-ui, sans-serif'},
    body: {family: 'Chakra Petch', fallbacks: 'Bahnschrift, system-ui, -apple-system, sans-serif'},
  },
  radius: {base: 0, multiplier: 0},
  tokens: {
    // amber HUD accent
    '--color-accent': both('#ff6a2b'),
    '--color-on-accent': both('#1a0700'),
    '--color-accent-muted': both('#ff6a2b24'),
    '--color-text-accent': both('#ff8a55'),
    '--color-icon-accent': both('#ff8a55'),

    // near-black monitor glass
    '--color-background-body': both('#0b0909'),
    '--color-background-surface': both('#19191a'),
    '--color-background-card': both('#28282a75'),
    '--color-background-popover': both('#232325'),
    '--color-background-muted': both('#3c3c4060'),
    '--color-overlay-hover': both('#ffffff0f'),
    '--color-overlay-pressed': both('#ffffff1f'),

    // white line-work
    '--color-text-primary': both('#ececec'),
    '--color-text-secondary': both('#adadad'),
    '--color-text-disabled': both('#6b6b6b'),
    '--color-icon-primary': both('#ececec'),
    '--color-icon-secondary': both('#adadad'),
    '--color-border': both('#ffffff14'),
    '--color-border-emphasized': both('#ffffff33'),
    '--color-track': both('#ffffff1a'),
    '--color-skeleton': both('#ffffff1a'),

    // status
    '--color-success': both('#8be0b0'),
    '--color-on-success': both('#04130a'),
    '--color-warning': both('#ff8a3d'),
    '--color-on-warning': both('#1a0a00'),
    '--color-error': both('#ff4155'),
    '--color-on-error': both('#160303'),
  },
});
