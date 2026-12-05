import React from 'react';
import {
  Activity,
  Award,
  BarChart3,
  Castle,
  Hammer,
  MapPin,
  ScrollText,
  Settings,
  Shield,
  Swords,
  X,
} from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { NavSection } from '../../types/flowbalance';

interface SidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onCloseMobile }) => {
  const { activeNav, setActiveNav, alerts, telemetry, battleLogs, kingdomXp, townHallLevel } =
    useFlowBalance();

  const activeAlertsCount = alerts.filter((a) => a.status === 'ACTIVE').length;
  const isEmergency = telemetry.system_status === 'SUSPECTED_BURST';

  const navItems: {
    id: NavSection;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string | number;
    badgeTone?: 'red' | 'gold' | 'green';
  }[] = [
    { id: 'overview', label: 'Kingdom Overview', icon: Castle },
    { id: 'monitoring', label: 'Live Monitoring', icon: Activity },
    { id: 'zones', label: 'Pipeline Zones', icon: MapPin },
    {
      id: 'alerts',
      label: 'Raid Alerts',
      icon: Swords,
      badge: activeAlertsCount > 0 ? activeAlertsCount : undefined,
      badgeTone: isEmergency ? 'red' : 'gold',
    },
    { id: 'analytics', label: 'Resource Analytics', icon: BarChart3 },
    {
      id: 'valve',
      label: 'Defense Command',
      icon: Shield,
      badge: telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CLOSED' : undefined,
      badgeTone: 'red',
    },
    { id: 'maintenance', label: "Builder's Workshop", icon: Hammer },
    {
      id: 'battlelog',
      label: 'Battle Log',
      icon: ScrollText,
      badge: battleLogs.length > 0 ? battleLogs.length : undefined,
      badgeTone: 'gold',
    },
    { id: 'achievements', label: 'Achievements', icon: Award, badge: `${kingdomXp} XP`, badgeTone: 'green' },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSelect = (id: NavSection) => {
    setActiveNav(id);
    onCloseMobile();
  };

  const content = (
    <div className="flex h-full flex-col border-r-4 border-[#7D5128] bg-gradient-to-b from-[#4E331B] via-[#3E2714] to-[#2B1B0E] text-[#FBF3DF]">
      <div className="flex h-16 items-center justify-between border-b-2 border-[#7D5128] px-4">
        <div>
          <p className="font-display text-base font-bold tracking-wide text-[#F5C542]">
            FLOWBALANCE
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#EFE0BC]">
            Pipeline Kingdom • TH {townHallLevel}
          </p>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg bg-[#2E1C0D] p-1.5 text-[#F5C542] hover:bg-[#7D5128] lg:hidden"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeNav === item.id;

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2.5 text-left text-xs font-semibold transition ${
                active
                  ? 'border-[#F5C542] bg-[#FBF3DF] text-[#2A1D12] shadow-game-sm'
                  : 'border-[#634022]/60 bg-[#321F0F]/80 text-[#FBF3DF] hover:border-[#C98F1B] hover:bg-[#5A3B1F]'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon
                  className={`h-4 w-4 shrink-0 ${active ? 'text-[#B45309]' : 'text-[#F5C542]'}`}
                />
                <span className="font-display tracking-wide">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                    item.badgeTone === 'red'
                      ? 'bg-[#D92D20] text-white'
                      : item.badgeTone === 'green'
                      ? 'bg-[#166534] text-[#BBF7D0]'
                      : 'bg-[#F5C542] text-[#2A1D12]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="border-t-2 border-[#7D5128] p-3.5">
        <div className="rounded-xl border border-[#7D5128] bg-[#2B1B0E] p-3 text-[11px]">
          <p className="font-display font-bold text-[#F5C542]">ESP32 Hardware Guard</p>
          <p className="mt-1 text-[#EFE0BC]">
            ESP32-WROOM • 2× YF-S201 • 12V NC Solenoid Relay
          </p>
          <p className="mt-1 text-[10px] text-[#D9C08C]">
            No pressure sensor • No physical valve switch
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 lg:block">{content}</aside>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/70" onClick={onCloseMobile} />
          <aside className="relative z-10 w-72 max-w-[85vw]">{content}</aside>
        </div>
      )}
    </>
  );
};
