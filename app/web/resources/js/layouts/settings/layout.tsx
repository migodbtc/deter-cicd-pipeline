import { Link } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import type { NavItem } from '@/types';

const sidebarNavItems: NavItem[] = [
    {
        title: 'Profile',
        href: edit(),
        icon: null,
    },
    {
        title: 'Security',
        href: editSecurity(),
        icon: null,
    },
    {
        title: 'Appearance',
        href: editAppearance(),
        icon: null,
    },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();

    // When server-side rendering, we only render the layout on the client...
    if (typeof window === 'undefined') {
        return null;
    }

    return (
        <div className="relative px-4 py-6 sm:px-6">
            <div className="rounded-2xl border border-[#E4BEB9]/20 bg-[#353436]/28 p-5 backdrop-blur-[15px] sm:p-6">
                <Heading
                    title="Settings"
                    description="Manage your profile and account settings"
                />

                <div className="flex flex-col gap-6 lg:flex-row lg:gap-10">
                    <aside className="w-full max-w-xl lg:w-56">
                        <nav
                            className="flex flex-col gap-2"
                            aria-label="Settings"
                        >
                            {sidebarNavItems.map((item, index) => (
                                <Button
                                    key={`${toUrl(item.href)}-${index}`}
                                    size="sm"
                                    variant="ghost"
                                    asChild
                                    className={cn(
                                        'w-full cursor-pointer justify-start rounded-lg border border-[#E4BEB9]/20 bg-[#1F1F22]/30 text-[#E4BEB9] transition-all duration-300 hover:border-[#F5BB78]/45 hover:bg-[#353436]/45 hover:text-[#FFF4D7]',
                                        {
                                            'border-[#F5BB78]/50 bg-[#353436]/55 text-[#FFF4D7]':
                                                isCurrentOrParentUrl(item.href),
                                        },
                                    )}
                                >
                                    <Link href={item.href}>
                                        {item.icon && (
                                            <item.icon className="h-4 w-4" />
                                        )}
                                        {item.title}
                                    </Link>
                                </Button>
                            ))}
                        </nav>
                    </aside>

                    <Separator className="bg-[#E4BEB9]/20 lg:hidden" />

                    <div className="flex-1 md:max-w-2xl">
                        <section className="max-w-xl space-y-10 [&_.text-muted-foreground]:text-[#E4BEB9] [&_.text-neutral-600]:text-[#E4BEB9] **:data-[slot='button']:cursor-pointer **:data-[slot='button']:rounded-lg **:data-[slot='button']:border-0 **:data-[slot='button']:text-[#FFF4D7] **:data-[slot='button']:[background:linear-gradient(45deg,#BF1D1D,#692121)] **:data-[slot='button']:hover:brightness-110 **:data-[slot='input']:rounded-lg **:data-[slot='input']:border-[#E4BEB9]/35 **:data-[slot='input']:bg-[#1F1F22]/45 **:data-[slot='input']:text-[#FFF4D7] **:data-[slot='input']:placeholder:text-[#E4BEB9]/70 **:data-[slot='input']:focus-visible:border-[#F5BB78]/60 **:data-[slot='input']:focus-visible:ring-[#F5BB78]/20 [&_a]:cursor-pointer [&_a]:text-[#F5BB78] [&_a]:decoration-[#F5BB78]/45 [&_a]:hover:text-[#FFF4D7] [&_h2]:text-[#FFF4D7] [&_header]:animate-[slideUp_0.55s_ease-out] [&_section]:rounded-xl [&_section]:border [&_section]:border-[#E4BEB9]/20 [&_section]:bg-[#1F1F22]/25 [&_section]:p-4 [&_section]:backdrop-blur-md sm:[&_section]:p-5">
                            {children}
                        </section>
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
}
