import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const NEXT_DEFAULT_EXPORT_FILES = [
  'src/app/**/{page,layout,template,default,loading,error,global-error,not-found}.tsx',
  'src/app/**/{opengraph-image,twitter-image,icon,apple-icon,sitemap,robots,manifest}.{ts,tsx}',
  'src/proxy.ts',
  '*.config.{ts,mjs,js}',
];

const baseRules = {
  'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['warn', { max: 30, skipBlankLines: true, skipComments: true }],
  'max-params': ['error', 3],
  'max-depth': ['error', 3],
  complexity: ['error', 10],
  'no-nested-ternary': 'error',
  'no-console': ['error', { allow: ['warn', 'error'] }],
  'no-debugger': 'error',
  'no-alert': 'error',
  'no-var': 'error',
  'prefer-const': 'error',
  eqeqeq: ['error', 'always'],
  curly: ['error', 'multi-line'],
  'no-param-reassign': ['error', { props: true }],
  'no-restricted-syntax': [
    'error',
    {
      selector: "MemberExpression[object.name='process'][property.name='env']",
      message: 'Read environment variables through "@/lib/env" only.',
    },
  ],
  'import/no-cycle': ['error', { maxDepth: 10 }],
  'import/no-default-export': 'error',
  'import/no-duplicates': 'error',
  'import/first': 'error',
  'import/newline-after-import': 'error',
  '@typescript-eslint/no-explicit-any': 'error',
  '@typescript-eslint/no-non-null-assertion': 'error',
  '@typescript-eslint/explicit-module-boundary-types': 'error',
  '@typescript-eslint/consistent-type-imports': ['error', { fixStyle: 'inline-type-imports' }],
  '@typescript-eslint/no-unused-vars': [
    'error',
    { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
  ],
  '@typescript-eslint/no-floating-promises': 'off',
  'no-restricted-imports': [
    'error',
    {
      patterns: [
        {
          group: ['../../*', '../../../*'],
          message: 'Use the "@/*" alias instead of imports that cross folders.',
        },
        {
          group: ['@/features/*/*'],
          message: 'Import other features only through their index.ts.',
        },
      ],
    },
  ],
};

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  { rules: baseRules },
  {
    // Routing files and tool configs must default-export.
    files: NEXT_DEFAULT_EXPORT_FILES,
    rules: { 'import/no-default-export': 'off' },
  },
  {
    // Layering: lower layers never import higher layers.
    files: ['src/components/ui/**', 'src/components/shared/**', 'src/lib/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/features', '@/features/*', '@/app/*'],
              message: 'Lower layers must not import features or app code.',
            },
          ],
        },
      ],
    },
  },
  {
    // Components return JSX; the rule docs' component examples omit return types.
    files: ['**/*.tsx'],
    rules: { '@typescript-eslint/explicit-module-boundary-types': 'off' },
  },
  {
    // The only place allowed to read process.env.
    files: ['src/lib/env.ts', '*.config.{ts,mjs,js}', 'src/instrumentation.ts'],
    rules: { 'no-restricted-syntax': 'off' },
  },
  {
    // Test files and tooling configs are exempt from size limits.
    files: ['tests/**', '*.config.{ts,mjs,js}'],
    rules: {
      'max-lines-per-function': 'off',
      'max-lines': 'off',
      'no-restricted-syntax': 'off',
      'no-param-reassign': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },
  {
    // shadcn-generated primitives keep upstream shape.
    files: ['src/components/ui/**'],
    rules: { 'max-lines-per-function': 'off', complexity: 'off' },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'coverage/**',
    'playwright-report/**',
    'test-results/**',
    'next-env.d.ts',
    '.claude/**',
    '.agents/**',
    '.scratch/**',
  ]),
]);

export default eslintConfig;
