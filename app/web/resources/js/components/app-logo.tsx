import AppLogoIcon from '@/components/app-logo-icon';

export default function AppLogo() {
    return (
        <>
            <div className="flex aspect-square size-8 items-center justify-center rounded-md border border-[#E4BEB9]/35 bg-[#1F1F22]/45 text-[#F5BB78]">
                <AppLogoIcon className="size-5 fill-current text-[#F5BB78]" />
            </div>
            <div className="ml-2 grid flex-1 text-left text-sm">
                <span className="mb-0.5 truncate leading-tight font-semibold text-[#FFF4D7]">
                    Deter Analytics
                </span>
                <span className="truncate text-[11px] uppercase tracking-[0.12em] text-[#E4BEB9]">
                    Platform
                </span>
            </div>
        </>
    );
}
