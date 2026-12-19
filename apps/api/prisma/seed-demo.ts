import fs from "fs";
import path from "path";
import {
  AchievementCategory,
  PrismaClient,
  VerificationStatus,
} from "@prisma/client";
import dotenv from "dotenv";

dotenv.config();

const prisma = new PrismaClient();

const DUMMY_FILES = ["dummy-pdf.pdf", "dummy-jpg.jpg", "dummy-png.png"] as const;
const TARGET_FOLDERS = [
  "achievements",
  "organizations",
  "trainings",
  "community-services",
] as const;

const ensureDummyUploadsExist = () => {
  const assetsDir = path.resolve(process.cwd(), "prisma/assets");
  const uploadsRoot = path.resolve(process.cwd(), "uploads");

  for (const filename of DUMMY_FILES) {
    const src = path.join(assetsDir, filename);
    if (!fs.existsSync(src)) {
      throw new Error(
        `File dummy tidak ditemukan: ${src}. Pastikan dummy-pdf.pdf, dummy-jpg.jpg, dan dummy-png.png ada di apps/api/prisma/assets/`,
      );
    }

    for (const folder of TARGET_FOLDERS) {
      const destDir = path.join(uploadsRoot, folder);
      fs.mkdirSync(destDir, { recursive: true });

      const dest = path.join(destDir, filename);
      if (!fs.existsSync(dest)) {
        fs.copyFileSync(src, dest);
      }
    }
  }
};

const pickEvidence = (folder: (typeof TARGET_FOLDERS)[number], index: number) => {
  const first = DUMMY_FILES[index % DUMMY_FILES.length];
  const second = DUMMY_FILES[(index + 1) % DUMMY_FILES.length];
  return index % 3 === 0
    ? [`/uploads/${folder}/${first}`, `/uploads/${folder}/${second}`]
    : [`/uploads/${folder}/${first}`];
};

async function main() {
  const targetEmail = process.env.DEMO_STUDENT_EMAIL?.trim();
  if (!targetEmail) {
    throw new Error(
      "Environment variable DEMO_STUDENT_EMAIL belum diisi di apps/api/.env!",
    );
  }

  ensureDummyUploadsExist();

  const user = await prisma.user.findUnique({
    where: { email: targetEmail },
    include: { student_profile: true },
  });

  if (!user || !user.student_profile) {
    throw new Error(
      `Akun mahasiswa dengan email "${targetEmail}" tidak ditemukan di database. Pastikan sudah register terlebih dahulu.`,
    );
  }

  const profileId = user.student_profile.id;

  // 1. 20 Data Prestasi (status dicampur: verified, pending, rejected)
  const statuses: VerificationStatus[] = ["verified", "pending", "rejected"];
  const categories: AchievementCategory[] = ["academic", "non_academic"];
  const levels = ["Kampus", "Regional", "Nasional", "Internasional"];
  const ranks = ["Juara 1", "Juara 2", "Juara 3", "Harapan 1", "Finalis"];

  const achievementsData = Array.from({ length: 20 }, (_, i) => {
    const status = statuses[i % statuses.length];
    return {
      student_profile_id: profileId,
      name: `Kompetisi Teknologi & Inovasi #${i + 1}`,
      category: categories[i % categories.length],
      level: levels[i % levels.length],
      organizer: i % 2 === 0 ? "Kemendikbudristek" : "FST UIN Jakarta",
      year: 2022 + (i % 5),
      rank_obtained: ranks[i % ranks.length],
      evidence_urls: pickEvidence("achievements", i),
      status,
      rejection_reason:
        status === "rejected"
          ? `Bukti sertifikat #${i + 1} kurang jelas atau stempel penyelenggara tidak terlihat.`
          : null,
    };
  });

  // 2. 20 Data Organisasi
  const roles = ["Staff", "Koordinator Divisi", "Sekretaris", "Bendahara", "PIC Project"];
  const orgNames = [
    "HIMTI UIN Jakarta",
    "GDGoC UIN Jakarta",
    "HSC Study Club",
    "DEMA FST",
    "UKM Riset & Penalaran",
  ];

  const organizationsData = Array.from({ length: 20 }, (_, i) => ({
    student_profile_id: profileId,
    name: `${orgNames[i % orgNames.length]} (Periode ${i + 1})`,
    position: roles[i % roles.length],
    membership_period: `Jan ${2023 + (i % 4)} - Des ${2023 + (i % 4)}`,
    description: `Berperan aktif dalam pengelolaan program kerja, dokumentasi teknis, dan koordinasi tim pada kegiatan #${i + 1}.`,
    evidence_urls: pickEvidence("organizations", i),
  }));

  // 3. 20 Data Pelatihan
  const trainingOrganizers = [
    "Dicoding Indonesia",
    "Cisco Networking Academy",
    "Red Hat Academy",
    "AWS Back-End Academy",
    "NVIDIA DLI",
  ];

  const trainingsData = Array.from({ length: 20 }, (_, i) => ({
    student_profile_id: profileId,
    name: `Pelatihan & Sertifikasi Backend/Cloud #${i + 1}`,
    organizer: trainingOrganizers[i % trainingOrganizers.length],
    activity_period: `10 Jan ${2023 + (i % 4)} - 25 Feb ${2023 + (i % 4)}`,
    evidence_urls: pickEvidence("trainings", i),
  }));

  // 4. 20 Data Pengabdian Masyarakat
  const communityServicesData = Array.from({ length: 20 }, (_, i) => ({
    student_profile_id: profileId,
    name: `Program Literasi Digital & Pengabdian #${i + 1}`,
    event_date: `12 Apr ${2023 + (i % 4)} - 14 Apr ${2023 + (i % 4)}`,
    description: `Pendampingan masyarakat dan pelatihan keterampilan digital dasar pada kegiatan pengabdian #${i + 1}.`,
    evidence_urls: pickEvidence("community-services", i),
  }));

  await prisma.$transaction([
    prisma.studentAchievement.createMany({ data: achievementsData }),
    prisma.studentOrganization.createMany({ data: organizationsData }),
    prisma.studentTraining.createMany({ data: trainingsData }),
    prisma.studentCommunityService.createMany({ data: communityServicesData }),
  ]);

  console.log(
    `Berhasil seed 80 data demo (20 prestasi, 20 organisasi, 20 pelatihan, 20 pengabdian) untuk ${targetEmail}.`,
  );
}

main()
  .catch((error) => {
    console.error("Seed demo gagal:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });