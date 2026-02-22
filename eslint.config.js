// @ts-check
const eslint = require("@eslint/js");
const { defineConfig } = require("eslint/config");
const tseslint = require("typescript-eslint");
const angular = require("angular-eslint");

module.exports = defineConfig([
  {
    files: ["**/*.ts"],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    languageOptions: {
      parser: require('@typescript-eslint/parser'),
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        projectService: true,
        tsconfigRootDir: __dirname,
      },
    },
    processor: angular.processInlineTemplates,
    rules: {
      "@angular-eslint/directive-selector": [
        "error",
        {
          type: "attribute",
          prefix: "app",
          style: "camelCase",
        },
      ],
      "@angular-eslint/component-selector": [
        "error",
        {
          type: "element",
          prefix: "app",
          style: "kebab-case",
        },
      ],
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/class-methods-use-this': 'off',
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports'
        },
      ],
      '@typescript-eslint/explicit-function-return-type': [
        'error',
        {
          allowedNames: ['loadComponent', 'loadChildren']
        },
      ],
      '@typescript-eslint/explicit-member-accessibility': [
        'error',
        {
          accessibility: 'no-public'
        },
      ],
      '@typescript-eslint/max-params': [
        'error',
        {
          max: 5,
        },
      ],
      '@typescript-eslint/init-declarations': 'off',
      '@typescript-eslint/member-ordering': [
        'error',
        {
          default: [
            'signature',
            'call-signature',

            'abstract-field',
            'static-field',
            '#private-field',
            'private-field',
            'protected-field',
            'public-field',
            'decorated-field',

            'constructor',

            'decorated-get',
            'decorated-set',

            'public-get',
            'public-set',

            'public-method',

            'protected-get',
            'protected-set',

            'protected-method',

            'private-get',
            'private-set',

            'private-method',

            '#private-get',
            '#private-set',

            '#private-method'
          ]
        },
      ],
      '@typescript-eslint/method-signature-style': ['error', 'method'],
      '@typescript-eslint/naming-convention': [
        'error',
        {
          selector: ['parameter', 'variable'],
          format: null,
          filter: {
            regex: '^_$',
            match: true,
          },
        },
        {
          selector: ['variable'],
          format: ['UPPER_CASE', 'strictCamelCase']
        },
        {
          selector: ['objectLiteralProperty'],
          format: null,
          filter: {
            regex: '^[A-Z]$',
            match: false,
          },
        },
        {
          selector: ['typeProperty', 'objectLiteralProperty'],
          format: null,
          filter: {
            regex: '^partnerId_old$',
            match: true,
          },
        },
        {
          selector: ['typeProperty', 'objectLiteralProperty'],
          format: ['camelCase', 'strictCamelCase', 'snake_case', 'UPPER_CASE'],
        },
        {
          selector: [
            'variable',
            'function',
            'parameter',
            'classProperty',
            'objectLiteralProperty',
            'classMethod',
            'objectLiteralMethod',
            'typeMethod',
            'accessor'
          ],
          format: ['strictCamelCase']
        },
        {
          selector: ['class', 'interface', 'enum'],
          format: ['StrictPascalCase']
        },
        {
          selector: ['enumMember'],
          format: ['UPPER_CASE']
        },
      ],
      '@typescript-eslint/no-deprecated': 'warn',
      '@typescript-eslint/no-use-before-define': 'off',
      '@typescript-eslint/no-empty-function': [
        'error',
        {
          allow: ['constructors'],
        }
      ],
      '@typescript-eslint/no-explicit-any': [
        'warn',
        {
          ignoreRestArgs: true,
          fixToUnknown: true
        }
      ],
      '@typescript-eslint/no-extraneous-class': [
        'error',
        {
          allowWithDecorator: true,
        },
      ],
      "@typescript-eslint/no-invalid-void-type": [
        "error",
        {
          "allowInGenericTypeArguments": true
        }
      ],
      '@typescript-eslint/no-magic-numbers': [
        'warn',
        {
          detectObjects: false,
          ignoreArrayIndexes: true,
          ignoreDefaultValues: true,
          ignoreClassFieldInitialValues: true,
          enforceConst: true,
          ignoreEnums: true,
          ignoreReadonlyClassProperties: true,
        },
      ],
      '@typescript-eslint/parameter-properties': [
        'error',
        {
          allow: ['readonly', 'public readonly', 'private readonly', 'protected readonly'],
        },
      ],
      '@typescript-eslint/prefer-enum-initializers': 'off',
      '@typescript-eslint/prefer-promise-reject-errors': 'warn',
      '@typescript-eslint/prefer-readonly-parameter-types': 'off',
      '@typescript-eslint/promise-function-async': [
        'error',
        {
          checkArrowFunctions: false,
        },
      ],
      '@typescript-eslint/require-array-sort-compare': 'off',
      '@typescript-eslint/strict-boolean-expressions': 'off',
      '@typescript-eslint/unbound-method': [
        'error',
        {
          ignoreStatic: true,
        },
      ],
      "@typescript-eslint/no-unused-vars": [
        'error',
        { argsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/prefer-destructuring': 'off',
    },
  },
  {
    files: ["**/*.html"],
    extends: [
      angular.configs.templateRecommended,
      angular.configs.templateAccessibility,
    ],
    rules: {},
  }
]);
