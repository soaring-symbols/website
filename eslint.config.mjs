import withNuxt from '@nuxt/eslint-config'

// Appended, so these win over withNuxt's own rules
export default withNuxt().append({
  languageOptions: {
    globals: {
      $fetch: false,
    },
  },
  rules: {
    // oxfmt writes void elements as <img />
    'vue/html-self-closing': 'off',
    '@typescript-eslint/no-explicit-any': 'off',
    '@typescript-eslint/no-unused-vars': [
      'error',
      { ignoreRestSiblings: true },
    ],
  },
})
