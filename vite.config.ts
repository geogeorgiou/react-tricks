import path from 'node:path';

import mdx from '@mdx-js/rollup';
import rehypeShiki from '@shikijs/rehype';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import remarkFrontmatter from 'remark-frontmatter';
import remarkMdxFrontmatter from 'remark-mdx-frontmatter';
import { defineConfig, lazyPlugins } from 'vite-plus';

import { feedbackPlugin } from './src/features/feedback/feedback-plugin';

export default defineConfig({
  // The pre-commit hook (.vite-hooks/pre-commit) runs `vp staged`.
  staged: {
    '*': 'vp check --fix',
    '.github/**/*.{yml,yaml}': 'scripts/lint-actions.sh',
  },
  lint: {
    plugins: ['oxc', 'typescript', 'unicorn'],
    categories: {
      correctness: 'warn',
    },
    env: {
      builtin: true,
    },
    ignorePatterns: ['dist', 'coverage', 'reports', '.stryker-tmp'],
    overrides: [
      {
        files: ['**/*.{ts,tsx}'],
        rules: {
          'constructor-super': 'error',
          'for-direction': 'error',
          'getter-return': 'error',
          'no-async-promise-executor': 'error',
          'no-case-declarations': 'error',
          'no-class-assign': 'error',
          'no-compare-neg-zero': 'error',
          'no-cond-assign': 'error',
          'no-const-assign': 'error',
          'no-constant-binary-expression': 'error',
          'no-constant-condition': 'error',
          'no-control-regex': 'error',
          'no-debugger': 'error',
          'no-delete-var': 'error',
          'no-dupe-class-members': 'error',
          'no-dupe-else-if': 'error',
          'no-dupe-keys': 'error',
          'no-duplicate-case': 'error',
          'no-empty': 'error',
          'no-empty-character-class': 'error',
          'no-empty-pattern': 'error',
          'no-empty-static-block': 'error',
          'no-ex-assign': 'error',
          'no-extra-boolean-cast': 'error',
          'no-fallthrough': 'error',
          'no-func-assign': 'error',
          'no-global-assign': 'error',
          'no-import-assign': 'error',
          'no-invalid-regexp': 'error',
          'no-irregular-whitespace': 'error',
          'no-loss-of-precision': 'error',
          'no-misleading-character-class': 'error',
          'no-new-native-nonconstructor': 'error',
          'no-nonoctal-decimal-escape': 'error',
          'no-obj-calls': 'error',
          'no-prototype-builtins': 'error',
          'no-redeclare': 'error',
          'no-regex-spaces': 'error',
          'no-self-assign': 'error',
          'no-setter-return': 'error',
          'no-shadow-restricted-names': 'error',
          'no-sparse-arrays': 'error',
          'no-this-before-super': 'error',
          'no-undef': 'error',
          'no-unexpected-multiline': 'error',
          'no-unreachable': 'error',
          'no-unsafe-finally': 'error',
          'no-unsafe-negation': 'error',
          'no-unsafe-optional-chaining': 'error',
          'no-unused-labels': 'error',
          'no-unused-private-class-members': 'error',
          'no-unused-vars': [
            'error',
            {
              argsIgnorePattern: '^_',
              varsIgnorePattern: '^_',
            },
          ],
          'no-useless-backreference': 'error',
          'no-useless-catch': 'error',
          'no-useless-escape': 'error',
          'no-with': 'error',
          'require-yield': 'error',
          'use-isnan': 'error',
          'valid-typeof': 'error',
          'no-array-constructor': 'error',
          'no-unused-expressions': 'error',
          'typescript/ban-ts-comment': 'error',
          'typescript/no-duplicate-enum-values': 'error',
          'typescript/no-empty-object-type': 'error',
          'typescript/no-explicit-any': 'error',
          'typescript/no-extra-non-null-assertion': 'error',
          'typescript/no-misused-new': 'error',
          'typescript/no-namespace': 'error',
          'typescript/no-non-null-asserted-optional-chain': 'error',
          'typescript/no-require-imports': 'error',
          'typescript/no-this-alias': 'error',
          'typescript/no-unnecessary-type-constraint': 'error',
          'typescript/no-unsafe-declaration-merging': 'error',
          'typescript/no-unsafe-function-type': 'error',
          'typescript/no-wrapper-object-types': 'error',
          'typescript/prefer-as-const': 'error',
          'typescript/prefer-namespace-keyword': 'error',
          'typescript/triple-slash-reference': 'error',
          'react/rules-of-hooks': 'error',
          'react/exhaustive-deps': 'warn',
          'react/static-components': 'error',
          'react/use-memo': 'error',
          'react/preserve-manual-memoization': 'error',
          'react/incompatible-library': 'warn',
          'react/immutability': 'error',
          'react/globals': 'error',
          'react/refs': 'error',
          'react/set-state-in-effect': 'error',
          'react/error-boundaries': 'error',
          'react/purity': 'error',
          'react/set-state-in-render': 'error',
          'react/unsupported-syntax': 'warn',
          'react/only-export-components': [
            'error',
            {
              allowConstantExport: true,
              allowCompoundComponents: true,
            },
          ],
        },
        plugins: ['react'],
        env: {
          es2022: true,
          browser: true,
        },
      },
      {
        files: ['src/lessons/**/*.{ts,tsx}'],
        rules: {
          'react/exhaustive-deps': 'off',
          'react/hooks': 'off',
          'react/capitalized-calls': 'off',
          'react/static-components': 'off',
          'react/use-memo': 'off',
          'react/void-use-memo': 'off',
          'react/preserve-manual-memoization': 'off',
          'react/memo-dependencies': 'off',
          'react/incompatible-library': 'off',
          'react/immutability': 'off',
          'react/globals': 'off',
          'react/refs': 'off',
          'react/exhaustive-effect-dependencies': 'off',
          'react/set-state-in-effect': 'off',
          'react/no-deriving-state-in-effects': 'off',
          'react/error-boundaries': 'off',
          'react/purity': 'off',
          'react/set-state-in-render': 'off',
          'react/invariant': 'off',
          'react/todo': 'off',
          'react/syntax': 'off',
          'react/unsupported-syntax': 'off',
          'react/rule-suppression': 'off',
          // Lessons fire-and-forget promises in effects on purpose.
          'typescript/no-floating-promises': 'off',
        },
        plugins: ['react'],
      },
      {
        files: ['src/components/ui/**/*.tsx'],
        rules: {
          'react/only-export-components': 'off',
        },
        plugins: ['react'],
      },
    ],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    jsPlugins: [
      {
        name: 'vite-plus',
        specifier: 'vite-plus/oxlint-plugin',
      },
    ],
    rules: {
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
  },
  fmt: {
    arrowParens: 'always',
    bracketSpacing: true,
    semi: true,
    singleQuote: true,
    tabWidth: 2,
    trailingComma: 'all',
    printWidth: 80,
    jsxSingleQuote: true,
    bracketSameLine: true,
    sortPackageJson: false,
    sortImports: {
      internalPattern: ['@/'],
    },
    sortTailwindcss: {
      stylesheet: './src/index.css',
      functions: ['cn', 'cva', 'clsx'],
    },
    // .agents/skills is vendored from upstream; keep it byte-identical.
    ignorePatterns: [
      'build',
      'dist',
      'coverage',
      'reports',
      '.stryker-tmp',
      'pnpm-lock.yaml',
      '.agents',
    ],
  },
  plugins: lazyPlugins(() => [
    {
      enforce: 'pre',
      ...mdx({
        remarkPlugins: [remarkFrontmatter, remarkMdxFrontmatter],
        rehypePlugins: [
          [
            rehypeShiki,
            {
              themes: { light: 'github-light', dark: 'github-dark' },
              defaultColor: 'light',
            },
          ],
        ],
      }),
    },
    react({ include: /\.(mdx|js|jsx|ts|tsx)$/ }),
    tailwindcss(),
    feedbackPlugin(),
  ]),
  server: {
    // Listen on 0.0.0.0 so devices on the local network can open the dev server
    host: true,
    port: 3000,
  },
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react',
              test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
            },
            {
              name: 'ui',
              test: /node_modules[\\/](radix-ui|@radix-ui[\\/][^\\/]+|lucide-react)[\\/]/,
            },
          ],
        },
      },
    },
  },
  test: {
    setupFiles: ['./vitest.setup.ts'],
    pool: 'threads',
    coverage: {
      exclude: ['src/**/test-utils/**', 'src/main.tsx'],
    },
    // The file extension picks the environment: a `.test.ts` file runs in
    // Node, a `.test.tsx` file renders components in jsdom. A `.test.ts` file
    // that needs the DOM opts in with `// @vitest-environment jsdom`.
    projects: [
      {
        extends: true,
        test: {
          name: 'node',
          environment: 'node',
          include: [
            'src/**/*.test.ts',
            '.sandcastle/**/*.test.ts',
            'scripts/**/*.test.ts',
          ],
        },
      },
      {
        extends: true,
        test: {
          name: 'jsdom',
          environment: 'jsdom',
          include: ['src/**/*.test.tsx'],
        },
      },
    ],
  },
});
