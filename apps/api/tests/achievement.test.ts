import fs from "fs/promises";
import path from "path";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { deleteLocalFile } from "../src/utils/file.util.js";
import { seed } from "./test.util.js";

const registerStudent = async () => {
  const payload = {
    email: seed.email(),
    password: seed.password,
    full_name: seed.fullName(),
    nim: seed.nim(),
    major: seed.major(),
  };
  const res = await request(app).post("/api/auth/register").send(payload);
  return res.body.data.token as string;
};

describe("Student Achievements CRUD (/api/students/me/achievements)", () => {
  const createdFiles: string[] = [];

  afterAll(async () => {
    await Promise.all(createdFiles.map((f) => deleteLocalFile(f)));
  });

  it("201 & 200: creates with multi-file, updates partial files (resets to pending), and deletes with full cleanup", async () => {
    const token = await registerStudent();

    const createRes = await request(app)
      .post("/api/students/me/achievements")
      .set("Authorization", `Bearer ${token}`)
      .field("title", "Juara 1 Hackathon")
      .field("category", "academic")
      .field("level", "Nasional")
      .field("organizer", "Kemendikbud")
      .field("year", "2026")
      .attach("evidence", Buffer.from("pdf-1"), {
        filename: "cert1.pdf",
        contentType: "application/pdf",
      })
      .attach("evidence", Buffer.from("png-2"), {
        filename: "doc2.png",
        contentType: "image/png",
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.status).toBe("pending");
    const id = createRes.body.data.id as string;
    const initialFiles = createRes.body.data.evidence_urls as string[];
    expect(initialFiles).toHaveLength(2);
    createdFiles.push(...initialFiles);

    const [firstFile, secondFile] = initialFiles;

    // Simulate admin rejecting it
    await prisma.studentAchievement.update({
      where: { id },
      data: { status: "rejected", rejection_reason: "Blur" },
    });

    const listRes = await request(app)
      .get("/api/students/me/achievements")
      .set("Authorization", `Bearer ${token}`)
      .query({ status: "rejected" });

    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);

    // PATCH removes firstFile, keeps secondFile, adds thirdFile, and resets status to pending
    const patchRes = await request(app)
      .patch(`/api/students/me/achievements/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .field("title", "Juara 1 Hackathon Revised")
      .field("remove_evidence_urls", JSON.stringify([firstFile]))
      .attach("evidence", Buffer.from("pdf-3"), {
        filename: "cert3.pdf",
        contentType: "application/pdf",
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe("pending");
    expect(patchRes.body.data.rejection_reason).toBeNull();
    const updatedFiles = patchRes.body.data.evidence_urls as string[];
    expect(updatedFiles).toHaveLength(2);
    expect(updatedFiles).toContain(secondFile);
    expect(updatedFiles).not.toContain(firstFile);

    const thirdFile = updatedFiles.find((u) => u !== secondFile)!;
    createdFiles.push(thirdFile);

    // Removed file must be deleted from disk; kept & new files must remain
    await expect(
      fs.access(path.resolve(process.cwd(), firstFile.replace(/^\/+/, ""))),
    ).rejects.toThrow();
    await expect(
      fs.access(path.resolve(process.cwd(), secondFile.replace(/^\/+/, ""))),
    ).resolves.toBeUndefined();
    await expect(
      fs.access(path.resolve(process.cwd(), thirdFile.replace(/^\/+/, ""))),
    ).resolves.toBeUndefined();

    // DELETE removes record and all remaining files
    const deleteRes = await request(app)
      .delete(`/api/students/me/achievements/${id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteRes.status).toBe(200);
    await expect(
      fs.access(path.resolve(process.cwd(), secondFile.replace(/^\/+/, ""))),
    ).rejects.toThrow();
    await expect(
      fs.access(path.resolve(process.cwd(), thirdFile.replace(/^\/+/, ""))),
    ).rejects.toThrow();
  });

  it("400: rejects creation without evidence files", async () => {
    const token = await registerStudent();

    const res = await request(app)
      .post("/api/students/me/achievements")
      .set("Authorization", `Bearer ${token}`)
      .field("title", "Tanpa Bukti")
      .field("category", "academic")
      .field("level", "Nasional")
      .field("organizer", "Org")
      .field("year", "2026");

    expect(res.status).toBe(400);
  });

  it("403 & 404: enforces ownership and handles non-existent UUID", async () => {
    const ownerToken = await registerStudent();
    const otherToken = await registerStudent();

    const createRes = await request(app)
      .post("/api/students/me/achievements")
      .set("Authorization", `Bearer ${ownerToken}`)
      .field("title", "Owner Ach")
      .field("category", "academic")
      .field("level", "Nasional")
      .field("organizer", "Org")
      .field("year", "2026")
      .attach("evidence", Buffer.from("pdf"), {
        filename: "cert.pdf",
        contentType: "application/pdf",
      });

    const id = createRes.body.data.id as string;
    createdFiles.push(...(createRes.body.data.evidence_urls as string[]));

    const forbiddenRes = await request(app)
      .patch(`/api/students/me/achievements/${id}`)
      .set("Authorization", `Bearer ${otherToken}`)
      .field("title", "Hacked");

    expect(forbiddenRes.status).toBe(403);

    const notFoundRes = await request(app)
      .delete("/api/students/me/achievements/00000000-0000-4000-8000-000000000999")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(notFoundRes.status).toBe(404);
  });
});