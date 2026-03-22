import { Link, usePage } from '@inertiajs/react';
import {
    BookOpen,
    FolderGit2,
    Import,
    LayoutGrid,
    Sparkles,
    UserCog,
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
import type { Auth, NavItem } from '@/types';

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
    const { auth } = usePage<{ auth: Auth }>().props;
    const isSuperadmin = auth.user.role === 'superadmin';

    const mainNavItems: NavItem[] = [
        {
            title: 'Dashboard',
            href: dashboard(),
            icon: LayoutGrid,
        },
        {
            title: 'Accounts',
            href: '/dash/accounts',
            icon: Users,
        },
        ...(isSuperadmin
            ? [
                {
                    title: 'Permissions',
                    href: '/dash/permissions',
                    icon: UserCog,
                },
            ]
            : []),
        {
            title: 'Sanitize',
            href: '/dash/sanitize',
            icon: Sparkles,
        },
        {
            title: 'Migrate',
            href: '/dash/migrate',
            icon: Import,
        },
    ];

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
