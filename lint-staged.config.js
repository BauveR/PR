export default {
  '*': 'secretlint --maskSecrets',
  '*.{ts,tsx,js}': 'eslint --max-warnings=0',
  '*.{ts,tsx}': () => 'tsc -b --noEmit',
}
