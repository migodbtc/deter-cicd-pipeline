import { Link } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import AppLogoIcon from '@/components/app-logo-icon';
import { home } from '@/routes';
import type { AuthLayoutProps } from '@/types';

export default function AuthSimpleLayout({
    children,
    title,
    description,
}: AuthLayoutProps) {
    return (
        <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-[#131314] px-[max(1rem,calc((100vw-80rem)/2+1rem))] py-8 sm:py-10">
            <Head>
                <link rel="preconnect" href="https://fonts.bunny.net" />
                <link
                    href="https://fonts.bunny.net/css?family=space-grotesk:400,500,700"
                    rel="stylesheet"
                />
            </Head>

            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -top-36 left-[-10%] h-112 w-md rounded-full bg-[#692121]/35 blur-3xl" />
                <div className="absolute -bottom-28 right-[-8%] h-96 w-96 rounded-full bg-[#684006]/35 blur-3xl" />
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_10%,rgba(245,187,120,0.07),transparent_45%),radial-gradient(circle_at_80%_60%,rgba(191,29,29,0.18),transparent_42%)]" />
            </div>

            <div className="relative z-10 w-full max-w-md">
                <div className="auth-kinetic animate-[fadeIn_0.7s_ease-out] flex flex-col gap-7 rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 p-6 backdrop-blur-[15px] sm:p-8 [&_.text-muted-foreground]:text-[#E4BEB9] **:data-[slot='button']:h-11 **:data-[slot='button']:w-full **:data-[slot='button']:cursor-pointer **:data-[slot='button']:rounded-lg **:data-[slot='button']:border-0 **:data-[slot='button']:text-[#FFF4D7] **:data-[slot='button']:[background:linear-gradient(45deg,#BF1D1D,#692121)] **:data-[slot='button']:hover:brightness-110 **:data-[slot='input']:h-11 **:data-[slot='input']:rounded-lg **:data-[slot='input']:border-[#E4BEB9]/35 **:data-[slot='input']:bg-[#1F1F22]/45 **:data-[slot='input']:text-[#FFF4D7] **:data-[slot='input']:placeholder:text-[#E4BEB9]/70 **:data-[slot='input']:focus-visible:border-[#F5BB78]/60 **:data-[slot='input']:focus-visible:ring-[#F5BB78]/20 [&_a]:cursor-pointer [&_a]:text-[#F5BB78] [&_a]:decoration-[#F5BB78]/45 [&_a]:hover:text-[#FFF4D7]">
                    <div className="flex flex-col items-center gap-4 text-center">
                        <Link
                            href={home()}
                            className="inline-flex cursor-pointer animate-[slideIn_0.65s_ease-out] items-center gap-2 rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/35 px-3 py-2 font-medium text-[#FFF4D7]"
                        >
                            <AppLogoIcon className="size-5 fill-current text-[#F5BB78]" />
                            <span className="text-[11px] uppercase tracking-[0.16em]">
                                Deter Analytics
                            </span>
                        </Link>

                        <div className="animate-[slideUp_0.55s_ease-out] space-y-2">
                            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-[#FFF4D7]">
                                {title}
                            </h1>
                            <p className="text-sm leading-6 text-[#E4BEB9]">
                                {description}
                            </p>
                        </div>
                    </div>

                    <div className="animate-[slideUp_0.7s_ease-out] [&_label]:text-[#FFF4D7]">
                        {children}
                    </div>
                </div>
            </div>

            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(14px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(20px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                @keyframes slideIn {
                    from { opacity: 0; transform: translateX(18px); }
                    to { opacity: 1; transform: translateX(0); }
                }
            `}</style>
        </div>
    );
}
