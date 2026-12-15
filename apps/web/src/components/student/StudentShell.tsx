import type { StudentPage } from "../../types/aerofolio";
import { useApp } from "../../context/AppContext";
import { translations } from "../../i18n/dictionary";
import { AppHeader } from "../common/AppHeader";
import { AppFooter } from "../common/AppFooter";
import { StudentDashboardPage } from "./StudentDashboardPage";
import { StudentAchievementsPage } from "./StudentAchievementsPage";
import { StudentOrganizationsPage } from "./StudentOrganizationsPage";
import { StudentTrainingsPage } from "./StudentTrainingsPage";
import { StudentCommunityPage } from "./StudentCommunityPage";
import { StudentProfilePage } from "./StudentProfilePage";

export function StudentShell() {
    const {
        currentLang,
        currentStudentPage,
        setCurrentStudentPage,
        returnToLandingPage,
        logoutSession,
    } = useApp();

    const t = translations[currentLang];

    const navItems: { id: StudentPage; label: string }[] = [
        { id: "dashboard", label: t.navStuDashboard },
        { id: "achievements", label: t.navStuAchievements },
        { id: "organizations", label: t.navStuOrganizations },
        { id: "trainings", label: t.navStuTrainings },
        { id: "community", label: t.navStuCommunity },
        { id: "profile", label: t.navStuProfile },
    ];

    const renderPage = () => {
        switch (currentStudentPage) {
            case "achievements":
                return <StudentAchievementsPage />;
            case "organizations":
                return <StudentOrganizationsPage />;
            case "trainings":
                return <StudentTrainingsPage />;
            case "community":
                return <StudentCommunityPage />;
            case "profile":
                return <StudentProfilePage />;
            default:
                return <StudentDashboardPage />;
        }
    };

    return (
        <div id="student-shell" className="min-h-screen flex flex-col">
            <AppHeader
                subtitle={t.studentPortalLabel}
                variant="student"
                onLogoClick={returnToLandingPage}
                centerNav={
                    <nav className="hidden lg:flex items-center gap-1.5">
                        {navItems.map((item) => (
                            <button
                                key={item.id}
                                type="button"
                                onClick={() => setCurrentStudentPage(item.id)}
                                className={`nav-workspace-pill ${
                                    currentStudentPage === item.id
                                        ? "nav-workspace-pill-active"
                                        : ""
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </nav>
                }
                rightExtra={
                    <button
                        type="button"
                        onClick={logoutSession}
                        className="button-glass-tactile h-9 px-3.5 text-xs text-[#BE123C] border-[#FDA4AF]"
                    >
                        <span>{t.logoutBtn}</span>
                    </button>
                }
            />

            <div className="lg:hidden sticky top-16 z-30 bg-white/85 backdrop-blur-md border-b border-[#B8DFF2] px-4 py-2 overflow-x-auto">
                <div className="flex items-center gap-1.5 min-w-max">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            type="button"
                            onClick={() => setCurrentStudentPage(item.id)}
                            className={`nav-workspace-pill text-xs ${
                                currentStudentPage === item.id
                                    ? "nav-workspace-pill-active"
                                    : ""
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                </div>
            </div>

            <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-22 lg:pt-24 pb-12">
                {renderPage()}
            </main>

            <AppFooter />
        </div>
    );
}
