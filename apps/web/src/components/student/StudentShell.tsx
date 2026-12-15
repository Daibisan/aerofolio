import { NavLink, Outlet } from "react-router-dom";
import type { StudentPage } from "../../types/aerofolio";
import { useApp } from "../../context/AppContext";
import { translations } from "../../i18n/dictionary";
import { AppHeader } from "../common/AppHeader";
import { AppFooter } from "../common/AppFooter";

export function StudentShell() {
    const { currentLang, returnToLandingPage, logoutSession } = useApp();

    const t = translations[currentLang];

    const navItems: { id: StudentPage; to: string; label: string }[] = [
        { id: "dashboard", to: "/student/dashboard", label: t.navStuDashboard },
        {
            id: "achievements",
            to: "/student/achievements",
            label: t.navStuAchievements,
        },
        {
            id: "organizations",
            to: "/student/organizations",
            label: t.navStuOrganizations,
        },
        { id: "trainings", to: "/student/trainings", label: t.navStuTrainings },
        { id: "community", to: "/student/community", label: t.navStuCommunity },
        { id: "profile", to: "/student/profile", label: t.navStuProfile },
    ];

    return (
        <div
            id="student-shell"
            className="min-h-screen flex flex-col"
            style={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
            }}
        >
            <AppHeader
                subtitle={t.studentPortalLabel}
                variant="student"
                onLogoClick={returnToLandingPage}
                centerNav={
                    <nav className="hidden lg:flex items-center gap-1.5">
                        {navItems.map((item) => (
                            <NavLink
                                key={item.id}
                                to={item.to}
                                className={({ isActive }) =>
                                    `nav-workspace-pill ${
                                        isActive
                                            ? "nav-workspace-pill-active"
                                            : ""
                                    }`
                                }
                            >
                                {item.label}
                            </NavLink>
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
                        <NavLink
                            key={item.id}
                            to={item.to}
                            className={({ isActive }) =>
                                `nav-workspace-pill text-xs ${
                                    isActive ? "nav-workspace-pill-active" : ""
                                }`
                            }
                        >
                            {item.label}
                        </NavLink>
                    ))}
                </div>
            </div>

            <main className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-20 pb-12 flex-1 w-full">
                <Outlet />
            </main>

            <div className="mt-auto">
                <AppFooter />
            </div>
        </div>
    );
}
