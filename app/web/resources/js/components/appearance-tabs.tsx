import type { LucideIcon } from 'lucide-react';
import { Monitor, Moon, Sun } from 'lucide-react';
import type { HTMLAttributes } from 'react';
import type { Appearance } from '@/hooks/use-appearance';
import { useAppearance } from '@/hooks/use-appearance';
import { cn } from '@/lib/utils';

export default function AppearanceToggleTab({
    className = '',
    ...props
}: HTMLAttributes<HTMLDivElement>) {
    const { appearance, updateAppearance } = useAppearance();

    const tabs: { value: Appearance; icon: LucideIcon; label: string }[] = [
        { value: 'light', icon: Sun, label: 'Light' },
        { value: 'dark', icon: Moon, label: 'Dark' },
        { value: 'system', icon: Monitor, label: 'System' },
    ];

    return (
        <div className="space-y-2">
            <div
                className={cn(
                    'inline-flex gap-1 rounded-lg border border-[#E4BEB9]/25 bg-[#1F1F22]/35 p-1',
                    className,
                )}
                {...props}
            >
                {tabs.map(({ value, icon: Icon, label }) => (
                    <button
                        key={value}
                        onClick={() => value !== 'system' && updateAppearance(value)}
                        disabled={value === 'system'}
                        className={cn(
                            'flex cursor-pointer items-center rounded-md px-3.5 py-1.5 transition-colors disabled:cursor-not-allowed disabled:opacity-60',
                            appearance === value
                                ? 'bg-[#353436] text-[#FFF4D7] shadow-xs'
                                : 'text-[#E4BEB9] hover:bg-[#353436]/70 hover:text-[#FFF4D7]',
                            value === 'system' &&
                                'text-[#E4BEB9]/60 hover:bg-transparent hover:text-[#E4BEB9]/60',
                        )}
                    >
                        <Icon className="-ml-1 h-4 w-4" />
                        <span className="ml-1.5 text-sm">{label}</span>
                        {value === 'system' && (
                            <span className="ml-2 rounded border border-[#F5BB78]/40 px-1.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-[#F5BB78]">
                                WIP
                            </span>
                        )}
                    </button>
                ))}
            </div>
            <p className="text-xs text-[#E4BEB9]">
                System appearance sync is temporarily disabled (work in progress).
            </p>
        </div>
    );
}
