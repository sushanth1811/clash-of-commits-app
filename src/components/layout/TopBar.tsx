import React, { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Castle,
  Droplets,
  LifeBuoy,
  Menu,
  Radio,
  ShieldAlert,
  ShieldCheck,
  User,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { SystemStatusBadge } from '../common/StatusBadge';

interface TopBarProps {
  onOpenMobileMenu: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({ onOpenMobileMenu }) => {
  const {
    mode,
    setMode,
    telemetry,
    alerts,
    mqttStatus,
    settings,
    townHallLevel,
    setActiveNav,
    openEmergencyCentre,
    setSelectedBuilding,
    setAppViewMode,
  } = useFlowBalance();

  const [notifOpen, setNotifOpen] = useState(false);
  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');
  const isCommLost = telemetry.system_status === 'COMM_FAILURE' || telemetry.stale;

  return (
    <header className="sticky top-0 z-30 border-b-4 border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] px-3 py-2 text-[#FBF3DF] shadow-lg lg:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Emblem + Kingdom Title + Town Hall Level */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border-2 border-[#7D5128] bg-[#2E1C0D] p-2 text-[#F5C542] hover:bg-[#4E331B] lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Original FlowBalance Crest Emblem */}
          <button
            type="button"
            onClick={() => setActiveNav('overview')}
            className="flex items-center gap-2.5 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F5C542] bg-gradient-to-b from-[#2997FF] to-[#125EAB] shadow-game-sm">
              <Droplets className="h-5 w-5 text-white drop-shadow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-wide text-[#F5C542] sm:text-base">
                  PIPELINE KINGDOM
                </span>
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedBuilding('town-hall');
                  }}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#F5C542]/60 bg-[#2E1C0D] px-2 py-0.5 font-mono text-[10px] font-bold text-[#F5C542] hover:bg-[#4E331B]"
                  title="Inspect Town Hall"
                >
                  <Castle className="h-3 w-3" /> TH {townHallLevel}
                </span>
              </div>
              <p className="text-[10px] text-[#EFE0BC]">
                Defend Every Drop. • {settings.buildingName}
              </p>
            </div>
          </button>

          <div className="hidden xl:block">
            <SystemStatusBadge status={telemetry.system_status} />
          </div>
        </div>

        {/* Center: Game-Style Resource Indicators */}
        <div className="hidden flex-wrap items-center gap-2 2xl:flex">
          <div
            className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1"
            title="Total monitored water volume"
          >
            <Droplets className="h-3.5 w-3.5 text-[#38BDF8]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-white">
              {telemetry.total_monitored_volume.toFixed(1)} L
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">Monitored</span>
          </div>

          <div
            className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1"
            title="Estimated water potentially unaccounted for (not a direct leak volume meter)"
          >
            <AlertTriangle className="h-3.5 w-3.5 text-[#F5C542]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-[#F5C542]">
              {telemetry.estimated_water_loss.toFixed(2)} L
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">
              {telemetry.simulated ? 'Est. Loss (Sim)' : 'Est. Loss'}
            </span>
          </div>

          <div
            className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1"
            title="Estimated water conserved via isolation"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-[#4ADE80]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-[#4ADE80]">
              {telemetry.estimated_water_saved.toFixed(2)} L
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">
              {telemetry.simulated ? 'Conserved (Sim)' : 'Est. Saved'}
            </span>
          </div>

          <div className="flex items-center gap-1.5 rounded-full border-2 border-[#7D5128] bg-[#2E1C0D] px-3 py-1">
            <ShieldAlert className="h-3.5 w-3.5 text-[#F87171]" />
            <span className="font-mono text-[11px] font-bold tabular-nums text-white">
              {activeAlerts.length}
            </span>
            <span className="text-[9px] uppercase text-[#D9C08C]">Incidents</span>
          </div>
        </div>

        {/* Right: Connectivity, Mode Toggle, SOS, Bell, Operator */}
        <div className="flex items-center gap-2">
          <div
            className={`hidden items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-bold sm:flex ${
              isCommLost
                ? 'border-red-400 bg-[#B91C1C] text-white'
                : mode === 'DEMO'
                ? 'border-[#C4B5FD] bg-[#6D28D9] text-white'
                : mqttStatus.connected || (!telemetry.simulated && !telemetry.stale)
                ? 'border-[#4ADE80] bg-[#166534] text-white'
                : 'border-[#F5C542] bg-[#92400E] text-[#FEF3C7]'
            }`}
          >
            {isCommLost ? <WifiOff className="h-3 w-3" /> : <Wifi className="h-3 w-3" />}
            <span>
              {isCommLost
                ? 'LINK LOST'
                : mode === 'DEMO'
                ? 'DEMO SIM'
                : mqttStatus.connected
                ? 'MQTT LIVE'
                : !telemetry.simulated && !telemetry.stale
                ? 'WIFI HTTP LIVE'
                : 'WAITING ESP32'}
            </span>
          </div>

          {/* Explicit DEMO / LIVE Switcher */}
          <div className="flex items-center rounded-xl border-2 border-[#7D5128] bg-[#2E1C0D] p-0.5">
            <button
              type="button"
              onClick={() => setMode('DEMO')}
              className={`rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                mode === 'DEMO'
                  ? 'bg-[#F5C542] text-[#2A1D12] shadow-sm'
                  : 'text-[#D9C08C] hover:text-white'
              }`}
            >
              DEMO
            </button>
            <button
              type="button"
              onClick={() => setMode('LIVE')}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-mono text-[10px] font-bold transition ${
                mode === 'LIVE'
                  ? 'bg-[#22C55E] text-[#052E16] shadow-sm'
                  : 'text-[#D9C08C] hover:text-white'
              }`}
            >
              <Radio className="h-2.5 w-2.5" />
              LIVE
            </button>
          </div>

          {/* Switch back to Homeowner Mobile App Mode */}
          <button
            type="button"
            onClick={() => setAppViewMode('CONSUMER')}
            className="hidden items-center gap-1 rounded-lg border-2 border-[#7D5128] bg-[#2997FF] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-game-sm hover:bg-[#1D4ED8] sm:inline-flex"
            title="Switch to Simple Homeowner App"
          >
            App View
          </button>

          {/* Quick Emergency Assistance Button */}
          <button
            type="button"
            onClick={openEmergencyCentre}
            className="hidden items-center gap-1 rounded-lg border-2 border-[#FCA5A5] bg-[#B91C1C] px-2.5 py-1.5 text-[11px] font-bold text-white shadow-game-sm transition hover:bg-[#D92D20] md:inline-flex"
            title="Open Emergency Assistance & Contacts"
          >
            <LifeBuoy className="h-3.5 w-3.5" />
            SOS Guide
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="relative rounded-lg border-2 border-[#7D5128] bg-[#2E1C0D] p-2 text-[#F5C542] hover:bg-[#4E331B]"
              aria-label="Notifications"
            >
              <Bell className="h-4 w-4" />
              {activeAlerts.length > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-[#D92D20] px-1 font-mono text-[10px] font-bold text-white">
                  {activeAlerts.length}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border-2 border-[#7D5128] bg-[#FBF3DF] p-3 text-[#2A1D12] shadow-2xl">
                <div className="flex items-center justify-between border-b border-[#D9C08C] pb-2">
                  <span className="font-display text-xs font-bold">
                    Active Raids ({activeAlerts.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      setActiveNav('alerts');
                    }}
                    className="text-[11px] font-bold text-[#125EAB] hover:underline"
                  >
                    Open Raid Alerts
                  </button>
                </div>
                <div className="mt-2 max-h-64 space-y-2 overflow-y-auto">
                  {activeAlerts.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#634A32]">
                      Village is peaceful — no active raids.
                    </p>
                  ) : (
                    activeAlerts.slice(0, 5).map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          setActiveNav('alerts');
                        }}
                        className="w-full rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-2.5 text-left hover:border-[#7D5128]"
                      >
                        <span
                          className={`font-mono text-[10px] font-bold ${
                            a.severity === 'CRITICAL' ? 'text-[#B91C1C]' : 'text-[#B45309]'
                          }`}
                        >
                          {a.severity} • {a.category.replace(/_/g, ' ')}
                        </span>
                        <p className="mt-1 line-clamp-2 text-[11px] text-[#2A1D12]">
                          {a.recommended_action}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Operator Profile */}
          <button
            type="button"
            onClick={() => setActiveNav('achievements')}
            className="hidden items-center gap-1.5 rounded-lg border-2 border-[#7D5128] bg-[#2E1C0D] px-2.5 py-1.5 text-left hover:bg-[#4E331B] sm:flex"
            title="View Commander Achievements"
          >
            <User className="h-3.5 w-3.5 text-[#F5C542]" />
            <span className="text-[11px] font-semibold text-[#FBF3DF]">Commander</span>
          </button>
        </div>
      </div>

      {/* Compact Resource Strip on smaller screens */}
      <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-[#7D5128]/60 pt-2 text-[10px] 2xl:hidden">
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#38BDF8]">
          Monitored: {telemetry.total_monitored_volume.toFixed(1)} L
        </span>
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#F5C542]">
          Est. Loss{telemetry.simulated ? ' (Sim)' : ''}: {telemetry.estimated_water_loss.toFixed(2)} L
        </span>
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#4ADE80]">
          Conserved{telemetry.simulated ? ' (Sim)' : ''}: {telemetry.estimated_water_saved.toFixed(2)} L
        </span>
        <span className="rounded-full bg-[#2E1C0D] px-2.5 py-0.5 font-mono font-bold text-[#FCA5A5]">
          Incidents: {activeAlerts.length}
        </span>
      </div>
    </header>
  );
};
