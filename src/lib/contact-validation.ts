// Shared contact-form validation. Ported from notebook-dev-folio
// (src/lib/contact-validation.ts) minus the live AbstractAPI deliverability
// check — that call needs a secret key and this site is a static build, so
// the key would ship in the bundle. Format + disposable-domain guards catch
// nearly the same traffic with no network and no secrets.

const disposableDomains = new Set([
  '10minutemail.com', 'guerrillamail.com', 'mailinator.com', 'temp-mail.org',
  'throwaway.email', 'yopmail.com', 'getnada.com', 'maildrop.cc',
  'tempmail.ninja', 'fakeinbox.com', 'sharklasers.com', 'guerrillamailblock.com',
  'sjhdj.com', 'example.com', 'test.com', 'fake.com', 'invalid.com',
  'sdbhs.sd', 'test.test', 'fake.fake', '0-mail.com', '10mail.org',
  '20minutemail.com', '30minutemail.com', 'anonbox.net', 'anonymbox.com',
  'antispam.de', 'bccto.me', 'bigstring.com', 'casualdx.com',
  'deadaddress.com', 'devnullmail.com', 'discardmail.com', 'disposableinbox.com',
  'dispose.it', 'dispostable.com', 'dodgeit.com', 'dontreg.com',
  'dump-email.info', 'dumpmail.de', 'e4ward.com', 'emailmiser.com',
  'ephemail.net', 'explodemail.com', 'fakemailz.com', 'filzmail.com',
  'flyspam.com', 'forgetmail.com', 'getairmail.com', 'getonemail.com',
  'guerillamail.com', 'guerillamail.de', 'guerrillamail.biz',
  'guerrillamail.de', 'guerrillamail.net', 'guerrillamail.org',
  'haltospam.com', 'hidemail.de', 'hotpop.com', 'incognitomail.com',
  'instant-mail.de', 'jetable.com', 'jetable.org', 'junk1e.com',
  'killmail.com', 'killmail.net', 'kurzepost.de', 'lackmail.net',
  'letthemeatspam.com', 'mailcatch.com', 'mailexpire.com', 'mailnesia.com',
  'mailnull.com', 'mailzilla.com', 'nomail.xl.cx', 'nospam.ze.tc',
  'objectmail.com', 'ownmail.net', 'proxymail.eu', 'putthisinyouremail.com',
  'quickinbox.com', 'rcpt.at', 'reallymymail.com', 'recode.me',
  'regbypass.com', 'safetymail.info', 'sandelf.de', 'saynotospams.com',
  'selfdestructingmail.com', 'sneakemail.com',
  'sogetthis.com', 'soodonims.com', 'spam4.me', 'spamavert.com',
  'spambox.us', 'spamcero.com', 'spamcorptastic.com', 'spamfree24.org',
  'spamgourmet.com', 'spamherelots.com', 'spamhole.com', 'spaml.de',
  'spammotel.com', 'spamobox.com', 'spamspot.com', 'spamthis.co.uk',
  'speed.1s.fr', 'superrito.com', 'suremail.info', 'tempalias.com',
  'tempe4mail.com', 'tempemail.co.za', 'tempemail.net', 'tempinbox.com',
  'tempmail.eu', 'tempmail2.com', 'tempmaildemo.com', 'tempmailer.com',
  'tempomail.fr', 'temporarily.de', 'temporarioemail.com.br',
  'temporaryemail.net', 'temporaryforwarding.com', 'temporaryinbox.com',
  'thankyou2010.com', 'thisisnotmyrealemail.com', 'throwawayemailaddress.com',
  'tittbit.in', 'tradermail.info', 'trash-mail.at', 'trash-mail.com',
  'trashmail.at', 'trashmail.com', 'trashmail.me', 'trashmail.net',
  'trashymail.com', 'trashymail.net', 'uggsrock.com', 'veryreallymymail.com',
  'wasteland.rfc822.org', 'webemail.me', 'weg-werf-email.de',
  'wegwerfmail.de', 'wegwerfmail.net', 'wh4f.org', 'whyspam.me',
  'wilemail.com', 'willselfdestruct.com', 'winemaven.info',
  'wronghead.com', 'wuzup.net', 'wuzupmail.net', 'wwwnew.eu',
  'xagloo.com', 'xemaps.com', 'xents.com', 'xmaily.com',
  'yep.it', 'yogamaven.com', 'yopmail.fr', 'ypmail.webarnak.fr.eu.org',
  'zehnminutenmail.de', 'zippymail.info',
]);

