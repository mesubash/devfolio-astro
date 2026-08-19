/// <reference types="astro/client" />

interface ImportMetaEnv {
  /** Formspree form ID — public endpoint identifier, not a secret. */
  readonly PUBLIC_FORMSPREE_FORM_ID?: string;
  /**
   * AbstractAPI email-validation key. PUBLIC_ = inlined into the browser
   * bundle. Rotatable + out of git, but not hidden. Unset disables the check.
   */
  readonly PUBLIC_ABSTRACT_EMAIL_API_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
