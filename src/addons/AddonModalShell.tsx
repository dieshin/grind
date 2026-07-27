import React from 'react';
import { X } from 'lucide-react';

interface AddonModalShellProps {
  isOpen: boolean;
  onClose: () => void;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  badge?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

// Shared modal chrome for the add-on pack, styled to match the core
// app's tactical modals (see NotificationModal for the reference look).
export const AddonModalShell: React.FC<AddonModalShellProps> = ({
  isOpen,
  onClose,
  icon,
  title,
  subtitle,
  badge,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs font-mono-tactical">
      <div className={`w-full ${maxWidthClass} rounded-lg border border-[#38BDF8]/30 bg-[#0E1017] p-5 shadow-2xl space-y-4 max-h-[88vh] flex flex-col`}>
        <div className="flex items-center justify-between border-b border-[#2A3245] pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-[#182030] border border-[#38BDF8]/30 text-[#38BDF8]">
              {icon}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-100">{title}</span>
                {badge && (
                  <span className="rounded-md bg-[#1E2638] px-1.5 py-0.5 text-[10px] text-[#38BDF8] border border-[#38BDF8]/30 font-bold">
                    {badge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-400">{subtitle}</p>
            </div>
          </div>

          <button onClick={onClose} className="text-slate-400 hover:text-slate-100 p-1">
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 pr-1 space-y-4">{children}</div>
      </div>
    </div>
  );
};
