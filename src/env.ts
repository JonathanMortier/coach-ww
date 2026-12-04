/** Version bêta : construite depuis la branche develop (variable BETA=1 au build). */
export const BETA = import.meta.env.VITE_BETA === '1';
export const VERSION = __APP_VERSION__;
export const KEY_PREFIX = BETA ? 'cww-beta.' : 'cww.';
