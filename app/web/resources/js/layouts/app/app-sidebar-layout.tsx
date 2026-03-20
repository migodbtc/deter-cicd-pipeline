import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import type { AppLayoutProps } from '@/types';

export default function AppSidebarLayout({
    children,
    breadcrumbs = [],
}: AppLayoutProps) {
    return (
        <AppShell variant="sidebar">
            <AppSidebar />
            <AppContent
                variant="sidebar"
                className="relative overflow-x-hidden bg-[#131314] text-[#FFF4D7]"
            >
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -top-36 left-[-10%] h-112 w-md rounded-full bg-[#692121]/22 blur-3xl" />
                    <div className="absolute -bottom-28 right-[-8%] h-96 w-96 rounded-full bg-[#684006]/22 blur-3xl" />
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(245,187,120,0.06),transparent_45%),radial-gradient(circle_at_80%_60%,rgba(191,29,29,0.14),transparent_42%)]" />
                </div>
                <AppSidebarHeader breadcrumbs={breadcrumbs} />
                <div className="relative z-10">{children}</div>
            </AppContent>

            <style>{`
                main::-webkit-scrollbar {
                    width: 12px;
                }

                main::-webkit-scrollbar-track {
                    background: transparent;
                }

                main::-webkit-scrollbar-thumb {
                    background: rgba(229, 226, 227, 0.3);
                    border-radius: 6px;
                    border: 3px solid transparent;
                    background-clip: padding-box;
                }

                main::-webkit-scrollbar-thumb:hover {
                    background: rgba(229, 226, 227, 0.5);
                }

                main::-webkit-scrollbar-button:single-button {
                    background: rgba(229, 226, 227, 0.3);
                    border-radius: 50%;
                    width: 8px;
                    height: 8px;
                }

                main::-webkit-scrollbar-button:single-button:hover {
                    background: rgba(229, 226, 227, 0.5);
                }
            `}</style>
        </AppShell>
    );
}
