import { NavLink, Outlet } from "react-router-dom";
import type { AdminPage } from "../../types/aerofolio";
import { useApp } from "../../context/AppContext";
import { translations } from "../../i18n/dictionary";
import { AppHeader } from "../common/AppHeader";
import { AppFooter } from "../common/AppFooter";

export function AdminShell() {
    const { currentLang, achievements, returnToLandingPage, logoutSession } =
        useApp();

    const t = translations[currentLang];
    const pendingCount = achievements.filter(
        (a) => a.status === "menunggu",
    ).length;

    const navItems: {
        id: AdminPage;
        to: string;
        label: string;
        badge?: number;
    }[] = [
        { id: "dashboard", to: "/admin/dashboard", label: t.navAdmDashboard },
        {
            id: "verifications",
            to: "/admin/verifications",
            label: t.navAdmVerifications,
            badge: pendingCount,
        },
    ];

    return (
        <div
            id="admin-shell"
            className="min-h-screen flex flex-col"
            style={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
            }}
        >
            <AppHeader
                subtitle={t.adminPortalLabel}
                variant="admin"
                onLogoClick={returnToLandingPage}
                centerNav={
                    <nav
                        className="hidden lg:flex items-center gap-1.5"
                        aria-label="Admin Navigation"
                    >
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
                                <span>{item.label}</span>
                                {typeof item.badge === "number" && (
                                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF9C3] text-[#78350F] border border-[#FCD34D]">
                                        {item.badge}
                                    </span>
                                )}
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
                            <span>{item.label}</span>
                            {typeof item.badge === "number" && (
                                <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF9C3] text-[#78350F] border border-[#FCD34D]">
                                    {item.badge}
                                </span>
                            )}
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
