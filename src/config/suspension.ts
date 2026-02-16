/**
 * Suspension Configuration
 *
 * This module defines all possible suspension types and controls
 * which ones are enabled based on the environment.
 */

export enum SuspensionType {
  /** User received too many reports from other users */
  EXCESSIVE_REPORTS = 'excessive_reports',

  /** Detected spam behavior (mass messaging, copy-paste messages) */
  SPAM_DETECTION = 'spam_detection',

  /** Fraudulent activity detected (fake profiles, scam attempts) */
  FRAUD_DETECTION = 'fraud_detection',

  /** User violated Terms of Service */
  TOS_VIOLATION = 'tos_violation',

  /** Payment fraud or chargeback */
  PAYMENT_FRAUD = 'payment_fraud',

  /** Inappropriate content in profile (photos, bio) */
  INAPPROPRIATE_CONTENT = 'inappropriate_content',

  /** Underage user detected */
  UNDERAGE_USER = 'underage_user',

  /** Bot/automation detection */
  BOT_DETECTION = 'bot_detection',

  /** Manual suspension by admin */
  ADMIN_MANUAL = 'admin_manual',

  /** Account inactivity for extended period */
  INACTIVITY = 'inactivity',
}

/**
 * Configuration for each suspension type
 */
interface SuspensionConfig {
  /** Human-readable description */
  description: string;

  /** Whether this suspension type is enabled */
  enabled: boolean;

  /** Whether this is an automated suspension (vs manual) */
  isAutomated: boolean;
}

/**
 * Default suspension configurations
 */
const DEFAULT_SUSPENSION_CONFIG: Record<SuspensionType, Omit<SuspensionConfig, 'enabled'>> = {
  [SuspensionType.EXCESSIVE_REPORTS]: {
    description: 'Suspended due to excessive reports from other users',
    isAutomated: true,
  },
  [SuspensionType.SPAM_DETECTION]: {
    description: 'Suspended for spam behavior',
    isAutomated: true,
  },
  [SuspensionType.FRAUD_DETECTION]: {
    description: 'Suspended for fraudulent activity',
    isAutomated: true,
  },
  [SuspensionType.TOS_VIOLATION]: {
    description: 'Suspended for Terms of Service violation',
    isAutomated: false,
  },
  [SuspensionType.PAYMENT_FRAUD]: {
    description: 'Suspended for payment fraud or chargeback',
    isAutomated: true,
  },
  [SuspensionType.INAPPROPRIATE_CONTENT]: {
    description: 'Suspended for inappropriate profile content',
    isAutomated: true,
  },
  [SuspensionType.UNDERAGE_USER]: {
    description: 'Suspended for being underage',
    isAutomated: true,
  },
  [SuspensionType.BOT_DETECTION]: {
    description: 'Suspended for bot/automation detection',
    isAutomated: true,
  },
  [SuspensionType.ADMIN_MANUAL]: {
    description: 'Manually suspended by administrator',
    isAutomated: false,
  },
  [SuspensionType.INACTIVITY]: {
    description: 'Suspended due to extended inactivity',
    isAutomated: true,
  },
};

/**
 * Suspension types that should be DISABLED on staging
 *
 * On staging, we disable all automated suspensions to allow for testing
 * without accounts being suspended unexpectedly. Manual admin suspensions
 * remain enabled for testing the suspension flow itself.
 *
 * Disabled on staging:
 * - EXCESSIVE_REPORTS: Would interfere with report feature testing
 * - SPAM_DETECTION: Would block message testing with repeated content
 * - FRAUD_DETECTION: Would block profile testing with test data
 * - PAYMENT_FRAUD: Would block payment flow testing
 * - INAPPROPRIATE_CONTENT: Would block content moderation testing
 * - BOT_DETECTION: Would block automation/load testing
 * - INACTIVITY: Not relevant for staging
 *
 * Still enabled on staging:
 * - TOS_VIOLATION: Manual action, useful for testing
 * - UNDERAGE_USER: Safety-critical, should remain active
 * - ADMIN_MANUAL: Needed to test suspension flows
 */
const STAGING_DISABLED_SUSPENSIONS: SuspensionType[] = [
  SuspensionType.EXCESSIVE_REPORTS,
  SuspensionType.SPAM_DETECTION,
  SuspensionType.FRAUD_DETECTION,
  SuspensionType.PAYMENT_FRAUD,
  SuspensionType.INAPPROPRIATE_CONTENT,
  SuspensionType.BOT_DETECTION,
  SuspensionType.INACTIVITY,
];

/**
 * Get the current environment
 */
function getEnvironment(): 'production' | 'staging' | 'development' {
  const env = process.env.NODE_ENV || process.env.APP_ENV || 'development';

  if (env === 'production' || env === 'prod') {
    return 'production';
  }
  if (env === 'staging' || env === 'stage') {
    return 'staging';
  }
  return 'development';
}

/**
 * Check if we're running in staging environment
 */
export function isStaging(): boolean {
  return getEnvironment() === 'staging';
}

/**
 * Check if a specific suspension type is enabled in the current environment
 */
export function isSuspensionEnabled(type: SuspensionType): boolean {
  if (isStaging() && STAGING_DISABLED_SUSPENSIONS.includes(type)) {
    return false;
  }
  return true;
}

/**
 * Get the full configuration for a suspension type
 */
export function getSuspensionConfig(type: SuspensionType): SuspensionConfig {
  return {
    ...DEFAULT_SUSPENSION_CONFIG[type],
    enabled: isSuspensionEnabled(type),
  };
}

/**
 * Get all suspension types with their configurations
 */
export function getAllSuspensionConfigs(): Record<SuspensionType, SuspensionConfig> {
  const configs: Record<string, SuspensionConfig> = {};

  for (const type of Object.values(SuspensionType)) {
    configs[type] = getSuspensionConfig(type);
  }

  return configs as Record<SuspensionType, SuspensionConfig>;
}

/**
 * List all suspension types
 */
export function listSuspensionTypes(): SuspensionType[] {
  return Object.values(SuspensionType);
}

/**
 * List suspension types that are disabled on staging
 */
export function getStagingDisabledSuspensions(): SuspensionType[] {
  return [...STAGING_DISABLED_SUSPENSIONS];
}
