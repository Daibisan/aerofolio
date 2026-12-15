import type { UpdateStudentProfileInput } from "@aerofolio/shared";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";
import { deleteLocalFile } from "../../utils/file.util.js";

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

const formatProfileDetail = (profile: {
    id: string;
    user_id: string;
    personal_email: string | null;
    full_name: string;
    nim: string;
    major: string;
    avatar_url: string | null;
    bio: string | null;
    portfolio_visibility: "private" | "public";
    created_at: Date;
    updated_at: Date;
    user: { email: string };
}) => ({
    id: profile.id,
    user_id: profile.user_id,
    email: profile.user.email,
    personal_email: profile.personal_email,
    full_name: profile.full_name,
    nim: profile.nim,
    major: profile.major,
    avatar_url: profile.avatar_url,
    bio: profile.bio,
    portfolio_visibility: profile.portfolio_visibility,
    created_at: profile.created_at,
    updated_at: profile.updated_at,
});

const getProfile = async (studentProfileId: string) => {
    const profile = await prisma.studentProfile.findUnique({
        where: { id: studentProfileId },
        include: {
            user: { select: { email: true } },
        },
    });

    if (!profile) {
        throw new AppError("Student profile not found", 404);
    }

    return formatProfileDetail(profile);
};

const updateProfile = async (
    studentProfileId: string,
    input: UpdateStudentProfileInput,
) => {
    const existing = await prisma.studentProfile.findUnique({
        where: { id: studentProfileId },
        select: {
            bio: true,
            portfolio_visibility: true,
        },
    });

    if (!existing) {
        throw new AppError("Student profile not found", 404);
    }

    const nextBio = input.bio !== undefined ? input.bio : existing.bio;
    const hasBio = Boolean(nextBio && nextBio.trim().length > 0);

    if (input.portfolio_visibility === "public" && !hasBio) {
        throw new AppError("Validation Error", 400, [
            {
                field: "portfolio_visibility",
                message: "Complete your bio before setting portfolio to public",
            },
        ]);
    }

    let nextVisibility = input.portfolio_visibility;
    if (
        nextVisibility === undefined &&
        existing.portfolio_visibility === "public" &&
        !hasBio
    ) {
        nextVisibility = "private";
    }

    const updated = await prisma.studentProfile.update({
        where: { id: studentProfileId },
        data: {
            ...(input.full_name !== undefined
                ? { full_name: input.full_name }
                : {}),
            ...(input.major !== undefined ? { major: input.major } : {}),
            ...(input.personal_email !== undefined
                ? { personal_email: input.personal_email }
                : {}),
            ...(input.bio !== undefined ? { bio: input.bio } : {}),
            ...(nextVisibility !== undefined
                ? { portfolio_visibility: nextVisibility }
                : {}),
        },
        include: {
            user: { select: { email: true } },
        },
    });

    return formatProfileDetail(updated);
};

const updateAvatar = async (studentProfileId: string, filename: string) => {
    const newAvatarUrl = `/uploads/avatars/${filename}`;

    const existing = await prisma.studentProfile.findUnique({
        where: { id: studentProfileId },
        select: { avatar_url: true },
    });

    if (!existing) {
        await deleteLocalFile(newAvatarUrl);
        throw new AppError("Student profile not found", 404);
    }

    await prisma.studentProfile.update({
        where: { id: studentProfileId },
        data: { avatar_url: newAvatarUrl },
    });

    if (existing.avatar_url) {
        await deleteLocalFile(existing.avatar_url);
    }

    return { avatar_url: newAvatarUrl };
};

const deleteAvatar = async (studentProfileId: string) => {
    const existing = await prisma.studentProfile.findUnique({
        where: { id: studentProfileId },
        select: {
            avatar_url: true,
        },
    });

    if (!existing) {
        throw new AppError("Student profile not found", 404);
    }

    await prisma.studentProfile.update({
        where: { id: studentProfileId },
        data: {
            avatar_url: null,
        },
    });

    if (existing.avatar_url) {
        await deleteLocalFile(existing.avatar_url);
    }

    return {
        avatar_url: null,
    };
};

export const studentService = {
    getDashboard,
    getProfile,
    updateProfile,
    updateAvatar,
    deleteAvatar,
};
