/**
 * Converts Firebase Auth / Firestore errors into friendly, non-technical student messages.
 */
export function getFriendlyAuthError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/user-disabled":
      return "This account is currently disabled. Please contact support.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "The email or password didn't match. Please check and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Please choose a stronger password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts right now. Please wait a minute and try again.";
    case "auth/popup-closed-by-user":
      return "Sign-in window was closed before completing. You can try again anytime.";
    case "auth/popup-blocked":
      return "Browser blocked the sign-in popup. Allow popups or sign in with Email & Password.";
    case "auth/network-request-failed":
      return "Network connection looks unstable. Please check your internet and retry.";
    case "auth/operation-not-allowed":
      return "This sign-in method isn't enabled in Firebase Authentication yet.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in Firebase yet. Add your Render domain in Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/configuration-not-found":
    case "auth/invalid-api-key":
      return "Firebase Authentication is not configured yet. Enable Authentication in Firebase Console and check your NEXT_PUBLIC_FIREBASE_* env vars, then rebuild.";
    case "permission-denied":
      return "Database permission denied. Publish the rules from firestore.rules in Firebase Console → Firestore Database → Rules.";
    case "unavailable":
    case "not-found":
    case "failed-precondition":
      return "Firestore database is not ready yet. Make sure Firestore Database is created in Firebase Console.";
    default:
      return "Something went wrong while connecting. Please try again in a moment.";
  }
}