export function validateName(name: string): string | null {
  const t = name.trim();
  if (!t) return 'Please enter your name.';
  if (t.length < 2) return 'Name must be at least 2 characters.';
  if (t.length > 60) return 'Name is too long.';
  if (!/^[\p{L}\s'.-]+$/u.test(t)) {
    return "Name can only contain letters, spaces, hyphens, apostrophes.";
  }
  if (!/\p{L}/u.test(t)) return 'Name must contain at least one letter.';
  if (/['.\-\s]{3,}/.test(t)) return 'Too many consecutive special characters.';
  if (/^[\s'.-]|[\s'.-]$/.test(t)) {
    return 'Name cannot start or end with a special character.';
  }
  const fakes = [
    /^test$/i, /^fake$/i, /^name$/i, /^(abc|xyz|123)$/i,
    /^(.)\1{4,}/, /^(qwerty|asdf|zxcv)/i,
    /^john\s+doe$/i, /^jane\s+doe$/i,
  ];
  if (fakes.some((p) => p.test(t))) return 'Please enter your real name.';
  const words = t.split(/\s+/).filter(Boolean);
  if (words.length > 4) return 'Please use a shorter name (max 4 words).';
  return null;
}

export function validateEmailFormat(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isDisposable(email: string): boolean {
  const domain = email.trim().split('@')[1]?.toLowerCase();
  return !!domain && disposableDomains.has(domain);
}

export function validateEmail(email: string): string | null {
  const t = email.trim();
  if (!t) return 'Please enter your email.';
  if (!validateEmailFormat(t)) return "That doesn't look like a valid email.";
  if (isDisposable(t)) return 'Please use a permanent email address.';
  const domain = t.split('@')[1]?.toLowerCase() ?? '';
  if (domain.length < 4 || !domain.includes('.')) return 'Email domain looks off.';
  return null;
}

export function validateMessage(message: string): string | null {
  const t = message.trim();
  if (!t) return 'Please write a message.';
  if (t.length < 10) return 'A few more words, please (min 10 characters).';
  if (t.length > 2000) return 'Message is too long (max 2000 characters).';
  return null;
}

export type ContactValues = { name: string; email: string; message: string };
export type FieldErrors = Partial<Record<keyof ContactValues, string>>;

export function validateAll(values: ContactValues): FieldErrors {
  const errors: FieldErrors = {};
  const n = validateName(values.name);
  const e = validateEmail(values.email);
  const m = validateMessage(values.message);
  if (n) errors.name = n;
  if (e) errors.email = e;
  if (m) errors.message = m;
  return errors;
}

// ---------- Live email deliverability check (AbstractAPI) ----------
// The key comes from PUBLIC_ABSTRACT_EMAIL_API_KEY. PUBLIC_ means Vite inlines
// it into the browser bundle: this is a static site, so the key is readable by
// anyone who views source. The env var buys rotation-in-one-place and keeps it
// out of git — it does NOT make it secret. To actually hide it, move this
// fetch behind a server route and drop the PUBLIC_ prefix.
// ponytail: client-side key, quota-limited; proxy via an Astro endpoint if abuse shows up.

const ABSTRACT_API_KEY = import.meta.env?.PUBLIC_ABSTRACT_EMAIL_API_KEY ?? '';

export type EmailApiResult = {
  valid: boolean;
  disposable?: boolean;
  reason?: string;
};

export const RATE_MS = 1100;

/** Free-plan AbstractAPI allows ~1 req/sec, so calls are spaced by RATE_MS. */
export async function checkEmailDeliverability(
  email: string,
  rate: { current: number },
  signal?: AbortSignal,
): Promise<EmailApiResult> {
  if (!ABSTRACT_API_KEY) return { valid: true, reason: 'no key configured' };

  const wait = RATE_MS - (Date.now() - rate.current);
  if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
  rate.current = Date.now();

  try {
    const response = await fetch(
      `https://emailvalidation.abstractapi.com/v1/?api_key=${ABSTRACT_API_KEY}&email=${encodeURIComponent(email)}`,
      { signal },
    );
    // Fail open: a quota error or outage must never block a real message.
    if (!response.ok) return { valid: true, reason: 'API unavailable' };
    const data = (await response.json()) as {
      deliverability?: string;
      is_valid_format?: { value?: boolean };
      is_mx_found?: { value?: boolean };
      is_disposable_email?: { value?: boolean };
    };
    return {
      valid:
        data.deliverability === 'DELIVERABLE' &&
        data.is_valid_format?.value !== false &&
        data.is_mx_found?.value !== false,
      disposable: data.is_disposable_email?.value === true,
      reason: data.deliverability,
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      return { valid: true, reason: 'aborted' };
    }
    return { valid: true, reason: 'API unavailable' };
  }
}
