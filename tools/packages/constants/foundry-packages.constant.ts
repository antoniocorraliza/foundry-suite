import type { FoundryPackage } from '../interfaces/foundry-package.interface.ts';

const ANGULAR_RANGE: string = '>=22.0.0 <23.0.0';
const ANGULAR_NODE_ENGINE: string = '^22.22.3 || ^24.15.0 || >=26.0.0';
const UTILS_NODE_ENGINE: string = '>=22.12.0';
const RXJS_RANGE: string = '^7.8.0';
// Build order: UI needs Utils built in dist/
export const FOUNDRY_PACKAGES: ReadonlyArray<FoundryPackage> = [
  {
    folder: 'foundry-utils',
    name: '@antoniocorraliza/foundry-utils',
    nodeEngine: UTILS_NODE_ENGINE,
    peerDependencies: {},
    optionalPeers: [],
    foundryPeers: [],
    sideEffects: false,
    nonEntryExports: [],
    notices: [
      {
        description: 'Unicode license for the table derived from CLDR (getFirstDayOfWeek)',
        // Renaming the CLDR table drops its license notice
        whenSourceHas: /\.cldr\.constant\.ts$/,
        noticePath: 'UNICODE-LICENSE.txt',
        licenseId: 'Unicode-3.0',
      },
    ],
  },
  {
    folder: 'foundry-core',
    name: '@antoniocorraliza/foundry-core',
    nodeEngine: ANGULAR_NODE_ENGINE,
    peerDependencies: {
      '@angular/common': ANGULAR_RANGE,
      '@angular/core': ANGULAR_RANGE,
      '@angular/router': ANGULAR_RANGE,
      rxjs: RXJS_RANGE,
    },
    optionalPeers: ['@angular/router'],
    foundryPeers: [],
    sideEffects: false,
    nonEntryExports: [],
    notices: [],
  },
  {
    folder: 'foundry-ui',
    name: '@antoniocorraliza/foundry-ui',
    nodeEngine: ANGULAR_NODE_ENGINE,
    peerDependencies: {
      '@angular/common': ANGULAR_RANGE,
      '@angular/core': ANGULAR_RANGE,
      '@angular/forms': ANGULAR_RANGE,
      '@angular/router': ANGULAR_RANGE,
      rxjs: RXJS_RANGE,
    },
    optionalPeers: ['@angular/router'],
    foundryPeers: ['foundry-utils'],
    // Style sheets are imported for their effect: a bundler could drop them
    sideEffects: ['**/*.css'],
    nonEntryExports: ['./styles/*.css'],
    notices: [
      {
        description: 'SIL Open Font License of the bundled fonts (Inter and Urbanist)',
        whenTarballHas: /^styles\/fonts\/.+\.woff2$/,
        noticePath: 'styles/fonts/OFL.txt',
        licenseId: 'OFL-1.1',
      },
    ],
  },
];
