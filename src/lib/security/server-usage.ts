import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getFirebaseAdminApp } from "@/lib/firebase/admin";

export async function verifyOptionalStudentToken(
  authHeader: string | null
): Promise<string | null> {
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token) return null;
  const app = getFirebaseAdminApp();
  if (!app) return null;
  try {
    const decoded = await getAuth(app).verifyIdToken(token);
    return decoded.uid;
  } catch {
    return null;
  }
}

export async function logServerAiRequest(params: {
  uid?: string;
  feature: "teacher_chat" | "board_examiner" | "exam_explain" | "exam_predict" | "quiz_gen";
  model: string;
  success: boolean;
  estimatedCostInr: number;
}): Promise<void> {
  const app = getFirebaseAdminApp();
  if (!app) return;
  try {
    const db = getFirestore(app);
    await db.collection("ai_request_logs").add({
      uid: params.uid || "anonymous",
      feature: params.feature,
      model: params.model,
      success: params.success,
      // Only bill successful requests so failed AI calls never consume student credits
      estimatedCostInr: params.success ? params.estimatedCostInr : 0,
      createdAt: new Date().toISOString(),
    });
  } catch {
    // Non-blocking audit log
  }
}
