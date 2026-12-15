import type {
    UserRole,
    StudentPortfolio,
    StudentProfileState,
    Achievement,
    AchievementCategory,
    AchievementStatus,
    OrganizationItem,
    TrainingItem,
    CommunityServiceItem,
} from "../types/aerofolio";
import { ORB_GRADIENTS, pickOrbGradient } from "../components/common/AvatarOrb";

const TOKEN_KEY = "aerofolio_token";
const USER_KEY = "aerofolio_user";

export interface StoredAuthUser {
    id?: string;
    name?: string;
    email: string;
    role: Exclude<UserRole, null>;
    nim?: string;
    prodi?: string;
    token?: string;
}

export function getAuthToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
}

export function getStoredUser(): StoredAuthUser | null {
    try {
        const raw = localStorage.getItem(USER_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as StoredAuthUser;
        if (parsed?.token) return parsed;
        return parsed?.role === "student" || parsed?.role === "admin"
            ? parsed
            : null;
    } catch {
        return null;
    }
}

export function setAuthSession(token: string, user: StoredAuthUser): void {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthSession(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
}

export class ApiError extends Error {
    status: number;
    fieldErrors?: { field: string; message: string }[];

    constructor(
        message: string,
        status: number,
        fieldErrors?: { field: string; message: string }[],
    ) {
        super(message);
        this.status = status;
        this.fieldErrors = fieldErrors;
    }
}

async function apiFetch<T>(
    path: string,
    options: RequestInit = {},
): Promise<T> {
    const token = getAuthToken();
    const isFormData = options.body instanceof FormData;

    const headers = new Headers(options.headers || {});
    if (!isFormData && !headers.has("Content-Type")) {
        headers.set("Content-Type", "application/json");
    }
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }

    const res = await fetch(path, {
        ...options,
        headers,
    });

    const payload = await res.json().catch(() => ({}));

    if (!res.ok || payload?.success === false) {
        const firstFieldError = Array.isArray(payload?.errors)
            ? payload.errors[0]?.message
            : undefined;
        const message =
            firstFieldError ||
            payload?.error ||
            payload?.message ||
            `Request failed (${res.status})`;
        throw new ApiError(message, res.status, payload?.errors);
    }

    return payload as T;
}

// ============================================================================
// Enum & Domain Mappers (Backend <-> Frontend)
// ============================================================================

export function mapStatusFromApi(status: string): AchievementStatus {
    if (status === "verified") return "terverifikasi";
    if (status === "rejected") return "ditolak";
    return "menunggu";
}

export function mapCategoryFromApi(category: string): AchievementCategory {
    return category === "non_academic" ? "Non-akademik" : "Akademik";
}

export function mapCategoryToApi(
    category: AchievementCategory,
): "academic" | "non_academic" {
    return category === "Non-akademik" ? "non_academic" : "academic";
}

export function mapPublicCardFromApi(
    raw: {
        full_name: string;
        nim: string;
        major: string;
        avatar_url: string | null;
        bio: string | null;
        verified_achievements_count: number;
    },
    index?: number,
): StudentPortfolio {
    const gradient =
        index !== undefined
            ? ORB_GRADIENTS[index % ORB_GRADIENTS.length]
            : pickOrbGradient(`${raw.nim}-${raw.full_name}`);

    return {
        name: raw.full_name,
        nim: raw.nim,
        prodi: raw.major,
        bio:
            raw.bio ||
            `Mahasiswa ${raw.major} dengan ${raw.verified_achievements_count} prestasi terverifikasi.`,
        highlight: `${raw.verified_achievements_count} Prestasi Terverifikasi`,
        verifiedCount: raw.verified_achievements_count,
        isPublic: true,
        hasPhoto: Boolean(raw.avatar_url),
        photoUrl: raw.avatar_url || "",
        avatarSvg: "",
        orbGradient: gradient,
    };
}

function normalizeEvidenceUrls(raw: {
    evidence_urls?: string[] | null;
    evidence_url?: string | null;
}): string[] {
    if (Array.isArray(raw.evidence_urls)) return raw.evidence_urls;
    if (raw.evidence_url) return [raw.evidence_url];
    return [];
}

function formatIsoDateDisplay(rawDate: string): string {
    const isoMatch = rawDate.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!isoMatch) return rawDate;
    const months = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
    ];
    const year = isoMatch[1];
    const monthIdx = Number(isoMatch[2]) - 1;
    const day = String(Number(isoMatch[3]));
    return `${day} ${months[monthIdx] || isoMatch[2]} ${year}`;
}

