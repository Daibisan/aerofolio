import bcrypt from "bcrypt";
import request from "supertest";
import { describe, expect, it } from "vitest";
import app from "../src/app.js";
import { prisma } from "../src/lib/prisma.js";
import { seed } from "./test.util.js";

const createStudentWithPortfolio = async (options: {
  visibility: "public" | "private";
  fullName: string;
  nim: string;
  major: string;
  personalEmail?: string | null;
}) => {
  const email = seed.email();
  const passwordHash = await bcrypt.hash(seed.password, 1);

  return prisma.user.create({
    data: {
      email,
      password_hash: passwordHash,
      role: "student",
      student_profile: {
        create: {
          full_name: options.fullName,
          nim: options.nim,
          major: options.major,
          personal_email: options.personalEmail ?? null,
          bio: "Bio mahasiswa",
          avatar_url: "/uploads/avatars/sample.png",
          portfolio_visibility: options.visibility,
        },
      },
    },
    include: {
      student_profile: true,
    },
  });
};

describe("Public Portfolio Endpoints (/api/portfolios)", () => {
  describe("GET /api/portfolios", () => {
    it("200: returns only public portfolios with verified achievement counts and pagination meta", async () => {
      const publicUser = await createStudentWithPortfolio({
        visibility: "public",
        fullName: "Budi Santoso",
        nim: "1123091000001",
        major: "Teknik Informatika",
      });
      await createStudentWithPortfolio({
        visibility: "private",
        fullName: "Siti Rahma",
        nim: "1123091000002",
        major: "Sistem Informasi",
      });

      const profileId = publicUser.student_profile!.id;
      await prisma.studentAchievement.createMany({
        data: [
          {
            student_profile_id: profileId,
            name: "Juara 1 Hackathon",
            category: "academic",
            organizer: "Kemendikbud",
            year: 2026,
            rank_obtained: "Juara 1",
            evidence_urls: ["/uploads/achievements/a1.pdf"],
            status: "verified",
          },
          {
            student_profile_id: profileId,
            name: "Lomba Pending",
            category: "non_academic",
            organizer: "BEM",
            year: 2026,
            rank_obtained: "Finalis",
            evidence_urls: ["/uploads/achievements/a2.pdf"],
            status: "pending",
          },
        ],
      });

      const response = await request(app).get("/api/portfolios");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0]).toEqual({
        full_name: "Budi Santoso",
        nim: "1123091000001",
        major: "Teknik Informatika",
        avatar_url: "/uploads/avatars/sample.png",
        bio: "Bio mahasiswa",
        verified_achievements_count: 1,
      });
      expect(response.body.meta).toEqual({
        page: 1,
        limit: 10,
        total_items: 1,
        total_pages: 1,
      });
    });

    it("200: filters by search and major", async () => {
      await createStudentWithPortfolio({
        visibility: "public",
        fullName: "Budi Santoso",
        nim: "1123091000001",
        major: "Teknik Informatika",
      });
      await createStudentWithPortfolio({
        visibility: "public",
        fullName: "Andi Wijaya",
        nim: "1123091000003",
        major: "Sistem Informasi",
      });

      const response = await request(app)
        .get("/api/portfolios")
        .query({ search: "Budi", major: "Teknik Informatika" });

      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(1);
      expect(response.body.data[0].nim).toBe("1123091000001");
    });

    it("400: returns validation error when limit is out of bounds", async () => {
      const response = await request(app)
        .get("/api/portfolios")
        .query({ limit: 0 });

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation Error");
      expect(response.body.errors).toEqual(
        expect.arrayContaining([expect.objectContaining({ field: "limit" })]),
      );
    });
  });

  describe("GET /api/portfolios/:nim", () => {
    it("200: returns detail with campus email fallback and only verified achievements", async () => {
      const student = await createStudentWithPortfolio({
        visibility: "public",
        fullName: "Budi Santoso",
        nim: "1123091000001",
        major: "Teknik Informatika",
        personalEmail: null,
      });

      const profileId = student.student_profile!.id;
      await prisma.studentAchievement.createMany({
        data: [
          {
            student_profile_id: profileId,
            name: "Verified Achievement",
            category: "academic",
            level: "Nasional",
            organizer: "Kemendikbud",
            year: 2026,
            rank_obtained: "Juara 1",
            evidence_urls: ["/uploads/achievements/v.pdf"],
            status: "verified",
          },
          {
            student_profile_id: profileId,
            name: "Rejected Achievement",
            category: "academic",
            organizer: "BEM",
            year: 2026,
            rank_obtained: "Peserta",
            evidence_urls: ["/uploads/achievements/r.pdf"],
            status: "rejected",
            rejection_reason: "Blur",
          },
        ],
      });

      const response = await request(app).get("/api/portfolios/1123091000001");

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.contact_email).toBe(student.email);
      expect(response.body.data.achievements).toHaveLength(1);
      expect(response.body.data.achievements[0].title).toBe("Verified Achievement");
      expect(response.body.data.achievements[0].evidence_urls).toEqual([
        "/uploads/achievements/v.pdf",
      ]);
    });

    it("200: prefers personal_email over campus email when set", async () => {
      await createStudentWithPortfolio({
        visibility: "public",
        fullName: "Budi Santoso",
        nim: "1123091000004",
        major: "Teknik Informatika",
        personalEmail: "budi.personal@gmail.com",
      });

      const response = await request(app).get("/api/portfolios/1123091000004");

      expect(response.status).toBe(200);
      expect(response.body.data.contact_email).toBe("budi.personal@gmail.com");
    });

    it("404: hides private portfolios and unknown NIMs", async () => {
      await createStudentWithPortfolio({
        visibility: "private",
        fullName: "Private Student",
        nim: "1123091000099",
        major: "Teknik Informatika",
      });

      const privateRes = await request(app).get("/api/portfolios/1123091000099");
      expect(privateRes.status).toBe(404);
      expect(privateRes.body).toEqual({
        success: false,
        error: "Portfolio not found",
      });

      const missingRes = await request(app).get("/api/portfolios/9999999999");
      expect(missingRes.status).toBe(404);
      expect(missingRes.body).toEqual({
        success: false,
        error: "Portfolio not found",
      });
    });
  });
});