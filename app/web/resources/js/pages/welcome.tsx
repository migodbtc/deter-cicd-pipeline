import { Head, Link, usePage } from '@inertiajs/react';
import { dashboard, login, register } from '@/routes';
import {
    Bot,
    DatabaseZap,
    GitBranch,
    Globe,
    Network,
    Rocket,
    Server,
    Workflow,
} from 'lucide-react';

const pillars = [
    {
        icon: Rocket,
        title: 'Deployment Spine',
        detail: 'GitHub Actions + Azure Web App container delivery through ACR with reproducible Docker layers.',
    },
    {
        icon: Network,
        title: 'Operational Backbone',
        detail: 'MySQL Flexible Server, Azure Cache for Redis, VNet and private DNS integrated through IaC.',
    },
    {
        icon: Workflow,
        title: 'Engineering Rhythm',
        detail: 'AI-assisted, source-validated, documentation-first iteration with critical checks over blind automation.',
    },
];

const stack = [
    { icon: Server, label: 'Laravel 12' },
    { icon: Globe, label: 'React 19 + Inertia' },
    { icon: Bot, label: 'Vite 7 + Tailwind 4' },
    { icon: GitBranch, label: 'Dockerized Runtime' },
    { icon: DatabaseZap, label: 'Azure IaC (Bicep)' },
];

