/**
 * Suspension Service
 *
 * Handles user account suspensions with environment-aware checks.
 */

import {
  SuspensionType,
  isSuspensionEnabled,
  getSuspensionConfig,
  isStaging,
} from '../config/suspension';

export interface SuspensionResult {
  suspended: boolean;
  type: SuspensionType;
  reason: string;
  skipped?: boolean;
  skipReason?: string;
}

/**
 * Attempt to suspend a user for a given reason
 *
 * This function checks if the suspension type is enabled in the current
 * environment before proceeding. On staging, most automated suspensions
 * are disabled to allow for testing.
 */
export async function suspendUser(
  userId: string,
  type: SuspensionType,
  details?: string
): Promise<SuspensionResult> {
  const config = getSuspensionConfig(type);

  // Check if this suspension type is enabled
  if (!isSuspensionEnabled(type)) {
    console.log(
      `[Suspension] Skipped ${type} for user ${userId} - disabled on staging`
    );

    return {
      suspended: false,
      type,
      reason: config.description,
      skipped: true,
      skipReason: `Suspension type "${type}" is disabled in staging environment`,
    };
  }

  // Proceed with suspension
  console.log(`[Suspension] Suspending user ${userId} for ${type}`);

  // TODO: Implement actual suspension logic
  // - Update user record in database
  // - Send notification email
  // - Log to audit trail
  // - Invalidate sessions

  return {
    suspended: true,
    type,
    reason: details || config.description,
  };
}

/**
 * Check if a user can be suspended for a given reason in the current environment
 */
export function canSuspend(type: SuspensionType): boolean {
  return isSuspensionEnabled(type);
}

/**
 * Log environment info for debugging
 */
export function logSuspensionEnvironment(): void {
  console.log('[Suspension] Environment check:');
  console.log(`  - Staging mode: ${isStaging()}`);
  console.log(`  - Automated suspensions: ${isStaging() ? 'DISABLED' : 'ENABLED'}`);

  if (isStaging()) {
    console.log('  - Note: Most suspensions are disabled on staging for testing');
  }
}
