/**
 * Payload-First Security TDD Spec for Dirty Dozen Verification
 * Run against Firebase Rules Emulator if installed, or audited against DRAFT_firestore.rules.
 */
export const dirtyDozenPayloads = [
  { name: 'Unauthenticated Property Write', collection: 'properties', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Unauthenticated Lead List Scrape', collection: 'leads', operation: 'list', expected: 'PERMISSION_DENIED' },
  { name: 'Self-Assigned Admin Escalation', collection: 'admins', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed Unverified Email Admin Attempt', collection: 'properties', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Lead Creation Without LGPD Consent', collection: 'leads', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Lead Status Shortcutting on Create', collection: 'leads', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Shadow Field Injection on Lead', collection: 'leads', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Client-Spoofed Timestamp on Lead', collection: 'leads', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Resource Exhaustion 5KB String on Lead', collection: 'leads', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'ID Poisoning on Property Document', collection: 'properties', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Array Type Poisoning on Property Features', collection: 'properties', operation: 'create', expected: 'PERMISSION_DENIED' },
  { name: 'Immutable Field Tampering on createdAt', collection: 'properties', operation: 'update', expected: 'PERMISSION_DENIED' },
];
