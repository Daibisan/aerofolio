import request from "supertest";
import { afterAll, describe, expect, it } from "vitest";
import app from "../src/app.js";
import { deleteLocalFile } from "../src/utils/file.util.js";
import { getAdminToken, seed } from "./test.util.js";

const registerStudentAndSubmitAchievement = async () => {
  const nim = seed.nim();
  const registerRes = await request(app)
    .post("/api/auth/register")
    .send({
      email: seed.email(),
      password: seed.password,
      full_name: seed.fullName(),
      nim,
      major: seed.major(),
    });

  const studentToken = registerRes.body.data.token as string;

  const achRes = await request(app)
    .post("/api/students/me/achievements")
    .set("Authorization", `Bearer ${studentToken}`)
    .field("title", "Juara 1 Kompetisi Cloud Nasional")
    .field("category", "academic")
    .field("level", "Nasional")
    .field("organizer", "Kemendikbudristek")
    .field("year", "2026")
    .field("rank_obtained", "Juara 1")
    .attach("evidence", Buffer.from("dummy-cert"), {
      filename: "cert.pdf",
      contentType: "application/pdf",
    });

  return {
    nim,
    studentToken,
    achievementId: achRes.body.data.id as string,
    evidenceUrls: achRes.body.data.evidence_urls as string[],
  };
};

describe("Admin Dashboard & Verification (/api/admin)", () => {
  const createdFiles: string[] = [];

  afterAll(async () => {
    await Promise.all(createdFiles.map((file) => deleteLocalFile(file)));
  });

  it("401 & 403: rejects unauthenticated requests and student role", async () => {
    const noAuthRes = await request(app).get("/api/admin/dashboard");
    expect(noAuthRes.status).toBe(401);

    const { studentToken, evidenceUrls } =
      await registerStudentAndSubmitAchievement();
    createdFiles.push(...evidenceUrls);

    const studentRes = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${studentToken}`);
    expect(studentRes.status).toBe(403);
  });

  it("200: returns admin dashboard analytics", async () => {
    const adminToken = getAdminToken();
    const { evidenceUrls } = await registerStudentAndSubmitAchievement();
    createdFiles.push(...evidenceUrls);

    const res = await request(app)
      .get("/api/admin/dashboard")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveProperty("summary_metrics");
    expect(res.body.data).toHaveProperty("category_distribution");
    expect(Array.isArray(res.body.data.annual_trend)).toBe(true);
    expect(Array.isArray(res.body.data.top_majors)).toBe(true);
  });

  it("200 & 400: lists pending achievements, verifies, and blocks duplicate verify", async () => {
    const adminToken = getAdminToken();
    const { achievementId, evidenceUrls } =
      await registerStudentAndSubmitAchievement();
    createdFiles.push(...evidenceUrls);

    const listRes = await request(app)
      .get("/api/admin/achievements?status=pending")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.success).toBe(true);
    expect(
      listRes.body.data.some((item: { id: string }) => item.id === achievementId),
    ).toBe(true);

    const verifyRes = await request(app)
      .patch(`/api/admin/achievements/${achievementId}/verify`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.data.status).toBe("verified");
    expect(verifyRes.body.data.rejection_reason).toBeNull();

    // Status guard: already verified cannot be verified again
    const reVerifyRes = await request(app)
      .patch(`/api/admin/achievements/${achievementId}/verify`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(reVerifyRes.status).toBe(400);
  });

  it("200, 400 & 404: rejects achievement with reason and validates errors", async () => {
    const adminToken = getAdminToken();
    const { achievementId, evidenceUrls } =
      await registerStudentAndSubmitAchievement();
    createdFiles.push(...evidenceUrls);

    // Missing/short rejection_reason -> 400
    const badRejectRes = await request(app)
      .patch(`/api/admin/achievements/${achievementId}/reject`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ rejection_reason: "abc" });

    expect(badRejectRes.status).toBe(400);

    // Valid reject -> 200
    const rejectRes = await request(app)
      .patch(`/api/admin/achievements/${achievementId}/reject`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        rejection_reason: "Sertifikat tidak mencantumkan tanda tangan panitia.",
      });

    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.status).toBe("rejected");
    expect(rejectRes.body.data.rejection_reason).toBe(
      "Sertifikat tidak mencantumkan tanda tangan panitia.",
    );

    // Already rejected -> 400
    const reRejectRes = await request(app)
      .patch(`/api/admin/achievements/${achievementId}/reject`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ rejection_reason: "Alasan kedua yang valid" });

    expect(reRejectRes.status).toBe(400);

    // Non-existent UUID -> 404
    const notFoundRes = await request(app)
      .patch(
        "/api/admin/achievements/00000000-0000-4000-8000-000000000999/verify",
      )
      .set("Authorization", `Bearer ${adminToken}`);

    expect(notFoundRes.status).toBe(404);
  });

  it("200: allows admin to view private student portfolio by NIM with verified achievements", async () => {
    const adminToken = getAdminToken();
    const { nim, achievementId, evidenceUrls } =
      await registerStudentAndSubmitAchievement();
    createdFiles.push(...evidenceUrls);

    // Verifikasi prestasi agar muncul di detail portofolio
    const verifyRes = await request(app)
      .patch(`/api/admin/achievements/${achievementId}/verify`)
      .set("Authorization", `Bearer ${adminToken}`);
    expect(verifyRes.status).toBe(200);

    // Portofolio default masih private -> publik tetap 404
    const publicRes = await request(app).get(`/api/portfolios/${nim}`);
    expect(publicRes.status).toBe(404);

    // Admin tetap bisa mengakses portofolio private -> 200
    const adminRes = await request(app)
      .get(`/api/admin/portfolios/${nim}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(adminRes.status).toBe(200);
    expect(adminRes.body.success).toBe(true);
    expect(adminRes.body.data.nim).toBe(nim);
    expect(adminRes.body.data.portfolio_visibility).toBe("private");
    expect(adminRes.body.data.achievements).toHaveLength(1);
    expect(adminRes.body.data.achievements[0].title).toBe(
      "Juara 1 Kompetisi Cloud Nasional",
    );
  });

  it("401, 403 & 404: protects GET /api/admin/portfolios/:nim", async () => {
    const adminToken = getAdminToken();
    const { nim, studentToken, evidenceUrls } =
      await registerStudentAndSubmitAchievement();
    createdFiles.push(...evidenceUrls);

    const noAuthRes = await request(app).get(`/api/admin/portfolios/${nim}`);
    expect(noAuthRes.status).toBe(401);

    const studentRes = await request(app)
      .get(`/api/admin/portfolios/${nim}`)
      .set("Authorization", `Bearer ${studentToken}`);
    expect(studentRes.status).toBe(403);

    const notFoundRes = await request(app)
      .get("/api/admin/portfolios/9999999999")
      .set("Authorization", `Bearer ${adminToken}`);
    expect(notFoundRes.status).toBe(404);
  });
});