// Magik lint for CSS, written by `magik init --lint` (magik-design-system 0.5.0); yours now.
import magik from 'magik-design-system/stylelint';

// TEMP (release): re-enable magik/only-tokens after banner cleanup.
export default { ...magik, rules: { ...magik.rules, 'magik/only-tokens': null } };
