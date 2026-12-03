import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID &&
      process.env.FIREBASE_CLIENT_EMAIL &&
      process.env.FIREBASE_PRIVATE_KEY
  );
}

export function getFirebaseAdminApp(): App | null {
  if (!isFirebaseAdminConfigured()) return null;
  if (getApps().length > 0) return getApps()[0] ?? null;

  const rawKey = (process.env.FIREBASE_PRIVATE_KEY || "").trim();
  const privateKey = rawKey.replace(/^"|"$/g, "").replace(/\\n/g, "\n");
  return initializeApp({
    credential: cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey,
    }),
  });
}

export async function verifyAdminRequest(
  authHeader: string | null
): Promise<
  | { ok: true; uid: string; email: string }
  | { ok: false; status: number; setupRequired?: boolean; error: string }
> {
  if (!isFirebaseAdminConfigured()) {
    return {
      ok: false,
      status: 503,
      setupRequired: true,
      error:
        "Firebase Admin SDK service account credentials (FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY) are not configured in .env.local yet.",
    };
  }

  const app = getFirebaseAdminApp();
  if (!app) {
    return { ok: false, status: 503, setupRequired: true, error: "Admin SDK unavailable." };
  }

  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return { ok: false, status: 401, error: "Authentication token required." };
  }

  try {
    const decoded = await getAuth(app).verifyIdToken(token);
    if (decoded.role === "admin") {
      return { ok: true, uid: decoded.uid, email: decoded.email || "" };
    }

    // Fallback: check Firestore user document role === 'admin'
    const db = getFirestore(app);
    const snap = await db.collection("users").doc(decoded.uid).get();
    const role = snap.exists ? snap.data()?.role : undefined;
    if (role === "admin") {
      return { ok: true, uid: decoded.uid, email: decoded.email || "" };
    }

    return { ok: false, status: 403, error: "Admin authorization required." };
  } catch {
    return { ok: false, status: 401, error: "Invalid or expired session token." };
  }
}

export async function verifyStudentRequest(
  authHeader: string | null
): Promise<
  | { ok: true; uid: string; email: string }
  | { ok: false; status: number; error: string }
> {
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) {
    return { ok: false, status: 401, error: "Authentication token required." };
  }
  const app = getFirebaseAdminApp();
  if (!app) {
    return { ok: false, status: 503, error: "Admin SDK unavailable." };
  }
  try {
    const decoded = await getAuth(app).verifyIdToken(token);
    return { ok: true, uid: decoded.uid, email: decoded.email || "" };
  } catch {
    return { ok: false, status: 401, error: "Invalid or expired session token." };
  }
}
