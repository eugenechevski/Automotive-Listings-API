module.exports = [
  {
    ignores: ['node_modules', 'uploads'],
    files: ['**/*.js'],
    languageOptions: {
      ecmaVersion: 2021,
      sourceType: 'commonjs',
    },
    rules: {
      'no-console': 'off',
    },
  },
];
