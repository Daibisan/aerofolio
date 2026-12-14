import fs from "fs/promises";
import path from "path";
import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import app from "../src/app.js";
import { deleteLocalFile } from "../src/utils/file.util.js";
import { getAdminToken, seed } from "./test.util.js";

const registerStudent = async () => {
  const payload = {
    email: seed.email(),
    password: seed.password,
    full_name: seed.fullName(),
    nim: seed.nim(),
    major: seed.major(),
  };

  const res = await request(app).post("/api/auth/register").send(payload);
  return {
    token: res.body.data.token as string,
  };
};

describe("PATCH /api/students/me/avatar", () => {
  const createdFiles: string[] = [];

  afterAll(async () => {
    await Promise.all(createdFiles.map((filePath) => deleteLocalFile(filePath)));
  });

  it("200: uploads avatar, replaces old avatar, and deletes previous file from disk", async () => {
    const { token } = await registerStudent();

    const firstRes = await request(app)
      .patch("/api/students/me/avatar")
      .set("Authorization", `Bearer ${token}`)
      .attach("avatar", Buffer.from("fake-png-1"), {
        filename: "avatar1.png",
        contentType: "image/png",
      });

    expect(firstRes.status).toBe(200);
    expect(firstRes.body.success).toBe(true);
    expect(firstRes.body.message).toBe("Avatar updated!");
    const firstUrl = firstRes.body.data.avatar_url as string;
    expect(firstUrl).toMatch(/^\/uploads\/avatars\/.+\.png$/);
    createdFiles.push(firstUrl);

    const firstDiskPath = path.resolve(process.cwd(), firstUrl.replace(/^\/+/, ""));
    await expect(fs.access(firstDiskPath)).resolves.toBeUndefined();

    const secondRes = await request(app)
      .patch("/api/students/me/avatar")
      .set("Authorization", `Bearer ${token}`)
      .attach("avatar", Buffer.from("fake-jpg-2"), {
        filename: "avatar2.jpg",
        contentType: "image/jpeg",
      });

    expect(secondRes.status).toBe(200);
    const secondUrl = secondRes.body.data.avatar_url as string;
    expect(secondUrl).toMatch(/^\/uploads\/avatars\/.+\.jpg$/);
    createdFiles.push(secondUrl);

    // Old avatar must be removed from disk
    await expect(fs.access(firstDiskPath)).rejects.toThrow();

    // New avatar must exist on disk
    const secondDiskPath = path.resolve(process.cwd(), secondUrl.replace(/^\/+/, ""));
    await expect(fs.access(secondDiskPath)).resolves.toBeUndefined();
  });

  it("400: rejects missing file and unsupported MIME types", async () => {
    const { token } = await registerStudent();

    const missingRes = await request(app)
      .patch("/api/students/me/avatar")
      .set("Authorization", `Bearer ${token}`);

    expect(missingRes.status).toBe(400);
    expect(missingRes.body.success).toBe(false);

    const invalidMimeRes = await request(app)
      .patch("/api/students/me/avatar")
      .set("Authorization", `Bearer ${token}`)
      .attach("avatar", Buffer.from("plain-text"), {
        filename: "notes.txt",
        contentType: "text/plain",
      });

    expect(invalidMimeRes.status).toBe(400);
    expect(invalidMimeRes.body.success).toBe(false);
  });

  it("401: rejects unauthenticated requests", async () => {
    const response = await request(app).patch("/api/students/me/avatar");
    expect(response.status).toBe(401);
  });

  it("403: rejects admin role", async () => {
    const response = await request(app)
      .patch("/api/students/me/avatar")
      .set("Authorization", `Bearer ${getAdminToken()}`);
    expect(response.status).toBe(403);
  });
});