export function mapAchievementFromApi(
    raw: {
        id: string;
        title: string;
        category: string;
        level: string;
        organizer: string;
        year: number;
        rank_obtained?: string;
        description?: string | null;
        evidence_urls?: string[] | null;
        evidence_url?: string | null;
        status: string;
        rejection_reason?: string | null;
        student?: {
            full_name: string;
            nim: string;
            major: string;
        };
    },
    fallbackOwner?: { name: string; nim: string; prodi: string },
): Achievement {
    return {
        id: raw.id,
        studentName:
            raw.student?.full_name || fallbackOwner?.name || "Mahasiswa",
        nim: raw.student?.nim || fallbackOwner?.nim || "",
        prodi: raw.student?.major || fallbackOwner?.prodi || "",
        title: raw.title,
        category: mapCategoryFromApi(raw.category),
        level: raw.level,
        organizer: raw.organizer,
        year: String(raw.year),
        rank: raw.rank_obtained || "Peserta",
        status: mapStatusFromApi(raw.status),
        rejectionReason: raw.rejection_reason || "",
        files: normalizeEvidenceUrls(raw),
    };
}

export function mapOrganizationFromApi(raw: {
    id: string;
    organization_name: string;
    role: string;
    period: string;
    description?: string | null;
    evidence_urls?: string[] | null;
    evidence_url?: string | null;
}): OrganizationItem {
    const files = normalizeEvidenceUrls(raw);
    return {
        id: raw.id,
        name: raw.organization_name,
        role: raw.role,
        period: raw.period,
        desc: raw.description || "",
        hasCert: files.length > 0,
        certFile: files[0] || "",
        files,
    };
}

export function mapTrainingFromApi(raw: {
    id: string;
    title: string;
    organizer: string;
    membership_period?: string | null;
    year?: number | null;
    start_date?: string | null;
    end_date?: string | null;
    evidence_urls?: string[] | null;
    evidence_url?: string | null;
}): TrainingItem {
    const period =
        raw.membership_period ||
        (raw.end_date && raw.start_date && raw.end_date !== raw.start_date
            ? `${raw.start_date} – ${raw.end_date}`
            : raw.start_date || (raw.year ? String(raw.year) : ""));
    const files = normalizeEvidenceUrls(raw);
    return {
        id: raw.id,
        title: raw.title,
        organizer: raw.organizer,
        membershipPeriod: period,
        startDate: raw.start_date || "",
        endDate: raw.end_date || "",
        date: period,
        certFile: files[0] || "",
        files,
    };
}

export function mapCommunityFromApi(raw: {
    id: string;
    title: string;
    event_date?: string | null;
    year?: number | null;
    start_date?: string | null;
    end_date?: string | null;
    description?: string | null;
    evidence_urls?: string[] | null;
    evidence_url?: string | null;
}): CommunityServiceItem {
    const rawDate =
        raw.event_date || raw.start_date || (raw.year ? String(raw.year) : "");
    const inputDate = /^\d{4}-\d{2}-\d{2}/.test(rawDate)
        ? rawDate.slice(0, 10)
        : "";
    return {
        id: raw.id,
        title: raw.title,
        eventDate: inputDate,
        startDate: inputDate,
        endDate: raw.end_date || "",
        date: formatIsoDateDisplay(rawDate),
        desc: raw.description || "",
        files: normalizeEvidenceUrls(raw),
    };
}

export function mapStudentProfileFromApi(raw: {
    email: string;
    personal_email: string | null;
    full_name: string;
    nim: string;
    major: string;
    avatar_url: string | null;
    bio: string | null;
    portfolio_visibility: "public" | "private";
}): StudentProfileState {
    return {
        name: raw.full_name,
        nim: raw.nim,
        prodi: raw.major,
        ttl: "",
        email: raw.personal_email || raw.email,
        campusEmail: raw.email,
        personalEmail: raw.personal_email || "",
        bio: raw.bio || "",
        isPublic: raw.portfolio_visibility === "public",
        hasPhoto: Boolean(raw.avatar_url),
        photoUrl: raw.avatar_url || "",
        avatarSvg: "",
    } as StudentProfileState;
}

// ============================================================================
// API Endpoints
// ============================================================================

