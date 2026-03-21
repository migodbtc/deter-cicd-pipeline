import { Bug, Wrench } from 'lucide-react';
import { useState } from 'react';

type DevToolOverlayProps = {
    title: string;
    children: React.ReactNode;
};

export default function DevToolOverlay({ title, children }: DevToolOverlayProps) {
    const [open, setOpen] = useState(false);

    return (
        <aside className="fixed right-4 bottom-4 z-40">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#F5BB78]/45 bg-[#1F1F22]/90 px-3 py-2 text-xs uppercase tracking-[0.09em] text-[#FFF4D7] shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-lg transition hover:brightness-110"
            >
                <Bug className="h-3.5 w-3.5 text-[#F5BB78]" aria-hidden="true" />
                Dev Tools
            </button>

            {open && (
                <div className="mt-2 w-[min(92vw,360px)] rounded-xl border border-[#E4BEB9]/25 bg-[#131314]/95 p-4 text-[#E4BEB9] shadow-[0_20px_45px_rgba(0,0,0,0.4)] backdrop-blur-xl">
                    <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.1em] text-[#FFF4D7]">
                        <Wrench className="h-3.5 w-3.5 text-[#F5BB78]" aria-hidden="true" />
                        {title}
                    </p>
                    <div className="mt-3 space-y-2.5 text-sm">{children}</div>
                </div>
            )}
        </aside>
    );
}
