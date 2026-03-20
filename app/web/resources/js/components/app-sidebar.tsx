import { Link } from '@inertiajs/react';
import {
    BookOpen,
    ClipboardList,
    FolderGit2,
    Import,
    LayoutGrid,
    SearchCheck,
    ShieldAlert,
    Sparkles,
    UserCog,
    UserPlus,
    Users,
} from 'lucide-react';
import AppLogo from '@/components/app-logo';
import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/components/ui/sidebar';
import { dashboard } from '@/routes';
import type { NavItem } from '@/types';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: dashboard(),
        icon: LayoutGrid,
    },
    {
        title: 'User Table',
        href: '/dash/user-table',
        icon: Users,
    },
    {
        title: 'Data Cleaning',
        href: '/dash/data-cleaning',
        icon: Sparkles,
    },
    {
        title: 'Licenses',
        href: '/dash/licenses',
        icon: ClipboardList,
    },
    {
        title: 'Account Check',
        href: '/dash/account-check',
        icon: SearchCheck,
    },
    {
        title: 'Risky Users',
        href: '/dash/risky-users',
        icon: ShieldAlert,
    },
    {
        title: 'Resets',
        href: '/dash/resets',
        icon: UserCog,
    },
    {
        title: 'New Accounts',
        href: '/dash/new-accounts',
        icon: UserPlus,
    },
    {
        title: 'Imports',
        href: '/dash/imports',
        icon: Import,
    },
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/migodbtc/deter-cicd-pipeline',
        icon: FolderGit2,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits#react',
        icon: BookOpen,
    },
];

export function AppSidebar() {
    return (
        <Sidebar
            collapsible="icon"
            variant="inset"
            className="bg-transparent text-[#E4BEB9] **:data-[sidebar='sidebar']:bg-[#131314]/95"
        >
            <SidebarHeader className="border-b border-[#E4BEB9]/10">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton
                            size="lg"
                            asChild
                            className="cursor-pointer rounded-lg hover:bg-[#353436]/55"
                        >
                            <Link href={dashboard()} prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="pt-2">
                <NavMain items={mainNavItems} />
            </SidebarContent>

            <SidebarFooter className="border-t border-[#E4BEB9]/10">
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
