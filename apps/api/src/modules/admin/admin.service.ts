import type {
  AdminAchievementsQuery,
  PaginationMeta,
  RejectAchievementInput,
} from "@aerofolio/shared";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";

const getDashboardStats = async () => {
  const [
    totalStudents,
    statusGroups,
    categoryGroups,
    yearGroups,
    achievementsWithMajor,
  ] = await Promise.all([
    prisma.studentProfile.count(),
    prisma.studentAchievement.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    prisma.studentAchievement.groupBy({
      by: ["category"],
      _count: { _all: true },
    }),
    prisma.studentAchievement.groupBy({
      by: ["year"],
      _count: { _all: true },
      orderBy: { year: "asc" },
    }),
    prisma.studentAchievement.findMany({
      select: {
        student_profile: {
          select: { major: true },
        },
      },
    }),
  ]);

  const statusCounts = {
    verified: 0,
    pending: 0,
    rejected: 0,
  };
  for (const row of statusGroups) {
    statusCounts[row.status] = row._count._all;
  }

  const categoryDistribution = {
    academic: 0,
    non_academic: 0,
  };
  for (const row of categoryGroups) {
    categoryDistribution[row.category] = row._count._all;
  }

  const annualTrend = yearGroups.map((row) => ({
    year: row.year,
    total: row._count._all,
  }));

  const majorMap = new Map<string, number>();
  for (const item of achievementsWithMajor) {
    const major = item.student_profile.major;
    majorMap.set(major, (majorMap.get(major) ?? 0) + 1);
  }

  const topMajors = Array.from(majorMap.entries())
    .map(([major, total_achievements]) => ({ major, total_achievements }))
    .sort((a, b) => b.total_achievements - a.total_achievements)
    .slice(0, 5);

  const totalAchievements =
    statusCounts.verified + statusCounts.pending + statusCounts.rejected;

  return {
    summary_metrics: {
      total_students: totalStudents,
      total_achievements: totalAchievements,
      verified_achievements: statusCounts.verified,
      pending_achievements: statusCounts.pending,
      rejected_achievements: statusCounts.rejected,
    },
    category_distribution: categoryDistribution,
    annual_trend: annualTrend,
    top_majors: topMajors,
  };
};

const listAchievements = async (query: AdminAchievementsQuery) => {
  const { status, category, major, page, limit } = query;
  const skip = (page - 1) * limit;

  const where = {
    status,
    ...(category ? { category } : {}),
    ...(major
      ? {
          student_profile: {
            major: {
              contains: major,
              mode: "insensitive" as const,
            },
          },
        }
      : {}),
  };

  const [items, totalItems] = await Promise.all([
    prisma.studentAchievement.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      include: {
        student_profile: {
          select: {
            id: true,
            full_name: true,
            nim: true,
            major: true,
          },
        },
      },
    }),
    prisma.studentAchievement.count({ where }),
  ]);

  const data = items.map((item) => ({
    id: item.id,
    title: item.name,
    category: item.category,
    level: item.level,
    organizer: item.organizer,
    year: item.year,
    rank_obtained: item.rank_obtained,
    description: null,
    evidence_urls: item.evidence_urls,
    status: item.status,
    rejection_reason: item.rejection_reason,
    created_at: item.created_at,
    student: {
      id: item.student_profile.id,
      full_name: item.student_profile.full_name,
      nim: item.student_profile.nim,
      major: item.student_profile.major,
    },
  }));

  const meta: PaginationMeta = {
    page,
    limit,
    total_items: totalItems,
    total_pages: Math.ceil(totalItems / limit),
  };

  return { data, meta };
};

const verifyAchievement = async (id: string) => {
  const existing = await prisma.studentAchievement.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw new AppError("Achievement not found", 404);
  }

  if (existing.status !== "pending") {
    throw new AppError("Only pending achievements can be verified", 400);
  }

  const updated = await prisma.studentAchievement.update({
    where: { id },
    data: {
      status: "verified",
      rejection_reason: null,
    },
    select: {
      id: true,
      status: true,
      rejection_reason: true,
      updated_at: true,
    },
  });

  return updated;
};

const rejectAchievement = async (
  id: string,
  input: RejectAchievementInput,
) => {
  const existing = await prisma.studentAchievement.findUnique({
    where: { id },
    select: { id: true, status: true },
  });

  if (!existing) {
    throw new AppError("Achievement not found", 404);
  }

  if (existing.status === "rejected") {
    throw new AppError("Achievement is already rejected", 400);
  }

  const updated = await prisma.studentAchievement.update({
    where: { id },
    data: {
      status: "rejected",
      rejection_reason: input.rejection_reason,
    },
    select: {
      id: true,
      status: true,
      rejection_reason: true,
      updated_at: true,
    },
  });

  return updated;
};

export const adminService = {
  getDashboardStats,
  listAchievements,
  verifyAchievement,
  rejectAchievement,
};