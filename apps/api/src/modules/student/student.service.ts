import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";

const getDashboard = async (studentProfileId: string) => {
  const profile = await prisma.studentProfile.findUnique({
    where: { id: studentProfileId },
    select: {
      full_name: true,
      nim: true,
      major: true,
      avatar_url: true,
      portfolio_visibility: true,
    },
  });

  if (!profile) {
    throw new AppError("Student profile not found", 404);
  }

  const [
    achievementCounts,
    organizationsCount,
    trainingsCount,
    communityServicesCount,
    recentSubmissions,
  ] = await Promise.all([
    prisma.studentAchievement.groupBy({
      by: ["status"],
      where: { student_profile_id: studentProfileId },
      _count: { _all: true },
    }),
    prisma.studentOrganization.count({
      where: { student_profile_id: studentProfileId },
    }),
    prisma.studentTraining.count({
      where: { student_profile_id: studentProfileId },
    }),
    prisma.studentCommunityService.count({
      where: { student_profile_id: studentProfileId },
    }),
    prisma.studentAchievement.findMany({
      where: { student_profile_id: studentProfileId },
      orderBy: { created_at: "desc" },
      take: 5,
      select: {
        id: true,
        name: true,
        category: true,
        year: true,
        status: true,
        rejection_reason: true,
        created_at: true,
      },
    }),
  ]);

  const statusTotals = {
    verified: 0,
    pending: 0,
    rejected: 0,
  };

  for (const row of achievementCounts) {
    statusTotals[row.status] = row._count._all;
  }

  const totalAchievements =
    statusTotals.verified + statusTotals.pending + statusTotals.rejected;

  return {
    profile,
    stats: {
      achievements: {
        total: totalAchievements,
        verified: statusTotals.verified,
        pending: statusTotals.pending,
        rejected: statusTotals.rejected,
      },
      organizations_count: organizationsCount,
      trainings_count: trainingsCount,
      community_services_count: communityServicesCount,
    },
    recent_submissions: recentSubmissions.map((item) => ({
      id: item.id,
      title: item.name,
      category: item.category,
      year: item.year,
      status: item.status,
      rejection_reason: item.rejection_reason,
      created_at: item.created_at,
    })),
  };
};

export const studentService = {
  getDashboard,
};
