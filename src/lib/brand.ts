/**
 * Single source of truth for brand identity.
 * Change it here and it updates the storefront, admin console and metadata.
 */
export const BRAND = {
  /** Full legal / display name */
  name: "LuSnazzy Fashion House",
  /** Leading word of the wordmark */
  short: "LuSnazzy",
  /** Accented remainder of the wordmark */
  suffix: "Fashion House",
  /** Where the house is from — shown under the wordmark */
  origin: "Kachin State · Myanmar",
  /** Square logo (black background, white artwork) */
  logo: "/logo/logo.jpg",
} as const;