export default function Welcome({
    canRegister = true,
}: {
    canRegister?: boolean;
}) {
    const { auth } = usePage().props;

    return (
        <div className="relative min-h-screen overflow-hidden">
            <Head title="Deter Analytics">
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

            <header
                className="fixed top-0 left-0 z-20 w-full bg-transparent px-[max(1rem,calc((100vw-80rem)/2+1rem))] pt-5 pb-4 sm:px-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] sm:pt-6 sm:pb-5 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:pt-7 lg:pb-6"
            >
                <div className="relative flex w-full items-center justify-between rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 px-4 py-2.5 backdrop-blur-[15px] sm:px-5 sm:py-3">
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#FFF4D7]">
                        Deter Analytics
                    </p>

                    <nav className="flex items-center gap-2 text-xs sm:gap-3 sm:text-sm">
                        {auth.user ? (
                            <Link
                                href={dashboard()}
                                className="cursor-pointer rounded-lg bg-[#353436] px-3 py-1.5 text-[#FFF4D7] transition-all duration-300 hover:bg-[#4A494C] sm:px-5 sm:py-2"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link
                                    href={login()}
                                    className="cursor-pointer rounded-lg border border-[#F5BB78]/55 bg-transparent px-3 py-1.5 text-[#F5BB78] transition-all duration-300 hover:border-[#F5BB78] hover:bg-[#F5BB78]/10 sm:px-5 sm:py-2"
                                >
                                    Log in
                                </Link>
                                {canRegister && (
                                    <Link
                                        href={register()}
                                        className="cursor-pointer rounded-lg px-3 py-1.5 text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition-all duration-300 hover:brightness-110 sm:px-5 sm:py-2"
                                    >
                                        Register
                                    </Link>
                                )}
                            </>
                        )}
                    </nav>
                </div>
            </header>

            <main
                className="relative z-10 grid h-screen w-full max-w-none gap-5 overflow-y-auto px-[max(1rem,calc((100vw-80rem)/2+1rem))] pt-24 pb-10 sm:gap-6 sm:px-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] sm:pt-28 sm:pb-12 md:pt-30 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8 lg:px-[max(1.5rem,calc((100vw-80rem)/2+1.5rem))] lg:pt-32 lg:pb-16"
            >
                <section className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 p-7 backdrop-blur-[14px] sm:p-9 lg:p-12 animate-[fadeIn_0.7s_ease-out]">
                    <p className="mb-5 text-[11px] uppercase tracking-[0.16em] text-[#E4BEB9]">
                        Made by Migo during his internship
                    </p>
                    <h1 className="max-w-3xl text-2xl font-bold leading-[0.94] tracking-[-0.04em] text-[#FFF4D7] sm:text-3xl md:text-4xl lg:text-5xl">
                        Data automation & analysis
                        <br />
                        with GitHub CI/CD & Azure Cloud
                    </h1>
                    <p className="mt-7 max-w-2xl text-sm leading-7 text-[#E4BEB9] sm:text-[15px]">
                        Built from a real Azure deployment journey, Deter combines a
                        Laravel + Inertia application core with containerized
                        delivery, infrastructure-as-code, and an operations model that
                        values evidence over assumptions.
                    </p>

                    <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {pillars.map((pillar, index) => (
                            <article
                                key={pillar.title}
                                className="rounded-xl border border-[#E4BEB9]/30 bg-[#353436]/25 p-5 text-sm leading-6 text-[#E4BEB9] backdrop-blur-md animate-[slideUp_0.55s_ease-out]"
                                style={{ animationDelay: `${index * 110}ms` }}
                            >
                                <div className="mb-3 inline-flex rounded-lg border border-[#F5BB78]/35 bg-[#1F1F22]/35 p-2 text-[#F5BB78]">
                                    <pillar.icon className="h-4 w-4" aria-hidden="true" />
                                </div>
                                <h2 className="mb-2 text-base font-semibold text-[#FFF4D7]">
                                    {pillar.title}
                                </h2>
                                <p>{pillar.detail}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <aside className="grid gap-5">
                    <section className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/32 p-6 backdrop-blur-lg sm:p-7 [box-shadow:0_20px_48px_rgba(19,19,20,0.45)] animate-[slideIn_0.65s_ease-out]">
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[#FFF4D7]">
                            Platform Snapshot
                        </p>
                        <ul className="mt-5 space-y-3">
                            {stack.map((item) => (
                                <li
                                    key={item.label}
                                    className="flex items-center gap-3 rounded-lg border border-[#E4BEB9]/30 bg-[#1F1F22]/35 px-4 py-3 text-sm text-[#F5BB78] backdrop-blur-[10px]"
                                >
                                    <item.icon className="h-4 w-4 shrink-0 text-[#FFF4D7]" aria-hidden="true" />
                                    <span>{item.label}</span>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/30 p-6 backdrop-blur-[15px] sm:p-7 animate-[slideIn_0.75s_ease-out]">
                        <div className="flex items-center justify-between">
                            <p className="text-[11px] uppercase tracking-[0.12em] text-[#FFF4D7]">
                                Origins
                            </p>
                            <span className="text-xs text-[#E4BEB9]">Conception Story</span>
                        </div>
                        <p className="mt-4 text-sm leading-6 text-[#E4BEB9]">
                            The idea started with an internship challenge: build a
                            practical GitHub Actions workflow and prove that it could
                            carry a real application from development to deployment on
                            Azure through a custom virtual cloud network and integrated
                            services.
                        </p>
                        <p className="mt-3 text-sm leading-6 text-[#E4BEB9]">
                            To make the pipeline meaningful, he paired it with a data
                            analytics concept using placeholder internship data, then
                            focused on automating ingestion, cleaning, and preparing
                            that data for usable analytics outputs. Deter emerged as
                            the bridge between CI/CD discipline and analytics-driven
                            product thinking.
                        </p>
                    </section>

                    <section className="rounded-2xl border border-[#E4BEB9]/25 bg-[#353436]/28 p-6 backdrop-blur-[15px] sm:p-7 animate-[slideIn_0.85s_ease-out]">
                        <p className="text-[11px] uppercase tracking-[0.12em] text-[#FFF4D7]">
                            Resources
                        </p>
                        <p className="mt-3 text-sm leading-6 text-[#E4BEB9]">
                            Access the full source repository and the tutorial
                            reference that supported the Azure CI/CD implementation
                            journey.
                        </p>
                        <div className="mt-5 flex flex-wrap gap-3">
                            <a
                                href="https://github.com/migodbtc/deter-cicd-pipeline"
                                target="_blank"
                                rel="noreferrer"
                                className="cursor-pointer rounded-lg px-4 py-2 text-sm text-[#FFF4D7] [background:linear-gradient(45deg,#BF1D1D,#692121)] transition-all duration-300 hover:brightness-110"
                            >
                                GitHub Repository
                            </a>
                            <a
                                href="https://www.youtube.com/watch?v=Zx2aP7DWEmM"
                                target="_blank"
                                rel="noreferrer"
                                className="cursor-pointer rounded-lg bg-[#353436] px-4 py-2 text-sm text-[#F5BB78] transition-all duration-300 hover:bg-[#4A494C]"
                            >
                                Tech With Muk's Tutorial
                            </a>
                        </div>
                    </section>
                </aside>
            </main>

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

                /* Ensure the background remains fixed */
                .min-h-screen {
                    background-attachment: fixed;
                }

                /* Custom scrollbar for <main> */
                main::-webkit-scrollbar {
                    width: 12px;
                }

                main::-webkit-scrollbar-track {
                    background: transparent;
                }

                main::-webkit-scrollbar-thumb {
                    background: rgba(229, 226, 227, 0.3); /* Subtle transparent color */
                    border-radius: 6px;
                    border: 3px solid transparent;
                    background-clip: padding-box;
                }

                main::-webkit-scrollbar-thumb:hover {
                    background: rgba(229, 226, 227, 0.5); /* Slightly more visible on hover */
                }

                main::-webkit-scrollbar-button:single-button {
                    background: rgba(229, 226, 227, 0.3); /* Transparent edge arrows */
                    border-radius: 50%;
                    width: 8px;
                    height: 8px;
                }

                main::-webkit-scrollbar-button:single-button:hover {
                    background: rgba(229, 226, 227, 0.5); /* Slightly more visible on hover */
                }
            `}</style>
        </div>
    );
}
