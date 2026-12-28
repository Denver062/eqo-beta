import nextCoreWebVitals from 'eslint-config-next/core-web-vitals';
import nextTypescript from 'eslint-config-next/typescript';

const eslintConfig = [
  ...nextCoreWebVitals,
  ...nextTypescript,
  {
    // Build config: CommonJS by design, not application code
    ignores: ['next.config.js'],
  },
  {
    // Intentionally downgraded from error to warning:
    // - no-explicit-any: pre-existing typing debt (~80 spots) in the map/WebSocket
    //   integration code; clean up gradually rather than in one risky pass
    // - set-state-in-effect: polling/fetch effects that kick off synchronously
    //   are the intended pattern here
    // - refs: Map.tsx derives pixel positions from the imperative map handle
    rules: {
      '@typescript-eslint/no-explicit-any': 'warn',
      'react-hooks/set-state-in-effect': 'warn',
      'react-hooks/refs': 'warn',
    },
  },
];

export default eslintConfig;
