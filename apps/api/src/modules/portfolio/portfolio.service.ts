import type { PaginationMeta, PublicPortfolioQuery } from "@aerofolio/shared";
import type { Prisma } from "@prisma/client";
import { prisma } from "../../lib/prisma.js";
import AppError from "../../utils/appError.util.js";

const listPublicPortfolios = async (query: PublicPortfolioQuery) => {
  const { page, limit, search, major } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.StudentProfileWhereInput = {
    portfolio_visibility: "public",
    ...(major ? { major: { contains: major, mode: "insensitive" } } : {}),
    ...(search
      ? {
          OR: [
            { full_name: { contains: search, mode: "insensitive" } },
            { nim: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [profiles, totalItems] = await Promise.all([
    prisma.studentProfile.findMany({
      where,
      skip,
      take: limit,
      orderBy: { created_at: "desc" },
      select: {
        full_name: true,
        nim: true,
        major: true,
        avatar_url: true,
        bio: true,
        _count: {
          select: {
            achievements: {
              where: { status: "verified" },
            },
          },
        },
      },
    }),
    prisma.studentProfile.count({ where }),
  ]);

  const data = profiles.map((profile) => ({
    full_name: profile.full_name,
    nim: profile.nim,
    major: profile.major,
    avatar_url: profile.avatar_url,
    bio: profile.bio,
    verified_achievements_count: profile._count.achievements,
  }));

  const meta: PaginationMeta = {
    page,
    limit,
    total_items: totalItems,
    total_pages: Math.ceil(totalItems / limit),
  };

  return { data, meta };
};

const findPortfolioByNim = async (
  nim: string,
  options: { publicOnly?: boolean } = {},
) => {
  const { publicOnly = true } = options;

  const profile = await prisma.studentProfile.findFirst({
    where: {
      nim,
      ...(publicOnly ? { portfolio_visibility: "public" } : {}),
    },
    include: {
      user: {
        select: { email: true },
      },
      achievements: {
        where: { status: "verified" },
        orderBy: { year: "desc" },
      },
      organizations: {
        orderBy: { created_at: "desc" },
      },
      trainings: {
        orderBy: { created_at: "desc" },
      },
      community_services: {
        orderBy: { created_at: "desc" },
      },
    },
  });

  if (!profile) {
    throw new AppError("Portfolio not found", 404);
  }

  return {
    full_name: profile.full_name,
    nim: profile.nim,
    major: profile.major,
    avatar_url: profile.avatar_url,
    contact_email: profile.personal_email ?? profile.user.email,
    bio: profile.bio,
    ...(!publicOnly
      ? { portfolio_visibility: profile.portfolio_visibility }
      : {}),
    achievements: profile.achievements.map((a) => ({
      id: a.id,
      title: a.name,
      category: a.category,
      level: a.level,
      organizer: a.organizer,
      year: a.year,
      evidence_urls: a.evidence_urls,
    })),
    organizations: profile.organizations.map((o) => ({
      id: o.id,
      organization_name: o.name,
      role: o.position,
      period: o.membership_period,
      description: o.description,
      evidence_urls: o.evidence_urls,
    })),
    trainings: profile.trainings.map((t) => ({
      id: t.id,
      title: t.name,
      organizer: t.organizer,
      activity_period: t.activity_period,
      evidence_urls: t.evidence_urls,
    })),
    community_services: profile.community_services.map((cs) => ({
      id: cs.id,
      title: cs.name,
      event_date: cs.event_date,
      description: cs.description,
      evidence_urls: cs.evidence_urls,
    })),
  };
};

const getPublicPortfolioByNim = async (nim: string) =>
  findPortfolioByNim(nim, { publicOnly: true });

const getAdminPortfolioByNim = async (nim: string) =>
  findPortfolioByNim(nim, { publicOnly: false });

export const portfolioService = {
  listPublicPortfolios,
  getPublicPortfolioByNim,
  getAdminPortfolioByNim,
};