import { defineConfig } from 'vitest/config';

/** The largest tests draw every component several ways. A busy machine, or CI, needs longer than the usual five seconds. */
const testTimeout = 30_000;

export default defineConfig({
  test: {
    projects: [
      { test: { name: 'spec', testTimeout, include: ['tests/spec.test.ts', 'tests/skill.test.ts', 'tests/ios.test.ts', 'tests/dates.test.ts', 'tests/forms.test.ts', 'tests/brand.test.ts', 'tests/delivery.test.ts', 'tests/sections.test.ts', 'tests/server.test.ts', 'tests/tiers.test.ts'], environment: 'node' } },
      { test: { name: 'web', testTimeout, include: ['tests/web*.test.tsx'], environment: 'jsdom', css: false } },
      {
        // React Native runs here through react-native-web: it tests logic and roles, not iOS itself.
        resolve: { alias: [{ find: /^react-native$/, replacement: 'react-native-web' }, { find: /^react-native-svg$/, replacement: new URL('./node_modules/react-native-svg/lib/module/index.js', import.meta.url).pathname }], extensions: ['.web.js', '.web.ts', '.web.tsx', '.mjs', '.js', '.ts', '.tsx', '.json'] },
        test: { name: 'native', testTimeout, include: ['tests/native*.test.tsx'], environment: 'jsdom', server: { deps: { inline: [/react-native/] } } },
      },
    ],
  },
});
