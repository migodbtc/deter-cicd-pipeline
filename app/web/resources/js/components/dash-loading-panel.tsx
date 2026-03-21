import { LoaderCircle, Orbit, Sparkles } from 'lucide-react';

type DashLoadingPanelProps = {
    title: string;
    description: string;
};

export default function DashLoadingPanel({ title, description }: DashLoadingPanelProps) {
    return (
        <section className="relative w-full max-w-3xl overflow-hidden rounded-3xl bg-[#353436]/35 p-8 shadow-[0_28px_80px_rgba(0,0,0,0.45)] backdrop-blur-[22px] sm:p-10">
            <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-[#BF1D1D]/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-16 -left-14 h-48 w-48 rounded-full bg-[#F5BB78]/16 blur-3xl" />

            <div className="relative flex items-center gap-5">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#1F1F22]/70 text-[#F5BB78] shadow-[0_0_0_1px_rgba(228,190,185,0.2)]">
                    <LoaderCircle className="h-7 w-7 animate-spin" />
                </div>

                <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E4BEB9]">Live Data Stream</p>
                    <h2 className="mt-1 text-2xl font-semibold tracking-[-0.03em] text-[#FFF4D7] sm:text-3xl">{title}</h2>
                    <p className="mt-2 max-w-xl text-sm text-[#E4BEB9]">{description}</p>
                </div>
            </div>

            <div className="relative mt-6 grid gap-2 sm:grid-cols-3">
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#1F1F22]/50 px-3 py-2 text-xs text-[#E4BEB9]">
                    <Orbit className="h-3.5 w-3.5 text-[#F5BB78]" />
                    Syncing records
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#1F1F22]/50 px-3 py-2 text-xs text-[#E4BEB9]">
                    <Sparkles className="h-3.5 w-3.5 text-[#F5BB78]" />
                    Building metrics
                </div>
                <div className="inline-flex items-center gap-2 rounded-xl bg-[#1F1F22]/50 px-3 py-2 text-xs text-[#E4BEB9]">
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin text-[#F5BB78]" />
                    Rendering workspace
                </div>
            </div>
        </section>
    );
}