export const authApi = {
    login: (body: { email: string; password: string }) =>
        apiFetch<{
            success: true;
            data: { token: string; user: StoredAuthUser };
        }>("/api/auth/login", {
            method: "POST",
            body: JSON.stringify(body),
        }),

    register: (body: {
        email: string;
        password: string;
        full_name: string;
        nim: string;
        major: string;
    }) =>
        apiFetch<{
            success: true;
            data: { token: string; user: StoredAuthUser };
        }>("/api/auth/register", {
            method: "POST",
            body: JSON.stringify(body),
        }),
};

export const portfolioApi = {
    listPublic: (params?: {
        search?: string;
        major?: string;
        page?: number;
        limit?: number;
    }) => {
        const sp = new URLSearchParams();
        if (params?.search) sp.set("search", params.search);
        if (params?.major && params.major !== "all")
            sp.set("major", params.major);
        sp.set("page", String(params?.page || 1));
        sp.set("limit", String(params?.limit || 50));
        return apiFetch<{
            success: true;
            data: Array<{
                full_name: string;
                nim: string;
                major: string;
                avatar_url: string | null;
                bio: string | null;
                verified_achievements_count: number;
            }>;
            meta: {
                page: number;
                limit: number;
                total_items: number;
                total_pages: number;
            };
        }>(`/api/portfolios?${sp.toString()}`);
    },

    getByNim: (nim: string) =>
        apiFetch<{
            success: true;
            data: {
                full_name: string;
                nim: string;
                major: string;
                avatar_url: string | null;
                contact_email: string;
                bio: string | null;
                achievements: Array<{
                    id: string;
                    title: string;
                    category: string;
                    level: string;
                    organizer: string;
                    year: number;
                    rank_obtained?: string;
                    evidence_urls?: string[] | null;
                    evidence_url?: string | null;
                }>;
                organizations: Array<{
                    id: string;
                    organization_name: string;
                    role: string;
                    period: string;
                    description: string | null;
                    evidence_urls?: string[] | null;
                    evidence_url?: string | null;
                }>;
                trainings: Array<{
                    id: string;
                    title: string;
                    organizer: string;
                    membership_period?: string | null;
                    year?: number | null;
                    evidence_urls?: string[] | null;
                    evidence_url?: string | null;
                }>;
                community_services: Array<{
                    id: string;
                    title: string;
                    event_date?: string | null;
                    year?: number | null;
                    description?: string | null;
                    evidence_urls?: string[] | null;
                    evidence_url?: string | null;
                }>;
            };
        }>(`/api/portfolios/${encodeURIComponent(nim)}`),
};

