/**
 * Centralized date and time formatting for i18n support.
 * 
 * All formatters are hydration-safe: they produce identical output on server
 * and client for the same inputs. No Date.now() or implicit timezone conversions.
 * 
 * Fallback chain for invalid inputs:
 * 1. Valid formatted output (preferred)
 * 2. ISO string with machine-readable format
 * 3. Placeholder text "Invalid date"
 * 
 * All timezones must be valid IANA timezone identifiers.
 * All locales must be valid BCP 47 language tags.
 */

/**
 * Supported locale configuration for reviewer settings.
 */
export type LocaleConfig = {
  locale: string; // BCP 47 language tag, e.g., "en-US", "en-NG"
  timeZone: string; // IANA timezone identifier, e.g., "America/New_York"
};

/**
 * Default locale configuration.
 */
export const DEFAULT_LOCALE_CONFIG: LocaleConfig = {
  locale: "en-NG",
  timeZone: "Africa/Lagos",
};

/**
 * Valid timezone list (subset of common timezones).
 */
const VALID_TIMEZONES = new Set([
  "UTC",
  "Africa/Lagos",
  "Africa/Cairo",
  "Europe/London",
  "Europe/Paris",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Asia/Tokyo",
  "Asia/Shanghai",
  "Asia/Hong_Kong",
  "Asia/Singapore",
  "Australia/Sydney",
]);

/**
 * Validates timezone string against known timezones.
 */
function isValidTimeZone(tz: string): tz is string {
  try {
    // Test if timezone is valid by creating a formatter
    Intl.DateTimeFormat(undefined, { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates BCP 47 locale string.
 */
function isValidLocale(locale: string): boolean {
  try {
    new Intl.DateTimeFormat(locale);
    return true;
  } catch {
    return false;
  }
}

/**
 * Safely gets locale config with fallback to defaults.
 */
function getSafeLocaleConfig(config?: Partial<LocaleConfig>): LocaleConfig {
  const locale = config?.locale && isValidLocale(config.locale)
    ? config.locale
    : DEFAULT_LOCALE_CONFIG.locale;

  const timeZone = config?.timeZone && isValidTimeZone(config.timeZone)
    ? config.timeZone
    : DEFAULT_LOCALE_CONFIG.timeZone;

  return { locale, timeZone };
}

/**
 * Safely parses a date value.
 * Returns null if invalid, Date object if valid.
 */
function safeParseDate(value: string | Date | number | undefined | null): Date | null {
  if (!value) return null;

  try {
    const date = new Date(value);
    // Check if date is valid (NaN check)
    if (isNaN(date.getTime())) return null;
    return date;
  } catch {
    return null;
  }
}

/**
 * Formats absolute date in locale-aware format.
 * Example: "Sep 14, 2026" or "14 sept. 2026"
 * 
 * @param value ISO string, Date object, or timestamp
 * @param config Optional locale and timezone configuration
 * @returns Formatted date string or fallback placeholder
 */
export function formatAbsoluteDate(
  value: string | Date | number | undefined | null,
  config?: Partial<LocaleConfig>
): string {
  const safeConfig = getSafeLocaleConfig(config);
  const date = safeParseDate(value);

  if (!date) {
    // Fallback: show ISO date if parseable as ISO, else placeholder
    if (typeof value === "string" && value.length > 0) {
      try {
        return new Date(value).toISOString().split("T")[0];
      } catch {
        return "Invalid date";
      }
    }
    return "Invalid date";
  }

  try {
    return new Intl.DateTimeFormat(safeConfig.locale, {
      dateStyle: "medium",
      timeZone: safeConfig.timeZone,
    }).format(date);
  } catch {
    return date.toISOString().split("T")[0];
  }
}

/**
 * Formats absolute date and time in locale-aware format.
 * Example: "Sep 14, 2026, 10:44 AM" or "14 sept. 2026 à 10:44"
 * 
 * Always includes timezone offset or indicator for clarity.
 * 
 * @param value ISO string, Date object, or timestamp
 * @param config Optional locale and timezone configuration
 * @returns Formatted date-time string with timezone or fallback
 */
export function formatAbsoluteDateTime(
  value: string | Date | number | undefined | null,
  config?: Partial<LocaleConfig>
): string {
  const safeConfig = getSafeLocaleConfig(config);
  const date = safeParseDate(value);

  if (!date) {
    if (typeof value === "string" && value.length > 0) {
      try {
        return new Date(value).toISOString();
      } catch {
        return "Invalid date";
      }
    }
    return "Invalid date";
  }

  try {
    const formatted = new Intl.DateTimeFormat(safeConfig.locale, {
      dateStyle: "medium",
      timeStyle: "medium",
      timeZone: safeConfig.timeZone,
    }).format(date);

    // Append timezone info for clarity (e.g., " UTC" or " +1")
    // This is safe and deterministic
    return `${formatted} ${safeConfig.timeZone === "UTC" ? "UTC" : safeConfig.timeZone}`;
  } catch {
    return date.toISOString();
  }
}

/**
 * Formats relative time (e.g., "2 hours ago", "in 3 days").
 * 
 * IMPORTANT: Hydration-safe. The "now" reference must be provided explicitly.
 * Never uses Date.now() internally to ensure consistent server/client output.
 * 
 * @param value ISO string, Date object, or timestamp
 * @param nowValue Reference "now" timestamp for relative calculation (defaults to provided value at call time for consistency)
 * @param config Optional locale configuration
 * @returns Relative time string or absolute fallback
 */
export function formatRelativeTime(
  value: string | Date | number | undefined | null,
  nowValue?: string | Date | number,
  config?: Partial<LocaleConfig>
): string {
  const safeConfig = getSafeLocaleConfig(config);
  const date = safeParseDate(value);
  const now = safeParseDate(nowValue);

  if (!date || !now) {
    return formatAbsoluteDate(value, config);
  }

  try {
    const diffMs = now.getTime() - date.getTime();
    const diffSeconds = Math.floor(diffMs / 1000);
    const diffMinutes = Math.floor(diffSeconds / 60);
    const diffHours = Math.floor(diffMinutes / 60);
    const diffDays = Math.floor(diffHours / 24);

    // Determine unit and value for RelativeTimeFormat
    let unit: Intl.RelativeTimeFormatUnit;
    let value: number;

    if (diffSeconds < 60) {
      unit = "second";
      value = -diffSeconds;
    } else if (diffMinutes < 60) {
      unit = "minute";
      value = -diffMinutes;
    } else if (diffHours < 24) {
      unit = "hour";
      value = -diffHours;
    } else if (diffDays < 7) {
      unit = "day";
      value = -diffDays;
    } else {
      // For older dates, return absolute format
      return formatAbsoluteDate(date, config);
    }

    return new Intl.RelativeTimeFormat(safeConfig.locale, {
      numeric: "auto",
    }).format(value, unit);
  } catch {
    return formatAbsoluteDate(value, config);
  }
}

/**
 * Formats a time value as ISO 8601 with machine-readable timezone.
 * Safe for use in HTML <time> dateTime attribute.
 * 
 * @param value ISO string, Date object, or timestamp
 * @returns ISO 8601 string (always UTC)
 */
export function formatMachineDateTime(
  value: string | Date | number | undefined | null
): string {
  const date = safeParseDate(value);
  if (!date) return "";
  return date.toISOString();
}

export function formatDate(value: string, locale = "en-NG", timeZone = "Africa/Lagos") {
  return formatAbsoluteDate(value, { locale, timeZone });
}

export function formatNumber(value: number, locale = "en-NG") {
  return new Intl.NumberFormat(locale).format(value);
}
