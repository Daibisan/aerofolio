import fs from "fs/promises";
import path from "path";
import { prisma } from "../lib/prisma.js";

const UPLOAD_FOLDERS = [
    "avatars",
    "achievements",
    "organizations",
    "trainings",
    "community-services",
] as const;

const isDryRun = process.argv.includes("--dry-run");

async function main() {
    const [
        profiles,
        achievements,
        organizations,
        trainings,
        communityServices,
    ] = await Promise.all([
        prisma.studentProfile.findMany({
            where: { avatar_url: { not: null } },
            select: { avatar_url: true },
        }),
        prisma.studentAchievement.findMany({ select: { evidence_urls: true } }),
        prisma.studentOrganization.findMany({
            select: { evidence_urls: true },
        }),
        prisma.studentTraining.findMany({ select: { evidence_urls: true } }),
        prisma.studentCommunityService.findMany({
            select: { evidence_urls: true },
        }),
    ]);

    // Kumpulkan semua URL yang masih valid di database
    const activeUrls = new Set<string>();

    for (const p of profiles) {
        if (p.avatar_url) activeUrls.add(p.avatar_url);
    }
    for (const list of [
        achievements,
        organizations,
        trainings,
        communityServices,
    ]) {
        for (const item of list) {
            for (const url of item.evidence_urls) {
                activeUrls.add(url);
            }
        }
    }

    let deletedCount = 0;

    for (const folder of UPLOAD_FOLDERS) {
        const dirPath = path.resolve(process.cwd(), "uploads", folder);
        let files: string[] = [];

        try {
            files = await fs.readdir(dirPath);
        } catch {
            continue; // Lewati jika folder belum ada
        }

        for (const file of files) {
            if (file === ".gitkeep") continue;

            const publicUrl = `/uploads/${folder}/${file}`;
            if (!activeUrls.has(publicUrl)) {
                const fullDiskPath = path.join(dirPath, file);
                if (isDryRun) {
                    console.log(`[DRY-RUN] Orphan found: ${publicUrl}`);
                } else {
                    await fs.unlink(fullDiskPath);
                    console.log(`[DELETED] ${publicUrl}`);
                }
                deletedCount++;
            }
        }
    }

    console.log(
        isDryRun
            ? `\nTotal orphan files ditemukan: ${deletedCount}`
            : `\nSelesai! ${deletedCount} orphan file berhasil dihapus.`,
    );
}

main()
    .catch((err) => {
        console.error("Gagal membersihkan orphan files:", err);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
