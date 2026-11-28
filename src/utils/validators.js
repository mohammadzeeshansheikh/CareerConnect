export const VALIDATION_PATTERNS = {
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_10_DIGITS: /^\d{10}$/,
  STRONG_PASSWORD: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/,
  URL: /^https?:\/\/.+/,
};

export const VALIDATION_MESSAGES = {
  REQUIRED: 'This field is required.',
  EMAIL: 'Please enter a valid email address.',
  PHONE: 'Phone number must be exactly 10 digits.',
  STRONG_PASSWORD:
    'Password must be 8+ characters with uppercase, lowercase, number, and special character.',
  PASSWORD_MATCH: 'Passwords do not match.',
  URL: 'Please enter a valid URL starting with http:// or https://.',
};

export function trimmedMinLengthRule(min, label = 'This field') {
  return {
    required: `${label} is required.`,
    validate: (value) =>
      String(value || '').trim().length >= min ||
      `${label} must be at least ${min} characters.`,
  };
}

export function emailRules(label = 'Email address') {
  return {
    required: `${label} is required.`,
    pattern: {
      value: VALIDATION_PATTERNS.EMAIL,
      message: VALIDATION_MESSAGES.EMAIL,
    },
  };
}

export function phoneRules(label = 'Phone number') {
  return {
    required: `${label} is required.`,
    pattern: {
      value: VALIDATION_PATTERNS.PHONE_10_DIGITS,
      message: VALIDATION_MESSAGES.PHONE,
    },
  };
}

export function strongPasswordRules(label = 'Password') {
  return {
    required: `${label} is required.`,
    pattern: {
      value: VALIDATION_PATTERNS.STRONG_PASSWORD,
      message: VALIDATION_MESSAGES.STRONG_PASSWORD,
    },
  };
}

export function nonEmptyTrimmedRule(label = 'This field') {
  return {
    required: `${label} is required.`,
    validate: (value) =>
      String(value || '').trim().length > 0 || `${label} cannot be empty.`,
  };
}

export function isValidHttpUrl(value) {
  const trimmed = String(value || '').trim();
  if (!trimmed || /\s/.test(trimmed)) {
    return false;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const host = parsed.hostname;
    if (!host) {
      return false;
    }
    if (host === 'localhost') {
      return true;
    }
    return (
      host.includes('.') &&
      !host.startsWith('.') &&
      !host.endsWith('.') &&
      !host.includes('..')
    );
  } catch {
    return false;
  }
}

export function httpUrlRules(label = 'URL') {
  return {
    required: `${label} is required.`,
    validate: (value) => isValidHttpUrl(value) || VALIDATION_MESSAGES.URL,
  };
}
