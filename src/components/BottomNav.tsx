import React from 'react';
import { Clock, Shield, Users } from 'lucide-react';

export type ZoneTab = 'grind' | 'vault' | 'nexus';

interface BottomNavProps {
  activeTab: ZoneTab;
  onSelectTab: (tab: ZoneTab) => void;
  pending48hCount: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
  pending48hCount,
}) => {
  const tabs: { id: ZoneTab; label: string; sublabel: string; icon: React.ReactNode; badge?: number }[] = [
    {
      id: 'grind',
      label: 'THE GRIND',
      sublabel: 'Daily 48h Timeline',
      icon: <Clock className="h-4 w-4" />,
      badge: pending48hCount > 0 ? pending48hCount : undefined,
    },
    {
      id: 'vault',
      label: 'THE VAULT',
      sublabel: 'GPA Radar & Targets',
      icon: <Shield className="h-4 w-4" />,
    },
    {
      id: 'nexus',
      label: 'THE NEXUS',
      sublabel: 'Team Project Kanban',
      icon: <Users className="h-4 w-4" />,
    },
  ];

  return (
    <nav className="fixed bottom-0 inset-x-0 z-40 border-t border-[#2A3245] bg-[#0E1017]/95 backdrop-blur-md px-3 py-2">
      <div className="mx-auto flex max-w-lg items-center justify-between gap-2">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-1 flex-col items-center justify-center rounded-md py-1.5 px-2 transition-all font-mono-tactical ${
                isActive
                  ? 'bg-[#182235] text-[#38BDF8] border border-[#38BDF8]/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#13161F]'
              }`}
            >
              <div className="flex items-center gap-1.5">
                {tab.icon}
                <span className="text-xs font-extrabold tracking-wider">{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#38BDF8] px-1 text-[9px] font-black text-[#0E1017]">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span className="text-[9px] text-slate-500 mt-0.5">{tab.sublabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
