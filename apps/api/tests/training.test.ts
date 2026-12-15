import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import app from "../src/app.js";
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

describe("Student Trainings CRUD (/api/students/me/trainings)", () => {
  const createdFiles: string[] = [];

  afterAll(async () => {
    await Promise.all(createdFiles.map((f) => deleteLocalFile(f)));
  });

  it("201 & 200: creates, lists, updates, and deletes training with multi-file evidence", async () => {
    const token = await registerStudent();

    const createRes = await request(app)
      .post("/api/students/me/trainings")
      .set("Authorization", `Bearer ${token}`)
      .field("title", "Cloud Architecting Bootcamp")
      .field("organizer", "Dicoding Indonesia")
      .field("activity_period", "10 Jan 2026 - 20 Feb 2026")
      .attach("evidence", Buffer.from("pdf-train-1"), {
        filename: "train1.pdf",
        contentType: "application/pdf",
      })
      .attach("evidence", Buffer.from("pdf-train-2"), {
        filename: "train2.pdf",
        contentType: "application/pdf",
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.activity_period).toBe("10 Jan 2026 - 20 Feb 2026");
    expect(createRes.body.data.evidence_urls).toHaveLength(2);
    const id = createRes.body.data.id as string;
    createdFiles.push(...(createRes.body.data.evidence_urls as string[]));

    const listRes = await request(app)
      .get("/api/students/me/trainings")
      .set("Authorization", `Bearer ${token}`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.data).toHaveLength(1);

    const patchRes = await request(app)
      .patch(`/api/students/me/trainings/${id}`)
      .set("Authorization", `Bearer ${token}`)
      .field("title", "Cloud Architecting Pro")
      .field("activity_period", "10 Jan 2026 - 28 Feb 2026");
    expect(patchRes.status).toBe(200);
    expect(patchRes.body.data.title).toBe("Cloud Architecting Pro");
    expect(patchRes.body.data.activity_period).toBe("10 Jan 2026 - 28 Feb 2026");
    expect(patchRes.body.data.evidence_urls).toHaveLength(2);

    const deleteRes = await request(app)
      .delete(`/api/students/me/trainings/${id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(deleteRes.status).toBe(200);
  });

  it("403 & 404: enforces ownership and handles non-existent UUID", async () => {
    const ownerToken = await registerStudent();
    const otherToken = await registerStudent();

    const createRes = await request(app)
      .post("/api/students/me/trainings")
      .set("Authorization", `Bearer ${ownerToken}`)
      .field("title", "AWS Workshop")
      .field("organizer", "AWS")
      .field("activity_period", "05 Mar 2026 - 07 Mar 2026");

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.evidence_urls).toEqual([]);
    const id = createRes.body.data.id as string;

    const forbiddenRes = await request(app)
      .delete(`/api/students/me/trainings/${id}`)
      .set("Authorization", `Bearer ${otherToken}`);
    expect(forbiddenRes.status).toBe(403);

    const notFoundRes = await request(app)
      .patch("/api/students/me/trainings/00000000-0000-4000-8000-000000000999")
      .set("Authorization", `Bearer ${ownerToken}`)
      .field("title", "X");
    expect(notFoundRes.status).toBe(404);
  });
});