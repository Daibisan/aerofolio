import fs from "fs/promises";
import path from "path";

/**
 * Deletes a locally stored upload file by its relative public path (e.g. `/uploads/achievements/<uuid>.pdf`).
 * Silently ignores missing files (`ENOENT`).
 */
export const deleteLocalFile = async (relativePath?: string | null): Promise<void> => {
  if (!relativePath) return;

  const normalized = relativePath.replace(/^\/+/, "");
  const absolutePath = path.resolve(process.cwd(), normalized);
  const uploadsRoot = path.resolve(process.cwd(), "uploads");

  // Guard against path traversal outside uploads/
  if (!absolutePath.startsWith(uploadsRoot + path.sep)) {
    return;
  }

  try {
    await fs.unlink(absolutePath);
  } catch (error) {
    const err = error as NodeJS.ErrnoException;
    if (err.code !== "ENOENT") {
      throw error;
    }
  }
};
