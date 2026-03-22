import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

export type DashToast = {
    id: number;
    type: 'success' | 'error' | 'info';
    message: string;
};

type DashToastStackProps = {
    toasts: DashToast[];
};

export default function DashToastStack({ toasts }: DashToastStackProps) {
    if (toasts.length === 0) {
        return null;
    }

    return (
        <div className="pointer-events-none fixed top-5 right-5 z-50 flex w-full max-w-sm flex-col gap-2">
            {toasts.map((toast) => {
                const style =
                    toast.type === 'success'
                        ? 'border-[#5BA35B]/60 bg-[#17311E]/85 text-[#D8F4DC]'
                        : toast.type === 'error'
                            ? 'border-[#BF1D1D]/70 bg-[#692121]/85 text-[#FFE4E4]'
                            : 'border-[#F5BB78]/60 bg-[#3A2E16]/85 text-[#FFF4D7]';

                const Icon =
                    toast.type === 'success'
                        ? CheckCircle2
                        : toast.type === 'error'
                            ? AlertCircle
                            : Info;

                return (
                    <div
                        key={toast.id}
                        className={`pointer-events-auto rounded-xl border px-3 py-2 text-sm shadow-[0_18px_35px_rgba(0,0,0,0.35)] backdrop-blur ${style}`}
                    >
                        <p className="inline-flex items-start gap-2">
                            <Icon className="mt-0.5 h-4 w-4" />
                            <span>{toast.message}</span>
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
