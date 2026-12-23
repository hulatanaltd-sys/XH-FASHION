import { auth } from '../firebase';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function buildFirestoreErrorInfo(
  error: unknown,
  operationType: OperationType,
  path: string | null
): FirestoreErrorInfo {
  return {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo = buildFirestoreErrorInfo(error, operationType, path);
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function getFriendlyFirebaseError(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error);
  const lower = msg.toLowerCase();

  if (lower.includes('permission-denied') || lower.includes('missing or insufficient permissions')) {
    return 'Permission denied by Firestore rules. Please publish the security rules and ensure your admin account is authorized.';
  }
  if (lower.includes('invalid-credential') || lower.includes('wrong-password') || lower.includes('user-not-found')) {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (lower.includes('too-many-requests')) {
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (
    lower.includes('network-request-failed') ||
    lower.includes('client is offline') ||
    lower.includes('unavailable') ||
    lower.includes('not-found')
  ) {
    return 'Could not reach Cloud Firestore for project "xh-fashion-ca73b". Make sure Firestore Database has been created in Firebase Console and check your internet connection.';
  }
  if (lower.includes('storage/unauthorized')) {
    return 'Storage upload denied. Please publish Storage rules and confirm admin access.';
  }
  if (lower.includes('storage/quota-exceeded')) {
    return 'Firebase Storage quota exceeded.';
  }
  return 'Something went wrong. Please try again.';
}
