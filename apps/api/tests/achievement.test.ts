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

  it("201 & 200: creates, lists, updates (resets to pending), and deletes achievement with file cleanup", async () => {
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
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.status).toBe("pending");
    const id = createRes.body.data.id as string;
    const firstFile = createRes.body.data.evidence_url as string;
    createdFiles.push(firstFile);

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

    // PATCH resets status to pending and clears rejection_reason, and replaces file
    const patchRes = await request(app)
      .patch(`/api/students/me/achievements/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .field("title", "Juara 1 Hackathon Revised")
      .attach("evidence", Buffer.from("pdf-2"), {
        filename: "cert2.pdf",
        contentType: "application/pdf",
      });

    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.status).toBe("pending");
    expect(patchRes.body.data.rejection_reason).toBeNull();
    const secondFile = patchRes.body.data.evidence_url as string;
    createdFiles.push(secondFile);

    await expect(
      fs.access(path.resolve(process.cwd(), firstFile.replace(/^\/+/, ""))),
    ).rejects.toThrow();

    const deleteRes = await request(app)
      .delete(`/api/students/me/achievements/${id}`)
      .set("Authorization", `Bearer ${token}`);

    expect(deleteRes.status).toBe(200);
    await expect(
      fs.access(path.resolve(process.cwd(), secondFile.replace(/^\/+/, ""))),
    ).rejects.toThrow();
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
    createdFiles.push(createRes.body.data.evidence_url as string);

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