export const studentApi = {
    getProfile: () =>
        apiFetch<{
            success: true;
            data: {
                id: string;
                user_id: string;
                email: string;
                personal_email: string | null;
                full_name: string;
                nim: string;
                major: string;
                avatar_url: string | null;
                bio: string | null;
                portfolio_visibility: "public" | "private";
            };
        }>("/api/students/me"),

    updateProfile: (body: {
        full_name?: string;
        major?: string;
        personal_email?: string | null;
        bio?: string | null;
        portfolio_visibility?: "public" | "private";
    }) =>
        apiFetch<{
            success: true;
            data: {
                id: string;
                user_id: string;
                email: string;
                personal_email: string | null;
                full_name: string;
                nim: string;
                major: string;
                avatar_url: string | null;
                bio: string | null;
                portfolio_visibility: "public" | "private";
            };
        }>("/api/students/me", {
            method: "PATCH",
            body: JSON.stringify(body),
        }),

    uploadAvatar: (file: File) => {
        const fd = new FormData();
        fd.append("avatar", file);
        return apiFetch<{
            success: true;
            data: { avatar_url: string };
        }>("/api/students/me/avatar", {
            method: "PATCH",
            body: fd,
        });
    },

    deleteAvatar: () =>
        apiFetch<{ success: true }>("/api/students/me/avatar", {
            method: "DELETE",
        }),

    listAchievements: () =>
        apiFetch<{
            success: true;
            data: Array<{
                id: string;
                title: string;
                category: string;
                level: string;
                organizer: string;
                year: number;
                rank_obtained?: string;
                evidence_urls?: string[] | null;
                evidence_url?: string | null;
                status: string;
                rejection_reason: string | null;
            }>;
        }>("/api/students/me/achievements?limit=50"),

    createAchievement: (formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            "/api/students/me/achievements",
            {
                method: "POST",
                body: formData,
            },
        ),

    updateAchievement: (id: string, formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            `/api/students/me/achievements/${id}`,
            {
                method: "PATCH",
                body: formData,
            },
        ),

    deleteAchievement: (id: string) =>
        apiFetch<{ success: true }>(`/api/students/me/achievements/${id}`, {
            method: "DELETE",
        }),

    listOrganizations: () =>
        apiFetch<{
            success: true;
            data: Array<{
                id: string;
                organization_name: string;
                role: string;
                period: string;
                description: string | null;
                evidence_urls?: string[] | null;
                evidence_url?: string | null;
            }>;
        }>("/api/students/me/organizations"),

    createOrganization: (formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            "/api/students/me/organizations",
            {
                method: "POST",
                body: formData,
            },
        ),

    updateOrganization: (id: string, formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            `/api/students/me/organizations/${id}`,
            {
                method: "PATCH",
                body: formData,
            },
        ),

    deleteOrganization: (id: string) =>
        apiFetch<{ success: true }>(`/api/students/me/organizations/${id}`, {
            method: "DELETE",
        }),

    listTrainings: () =>
        apiFetch<{
            success: true;
            data: Array<{
                id: string;
                title: string;
                organizer: string;
                membership_period?: string | null;
                year?: number | null;
                evidence_urls?: string[] | null;
                evidence_url?: string | null;
            }>;
        }>("/api/students/me/trainings"),

    createTraining: (formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            "/api/students/me/trainings",
            {
                method: "POST",
                body: formData,
            },
        ),

    updateTraining: (id: string, formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            `/api/students/me/trainings/${id}`,
            {
                method: "PATCH",
                body: formData,
            },
        ),

    deleteTraining: (id: string) =>
        apiFetch<{ success: true }>(`/api/students/me/trainings/${id}`, {
            method: "DELETE",
        }),

    listCommunityServices: () =>
        apiFetch<{
            success: true;
            data: Array<{
                id: string;
                title: string;
                event_date?: string | null;
                year?: number | null;
                description: string | null;
                evidence_urls?: string[] | null;
                evidence_url?: string | null;
            }>;
        }>("/api/students/me/community-services"),

    createCommunityService: (formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            "/api/students/me/community-services",
            {
                method: "POST",
                body: formData,
            },
        ),

    updateCommunityService: (id: string, formData: FormData) =>
        apiFetch<{ success: true; data: unknown }>(
            `/api/students/me/community-services/${id}`,
            {
                method: "PATCH",
                body: formData,
            },
        ),

    deleteCommunityService: (id: string) =>
        apiFetch<{ success: true }>(
            `/api/students/me/community-services/${id}`,
            {
                method: "DELETE",
            },
        ),
};

export const adminApi = {
    getDashboard: () =>
        apiFetch<{
            success: true;
            data: {
                summary_metrics: {
                    total_students: number;
                    total_achievements: number;
                    verified_achievements: number;
                    pending_achievements: number;
                    rejected_achievements: number;
                };
                category_distribution: {
                    academic: number;
                    non_academic: number;
                };
                annual_trend: Array<{ year: number; total: number }>;
                top_majors: Array<{
                    major: string;
                    total_achievements: number;
                }>;
            };
        }>("/api/admin/dashboard"),

    listAchievementsByStatus: (status: "pending" | "verified" | "rejected") =>
        apiFetch<{
            success: true;
            data: Array<{
                id: string;
                title: string;
                category: string;
                level: string;
                organizer: string;
                year: number;
                rank_obtained?: string;
                evidence_urls?: string[] | null;
                evidence_url?: string | null;
                status: string;
                rejection_reason: string | null;
                student: {
                    id: string;
                    full_name: string;
                    nim: string;
                    major: string;
                };
            }>;
        }>(`/api/admin/achievements?status=${status}&limit=50`),

    verifyAchievement: (id: string) =>
        apiFetch<{ success: true }>(`/api/admin/achievements/${id}/verify`, {
            method: "PATCH",
        }),

    rejectAchievement: (id: string, rejection_reason: string) =>
        apiFetch<{ success: true }>(`/api/admin/achievements/${id}/reject`, {
            method: "PATCH",
            body: JSON.stringify({ rejection_reason }),
        }),
};