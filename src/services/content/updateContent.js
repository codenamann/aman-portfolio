import "server-only";
import { adminDb } from "@/lib/firebase/admin";
import {
  validateContentSection,
  validateContentPatch,
} from "@/lib/validation/content.schema";
import { SUPPORTED_CONTENT_SECTIONS } from "@/lib/constants/limits";

function stripUndefined(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => value !== undefined)
  );
}

/**
 * Updates or creates a content section document in Firestore `content/{sectionId}`.
 * 
 * @param {string} sectionId
 * @param {Object} contentData
 * @param {string} adminEmail
 * @returns {Promise<{ success: boolean, data: Object }>}
 */
export async function updateContent(sectionId, contentData, adminEmail) {
  if (!adminDb) {
    throw new Error("Firebase Admin DB is not configured on this server.");
  }

  if (!sectionId || !SUPPORTED_CONTENT_SECTIONS.includes(sectionId)) {
    throw new Error(
      `Invalid content section '${sectionId}'. Must be one of: ${SUPPORTED_CONTENT_SECTIONS.join(
        ", "
      )}`
    );
  }

  // Validate payload
  const validated = validateContentSection(sectionId, contentData);

  const now = new Date().toISOString();
  // Remove meta flags and undefined properties (Firestore rejects undefined values)
  const { _source, _id, ...rawCleanData } = validated;
  const cleanData = stripUndefined(rawCleanData);

  const docRef = adminDb.collection("content").doc(sectionId);
  const finalPayload = {
    ...cleanData,
    updatedAt: now,
    updatedBy: adminEmail || "admin",
  };

  await docRef.set(finalPayload, { merge: true });

  return {
    success: true,
    data: finalPayload,
  };
}

/**
 * Applies a validated partial update (e.g. instant visibility toggles)
 * without overwriting unrelated fields in Firestore.
 *
 * @param {string} sectionId
 * @param {Object} patchData
 * @param {string} adminEmail
 * @returns {Promise<{ success: boolean, data: Object }>}
 */
export async function patchContent(sectionId, patchData, adminEmail) {
  if (!adminDb) {
    throw new Error("Firebase Admin DB is not configured on this server.");
  }

  if (!sectionId || !SUPPORTED_CONTENT_SECTIONS.includes(sectionId)) {
    throw new Error(
      `Invalid content section '${sectionId}'. Must be one of: ${SUPPORTED_CONTENT_SECTIONS.join(
        ", "
      )}`
    );
  }

  const validated = validateContentPatch(sectionId, patchData);
  const now = new Date().toISOString();

  const docRef = adminDb.collection("content").doc(sectionId);
  const finalPayload = {
    ...validated,
    updatedAt: now,
    updatedBy: adminEmail || "admin",
  };

  await docRef.set(finalPayload, { merge: true });

  return {
    success: true,
    data: finalPayload,
  };
}
