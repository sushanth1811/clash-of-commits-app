import React, { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  BellRing,
  Castle,
  Check,
  CheckCheck,
  Download,
  Droplets,
  Lock,
  LogIn,
  Phone,
  Power,
  RotateCcw,
  Save,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sliders,
  Swords,
  Unlock,
  WifiOff,
  Wrench,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useFlowBalance } from '../../context/FlowBalanceContext';
import { formatDateTime, formatTimeShort } from '../common/StatusBadge';
import { AlertCategory, EmergencyContact } from '../../types/flowbalance';

function getProperAlertTitle(category: AlertCategory): string {
  switch (category) {
    case 'AUTO_VALVE_SHUTOFF':
      return 'Automatic Valve Shut-Off Activated — Water Turned Off';
    case 'POSSIBLE_LEAK':
      return 'Water Leak Detected in Your Pipeline';
    case 'SUSPECTED_BURST':
      return 'Critical Pipe Burst Alert — Automatic Shut-Off Activated';
    case 'SENSOR_DISCONNECTION':
      return 'Water Flow Sensor Disconnected';
    case 'COMMUNICATION_LOSS':
      return 'Device Connection Lost';
    case 'VALVE_COMMAND_FAILURE':
      return 'Valve Control Command Failed';
    case 'ABNORMAL_FLOW':
      return 'Abnormal Water Flow Detected';
  }
}

export const HomeownerApp: React.FC = () => {
  const {
    telemetry,
    history,
    alerts,
    acknowledgeAlert,
    resolveAlert,
    mode,
    setMode,
    demoScenario,
    triggerDemoScenario,
    resetDemo,
    issueValveCommand,
    setReopenModalOpen,
    settings,
    saveSettings,
    contacts,
    saveContacts,
    notificationPermission,
    enableNotifications,
    sendTestNotification,
    canInstallApp,
    isStandalone,
    promptInstallApp,
    setAppViewMode,
    consumerTab,
    setConsumerTab,
    currentUser,
    setAuthModalOpen,
    townHallLevel,
    liveEspDetected,
  } = useFlowBalance();

  const [warnThreshold, setWarnThreshold] = useState(settings.leakWarningThresholdLpm);
  const [burstThreshold, setBurstThreshold] = useState(settings.criticalBurstThresholdLpm);
  const [persistSec, setPersistSec] = useState(settings.persistenceDurationSec);
  const [autoShutOffEnabled, setAutoShutOffEnabled] = useState(settings.autoShutOffEnabled);
  const [autoShutOffLeakLitres, setAutoShutOffLeakLitres] = useState(settings.autoShutOffLeakLitres);
  const [soundEnabled, setSoundEnabled] = useState(settings.soundAlertsEnabled);
  const [thresholdErr, setThresholdErr] = useState<string | null>(null);

  const [editingContacts, setEditingContacts] = useState(false);
  const [draftContacts, setDraftContacts] = useState<EmergencyContact[]>(contacts);

  useEffect(() => {
    setWarnThreshold(settings.leakWarningThresholdLpm);
    setBurstThreshold(settings.criticalBurstThresholdLpm);
    setPersistSec(settings.persistenceDurationSec);
    setAutoShutOffEnabled(settings.autoShutOffEnabled);
    setAutoShutOffLeakLitres(settings.autoShutOffLeakLitres);
    setSoundEnabled(settings.soundAlertsEnabled);
  }, [settings]);

  useEffect(() => {
    setDraftContacts(contacts);
  }, [contacts]);

  const activeAlerts = alerts.filter((a) => a.status === 'ACTIVE');

  const chartData = history.slice(-30).map((f) => ({
    time: formatTimeShort(f.timestamp),
    inlet: f.inlet_flow,
    outlet: f.outlet_flow,
  }));

  const statusMeta = (() => {
    if (
      telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' &&
      telemetry.system_status !== 'SUSPECTED_BURST'
    ) {
      const isAuto = telemetry.valve_reason.toLowerCase().includes('auto');
      return {
        title: isAuto
          ? 'Automatic Valve Shut-Off Activated — Water Turned Off'
          : 'Main Water Valve Closed',
        subtitle: `${telemetry.valve_reason}. Total water leaked: ${telemetry.estimated_water_loss.toFixed(
          2
        )} L (limit: ${settings.autoShutOffLeakLitres.toFixed(
          1
        )} L). Please inspect your pipes before manually reopening the valve.`,
        cardClass: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
        badgeClass: 'bg-[#D92D20] text-white',
        badgeText: isAuto ? 'AUTO SHUT-OFF' : 'VALVE CLOSED',
        Icon: ShieldAlert,
      };
    }

    if (
      settings.autoShutOffEnabled &&
      telemetry.estimated_water_loss >= settings.autoShutOffLeakLitres &&
      telemetry.system_status === 'NORMAL'
    ) {
      return {
        title: 'Leak Threshold Exceeded — Shut-Off Triggered',
        subtitle: `Total water leaked (${telemetry.estimated_water_loss.toFixed(
          2
        )} L) reached your safety limit of ${settings.autoShutOffLeakLitres.toFixed(
          1
        )} L. Check the main valve and inspect your pipeline.`,
        cardClass: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
        badgeClass: 'bg-[#D92D20] text-white',
        badgeText: 'LIMIT EXCEEDED',
        Icon: ShieldAlert,
      };
    }

    switch (telemetry.system_status) {
      case 'NORMAL':
        return {
          title: 'Your Water Pipes Are Safe',
          subtitle:
            'Incoming and outgoing water flows are balanced. No leaks or bursts are active.',
          cardClass: 'border-[#166534] bg-[#DCFCE7] text-[#14532D]',
          badgeClass: 'bg-[#166534] text-white',
          badgeText: 'PEACEFUL • SAFE',
          Icon: ShieldCheck,
        };
      case 'POSSIBLE_LEAK':
        return {
          title: 'Water Leak Detected in Your Pipeline',
          subtitle: `${telemetry.inlet_flow.toFixed(
            1
          )} L/min is entering while ${telemetry.outlet_flow.toFixed(
            1
          )} L/min is leaving (${telemetry.flow_difference.toFixed(
            1
          )} L/min unaccounted). Total water leaked so far: ${telemetry.estimated_water_loss.toFixed(
            2
          )} L. Please inspect taps and pipe joints.`,
          cardClass: 'border-[#B45309] bg-[#FEF3C7] text-[#78350F]',
          badgeClass: 'bg-[#D97706] text-white',
          badgeText: 'LEAK DETECTED',
          Icon: AlertTriangle,
        };
      case 'SUSPECTED_BURST':
        return {
          title: 'Critical Pipe Burst Alert — Automatic Shut-Off Sent',
          subtitle: `Severe imbalance detected (${telemetry.inlet_flow.toFixed(
            1
          )} L/min in vs ${telemetry.outlet_flow.toFixed(
            1
          )} L/min out). An automatic close command was sent to the main valve. Keep clear of wet electrical outlets and contact a plumber immediately.`,
          cardClass: 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]',
          badgeClass: 'bg-[#D92D20] text-white',
          badgeText: 'CRITICAL BURST',
          Icon: ShieldAlert,
        };
      case 'SENSOR_FAULT':
        return {
          title: 'Water Flow Sensor Disconnected',
          subtitle:
            'One or more water flow sensors stopped sending valid readings. Leak detection accuracy is reduced until the sensor connection is checked.',
          cardClass: 'border-[#B45309] bg-[#FEF3C7] text-[#78350F]',
          badgeClass: 'bg-[#92400E] text-[#FEF3C7]',
          badgeText: 'SENSOR CHECK',
          Icon: Wrench,
        };
      case 'COMM_FAILURE':
        return {
          title: 'Device Connection Lost — Local Protection Active',
          subtitle:
            'Your FlowBalance monitor is offline, but local automatic burst protection remains active on the ESP32 controller.',
          cardClass: 'border-[#475569] bg-[#E2E8F0] text-[#1E293B]',
          badgeClass: 'bg-[#334155] text-white',
          badgeText: 'OFFLINE',
          Icon: WifiOff,
        };
    }
  })();

  const StatusIcon = statusMeta.Icon;

  const handleSaveThresholds = async (e: React.FormEvent) => {
    e.preventDefault();
    if (warnThreshold <= 0 || burstThreshold <= 0) {
      setThresholdErr('Thresholds must be greater than 0 L/min.');
      return;
    }
    if (warnThreshold >= burstThreshold) {
      setThresholdErr('Leak alert threshold must be lower than Major Burst threshold.');
      return;
    }
    if (autoShutOffLeakLitres <= 0) {
      setThresholdErr('Auto shut-off leak volume limit must be greater than 0 L.');
      return;
    }
    setThresholdErr(null);
    await saveSettings({
      ...settings,
      leakWarningThresholdLpm: Number(warnThreshold),
      criticalBurstThresholdLpm: Number(burstThreshold),
      persistenceDurationSec: Number(persistSec),
      autoShutOffEnabled,
      autoShutOffLeakLitres: Number(autoShutOffLeakLitres),
      soundAlertsEnabled: soundEnabled,
    });
  };

  const handleSaveContacts = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveContacts(draftContacts);
    setEditingContacts(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#2A4D1E] via-[#24431A] to-[#1D3514] pb-24 text-[#2A1D12]">
      {/* Clash of Clans Wood & Gold App Header */}
      <header className="sticky top-0 z-30 border-b-4 border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] px-4 py-3 text-[#FBF3DF] shadow-lg">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#F5C542] bg-gradient-to-b from-[#2997FF] to-[#125EAB] text-white shadow-game-sm">
              <Droplets className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-sm font-bold tracking-wide text-[#F5C542] sm:text-base">
                  FLOWBALANCE
                </span>
                <span className="rounded-full border border-[#F5C542]/50 bg-[#2E1C0D] px-2 py-0.5 font-mono text-[9px] font-bold text-[#F5C542]">
                  TH {townHallLevel}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 font-mono text-[9px] font-bold ${
                    mode === 'DEMO'
                      ? 'bg-[#6D28D9] text-white'
                      : 'bg-[#166534] text-white'
                  }`}
                >
                  {mode}
                </span>
              </div>
              <p className="text-[10px] text-[#EFE0BC]">Defend Every Drop • {settings.buildingName}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {canInstallApp && !isStandalone && (
              <button
                type="button"
                onClick={promptInstallApp}
                className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-2.5 py-1.5 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Install App</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#2E1C0D] px-2.5 py-1.5 text-xs font-semibold text-[#FBF3DF] hover:bg-[#4E331B]"
              title="Account Sign In"
            >
              <LogIn className="h-3.5 w-3.5 text-[#F5C542]" />
              <span className="hidden sm:inline">
                {currentUser ? currentUser.username : 'Sign In'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setAppViewMode('PRO')}
              className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#4E331B] px-2.5 py-1.5 font-display text-xs font-bold text-[#F5C542] shadow-game-sm hover:bg-[#634022]"
              title="Open Pipeline Kingdom Village View"
            >
              <Castle className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Village Map</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Shell */}
      <main className="mx-auto max-w-3xl space-y-4 px-3.5 pt-4 sm:px-4">
        {/* Live ESP32 Detection Banner when in DEMO mode */}
        {mode === 'DEMO' && liveEspDetected && (
          <div className="kingdom-card flex flex-col justify-between gap-3 border-[#166534] bg-[#DCFCE7] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <Activity className="mt-0.5 h-5 w-5 shrink-0 text-[#166534]" />
              <div>
                <p className="font-display text-sm font-bold text-[#14532D]">
                  Live ESP32 Sensor Data Detected ({liveEspDetected.device_id})
                </p>
                <p className="text-xs text-[#166534]">
                  Receiving {liveEspDetected.inlet_flow.toFixed(1)} / {liveEspDetected.outlet_flow.toFixed(1)} L/min over Wi-Fi. Switch from DEMO to LIVE mode to see your real hardware readings.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setMode('LIVE')}
              className="shrink-0 rounded-xl border-2 border-[#14532D] bg-[#166534] px-4 py-2 font-display text-xs font-bold text-white shadow-game-sm hover:bg-[#15803D]"
            >
              Switch to LIVE
            </button>
          </div>
        )}

        {/* Notification Permission Banner */}
        {notificationPermission !== 'granted' && notificationPermission !== 'unsupported' && (
          <div className="kingdom-card flex flex-col justify-between gap-3 border-[#F5C542] bg-[#FEF3C7] p-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-[#B45309]" />
              <div>
                <p className="font-display text-sm font-bold text-[#2A1D12]">
                  Enable Instant Leak Alerts
                </p>
                <p className="text-xs text-[#634A32]">
                  Receive an immediate notification on this device whenever a leak or burst is
                  detected.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={enableNotifications}
              className="shrink-0 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
            >
              Enable Alerts
            </button>
          </div>
        )}

        {/* TAB 1: LIVE HOME */}
        {consumerTab === 'home' && (
          <div className="space-y-4">
            {/* Hero Status Card */}
            <div className={`rounded-2xl border-4 p-5 shadow-game ${statusMeta.cardClass}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-xl border border-black/15 bg-white/85 p-2.5 shadow-sm">
                    <StatusIcon className="h-6 w-6" />
                  </div>
                  <div>
                    <span
                      className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.badgeText}
                    </span>
                    <h1 className="mt-1.5 font-display text-lg font-bold">{statusMeta.title}</h1>
                    <p className="mt-0.5 text-xs leading-relaxed opacity-95">
                      {statusMeta.subtitle}
                    </p>
                  </div>
                </div>
                {telemetry.simulated && (
                  <span className="shrink-0 rounded-full bg-[#6D28D9] px-2 py-0.5 font-mono text-[9px] font-bold text-white">
                    SIMULATED
                  </span>
                )}
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-black/15 pt-3 text-xs font-semibold">
                <div className="flex flex-wrap items-center gap-3">
                  <span>
                    Defense Valve:{' '}
                    <strong className="font-mono">
                      {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED'
                        ? 'CLOSE SENT (Unverified)'
                        : 'OPEN'}
                    </strong>
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      settings.autoShutOffEnabled
                        ? 'bg-[#166534] text-white'
                        : 'bg-[#475569] text-white'
                    }`}
                  >
                    Auto Shut-Off: {settings.autoShutOffEnabled ? 'ARMED' : 'OFF'}
                  </span>
                </div>
                <span className="font-mono text-[11px] opacity-85">
                  Updated {formatTimeShort(telemetry.timestamp)}
                </span>
              </div>
            </div>

            {/* Inline Active Alert Messages right on Home */}
            {activeAlerts.length > 0 && (
              <div className="space-y-2.5">
                {activeAlerts.slice(0, 2).map((alert) => (
                  <div
                    key={alert.id}
                    className={`rounded-2xl border-2 p-4 shadow-game-sm ${
                      alert.severity === 'CRITICAL'
                        ? 'border-[#991B1B] bg-[#FEE2E2] text-[#7F1D1D]'
                        : 'border-[#D97706] bg-[#FEF3C7] text-[#78350F]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-display text-sm font-bold">
                        {getProperAlertTitle(alert.category)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => acknowledgeAlert(alert.id)}
                          className="rounded-lg border border-[#7D5128] bg-[#F5C542] px-2.5 py-1 text-[11px] font-bold text-[#2A1D12]"
                        >
                          Acknowledge
                        </button>
                        <button
                          type="button"
                          onClick={() => setConsumerTab('alerts')}
                          className="rounded-lg border border-black/20 bg-white/80 px-2.5 py-1 text-[11px] font-bold text-[#2A1D12]"
                        >
                          View All
                        </button>
                      </div>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed">{alert.recommended_action}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Live Flow & Total Water Leaked Grid */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="kingdom-card p-3.5">
                <p className="text-[11px] font-bold text-[#634A32]">Water Entering</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#125EAB]">
                  {telemetry.sensor_inlet_status === 'DISCONNECTED'
                    ? '--'
                    : telemetry.inlet_flow.toFixed(1)}
                  <span className="ml-1 text-xs font-normal text-[#634A32]">L/m</span>
                </p>
              </div>
              <div className="kingdom-card p-3.5">
                <p className="text-[11px] font-bold text-[#634A32]">Water Leaving</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#166534]">
                  {telemetry.sensor_outlet_status === 'DISCONNECTED'
                    ? '--'
                    : telemetry.outlet_flow.toFixed(1)}
                  <span className="ml-1 text-xs font-normal text-[#634A32]">L/m</span>
                </p>
              </div>
              <div className="kingdom-card p-3.5">
                <p className="text-[11px] font-bold text-[#634A32]">Flow Difference</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#B45309]">
                  {telemetry.system_status === 'SENSOR_FAULT'
                    ? 'ERR'
                    : telemetry.flow_difference.toFixed(1)}
                  {telemetry.system_status !== 'SENSOR_FAULT' && (
                    <span className="ml-1 text-xs font-normal text-[#634A32]">L/m</span>
                  )}
                </p>
              </div>
              <div className="kingdom-card border-[#D97706] bg-[#FEF3C7] p-3.5">
                <p className="text-[11px] font-bold text-[#92400E]">Total Water Leaked</p>
                <p className="mt-1 font-mono text-xl font-bold tabular-nums text-[#B91C1C]">
                  {telemetry.estimated_water_loss.toFixed(2)}
                  <span className="ml-1 text-xs font-normal text-[#78350F]">L</span>
                </p>
              </div>
            </div>

            {/* Live Flow Chart */}
            <div className="kingdom-card p-4">
              <div className="mb-2 flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                    Live Pipeline Flow Stream
                  </h2>
                  <p className="text-[11px] text-[#634A32]">
                    Real-time inlet vs outlet comparison (Zone A)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={sendTestNotification}
                  className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-2.5 py-1 text-[11px] font-bold text-[#2A1D12] hover:bg-[#F5C542]"
                >
                  <Bell className="h-3 w-3 text-[#B45309]" />
                  Test Alert
                </button>
              </div>

              <div className="h-52 w-full rounded-xl border border-[#D9C08C] bg-white/80 p-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                    <CartesianGrid stroke="#E2D2AF" strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="time" tick={{ fill: '#634A32', fontSize: 10 }} minTickGap={20} />
                    <YAxis tick={{ fill: '#634A32', fontSize: 10 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FBF3DF',
                        borderColor: '#7D5128',
                        color: '#2A1D12',
                        fontSize: '11px',
                        borderRadius: '10px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="inlet"
                      name="Entering (L/m)"
                      stroke="#125EAB"
                      fill="#93C5FD"
                      fillOpacity={0.45}
                      strokeWidth={2.5}
                      isAnimationActive={false}
                    />
                    <Area
                      type="monotone"
                      dataKey="outlet"
                      name="Leaving (L/m)"
                      stroke="#166534"
                      fill="#86EFAC"
                      fillOpacity={0.35}
                      strokeWidth={2.5}
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Mode Switcher & Demo Raid Tester */}
            <div className="kingdom-card p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                    Connection Mode &amp; Leak Simulator
                  </h2>
                  <p className="text-[11px] text-[#634A32]">
                    Use LIVE when your ESP32 hardware is connected, or test leak alerts in DEMO.
                  </p>
                </div>
                <div className="flex rounded-xl border-2 border-[#7D5128] bg-[#2E1C0D] p-0.5">
                  <button
                    type="button"
                    onClick={() => setMode('DEMO')}
                    className={`rounded-lg px-3 py-1 font-mono text-xs font-bold ${
                      mode === 'DEMO' ? 'bg-[#F5C542] text-[#2A1D12]' : 'text-[#D9C08C]'
                    }`}
                  >
                    DEMO
                  </button>
                  <button
                    type="button"
                    onClick={() => setMode('LIVE')}
                    className={`rounded-lg px-3 py-1 font-mono text-xs font-bold ${
                      mode === 'LIVE' ? 'bg-[#22C55E] text-[#052E16]' : 'text-[#D9C08C]'
                    }`}
                  >
                    LIVE
                  </button>
                </div>
              </div>

              {mode === 'DEMO' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {[
                    { id: 'NORMAL' as const, label: 'Peaceful Flow' },
                    { id: 'POSSIBLE_LEAK' as const, label: 'Simulate Leak' },
                    { id: 'SUSPECTED_BURST' as const, label: 'Simulate Burst' },
                    { id: 'SENSOR_FAULT' as const, label: 'Sensor Fault' },
                    { id: 'WIFI_DISCONNECTED' as const, label: 'Wi-Fi Offline' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => triggerDemoScenario(s.id)}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold transition ${
                        demoScenario === s.id
                          ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12] shadow-game-sm'
                          : 'border-[#D9C08C] bg-[#EFE0BC] text-[#2A1D12] hover:border-[#7D5128]'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={resetDemo}
                    className="inline-flex items-center gap-1 rounded-xl border-2 border-[#7D5128] bg-[#4E331B] px-3 py-1.5 text-xs font-bold text-[#F5C542]"
                  >
                    <RotateCcw className="h-3 w-3" /> Reset
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: DEFENSE VALVE CONTROL */}
        {consumerTab === 'valve' && (
          <div className="space-y-4">
            <div className="kingdom-card p-5">
              <div className="flex items-center justify-between border-b border-[#D9C08C] pb-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#7D5128] bg-[#4E331B] text-[#F5C542]">
                    <Shield className="h-5 w-5" />
                  </div>
                  <div>
                    <h1 className="font-display text-base font-bold text-[#2A1D12]">
                      Main Water Shut-Off Valve
                    </h1>
                    <p className="text-xs text-[#634A32]">
                      12V Solenoid Defense Gate •{' '}
                      {mode === 'DEMO' ? 'Demo Simulation Mode' : 'Live Hardware Mode'}
                    </p>
                  </div>
                </div>
                <span
                  className={`rounded-full px-3 py-1 font-mono text-xs font-bold ${
                    telemetry.valve_command === 'CLOSE_COMMAND_ISSUED'
                      ? 'bg-[#D92D20] text-white'
                      : 'bg-[#166534] text-white'
                  }`}
                >
                  {telemetry.valve_command === 'CLOSE_COMMAND_ISSUED' ? 'CLOSE SENT' : 'OPEN'}
                </span>
              </div>

              <div className="mt-4 rounded-xl border-2 border-[#D97706] bg-[#FEF3C7] p-3.5 text-xs text-[#78350F]">
                <p className="font-bold">Physical Position: NOT VERIFIED</p>
                <p className="mt-0.5">
                  This valve has no position feedback sensor. Always check a tap or visible pipe to
                  confirm water actually stopped flowing.
                </p>
              </div>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() =>
                    issueValveCommand(
                      'CLOSE_COMMAND_ISSUED',
                      'User requested water shut-off from FlowBalance app'
                    )
                  }
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#7F1D1D] bg-[#D92D20] px-5 py-4 font-display text-sm font-bold text-white shadow-game-sm hover:bg-[#B91C1C]"
                >
                  <Lock className="h-5 w-5" />
                  Turn Off Water (Close Valve)
                </button>

                <button
                  type="button"
                  onClick={() => setReopenModalOpen(true)}
                  className="flex items-center justify-center gap-2 rounded-2xl border-2 border-[#14532D] bg-[#166534] px-5 py-4 font-display text-sm font-bold text-white shadow-game-sm hover:bg-[#15803D]"
                >
                  <Unlock className="h-5 w-5" />
                  Turn Water On (Open Valve)
                </button>
              </div>

              <p className="mt-4 text-xs text-[#634A32]">
                Last command: {formatDateTime(telemetry.valve_command_timestamp)} —{' '}
                {telemetry.valve_reason}
              </p>
            </div>

            <div className="kingdom-card p-4 text-xs text-[#2A1D12]">
              <div className="flex items-start gap-2.5">
                <Power className="mt-0.5 h-4 w-4 shrink-0 text-[#166534]" />
                <div>
                  <strong>App &amp; Local Auto Shut-Off:</strong>{' '}
                  {settings.autoShutOffEnabled ? (
                    <span>
                      Enabled — FlowBalance automatically commands valve closure when leak rate reaches{' '}
                      <strong className="font-mono">{settings.leakWarningThresholdLpm.toFixed(1)} L/min</strong>{' '}
                      or total leaked reaches{' '}
                      <strong className="font-mono">{settings.autoShutOffLeakLitres.toFixed(1)} L</strong>,
                      and raises a critical alert. Local ESP32 burst protection also stays active offline.
                    </span>
                  ) : (
                    <span>
                      App auto shut-off is currently paused (local ESP32 burst protection remains active offline). You can re-enable it in the Thresholds tab.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: THRESHOLD SETTINGS */}
        {consumerTab === 'thresholds' && (
          <form onSubmit={handleSaveThresholds} className="kingdom-card space-y-4 p-5">
            <div>
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Leak Sensitivity &amp; Thresholds
              </h1>
              <p className="text-xs text-[#634A32]">
                Adjust how much water imbalance triggers leak warnings or major burst alerts.
              </p>
            </div>

            {thresholdErr && (
              <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs font-semibold text-[#7F1D1D]">
                {thresholdErr}
              </div>
            )}

            <div className="space-y-4">
              <div className="kingdom-inset p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2A1D12]">
                    Small Leak Alert Threshold
                  </label>
                  <span className="font-mono text-sm font-bold text-[#B45309]">
                    {warnThreshold.toFixed(1)} L/min
                  </span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="5.0"
                  step="0.1"
                  value={warnThreshold}
                  onChange={(e) => setWarnThreshold(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D97706]"
                />
                <p className="mt-1 text-[11px] text-[#634A32]">
                  Sends a leak warning when water entering exceeds water leaving by this amount.
                </p>
              </div>

              <div className="kingdom-inset p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2A1D12]">
                    Major Burst Alert Threshold
                  </label>
                  <span className="font-mono text-sm font-bold text-[#D92D20]">
                    {burstThreshold.toFixed(1)} L/min
                  </span>
                </div>
                <input
                  type="range"
                  min="3.0"
                  max="20.0"
                  step="0.5"
                  value={burstThreshold}
                  onChange={(e) => setBurstThreshold(Number(e.target.value))}
                  className="mt-2 w-full accent-[#D92D20]"
                />
                <p className="mt-1 text-[11px] text-[#634A32]">
                  Triggers a critical burst alarm when water loss exceeds this threshold.
                </p>
              </div>

              <div className="kingdom-inset p-4">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-[#2A1D12]">
                    Delay Before Alert (Ignore Brief Taps)
                  </label>
                  <span className="font-mono text-sm font-bold text-[#125EAB]">{persistSec} sec</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="30"
                  step="1"
                  value={persistSec}
                  onChange={(e) => setPersistSec(Number(e.target.value))}
                  className="mt-2 w-full accent-[#125EAB]"
                />
              </div>

              <div className="rounded-xl border-2 border-[#7D5128] bg-[#EFE0BC] p-4 space-y-3">
                <label className="flex cursor-pointer items-center justify-between gap-3">
                  <div>
                    <span className="block text-xs font-bold text-[#2A1D12]">
                      Auto Turn Off Valve When Leak Exceeds Threshold
                    </span>
                    <span className="mt-0.5 block text-[11px] text-[#634A32]">
                      Automatically issues a valve CLOSE command and sends a critical alert as soon as leak rate or total leaked passes your limit.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={autoShutOffEnabled}
                    onChange={(e) => setAutoShutOffEnabled(e.target.checked)}
                    className="h-5 w-5 shrink-0 accent-[#166534]"
                  />
                </label>

                <div className="border-t border-[#D9C08C] pt-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#2A1D12]">
                      Max Total Water Leaked Before Auto Shut-Off
                    </label>
                    <span className="font-mono text-sm font-bold text-[#B91C1C]">
                      {autoShutOffLeakLitres.toFixed(1)} L
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="25.0"
                    step="0.5"
                    value={autoShutOffLeakLitres}
                    onChange={(e) => setAutoShutOffLeakLitres(Number(e.target.value))}
                    disabled={!autoShutOffEnabled}
                    className="mt-2 w-full accent-[#D92D20] disabled:opacity-50"
                  />
                  <p className="mt-1 text-[11px] text-[#634A32]">
                    Also auto-closes immediately whenever leak rate stays above{' '}
                    {warnThreshold.toFixed(1)} L/min for {persistSec} sec.
                  </p>
                </div>
              </div>

              <label className="kingdom-inset flex cursor-pointer items-center justify-between p-4">
                <span className="text-xs font-bold text-[#2A1D12]">Play Alert Sound Chime</span>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={(e) => setSoundEnabled(e.target.checked)}
                  className="h-4 w-4 accent-[#7D5128]"
                />
              </label>
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#7D5128] bg-[#F5C542] px-5 py-3.5 font-display text-sm font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
            >
              <Save className="h-4 w-4" />
              Save Threshold Settings
            </button>
          </form>
        )}

        {/* TAB 4: PROPER ALERT MESSAGES & EMERGENCY CONTACTS */}
        {consumerTab === 'alerts' && (
          <div className="space-y-4">
            <div className="kingdom-card p-4">
              <div className="flex items-center justify-between">
                <h1 className="font-display text-base font-bold text-[#2A1D12]">
                  Pipeline Alert Log ({activeAlerts.length} Active)
                </h1>
                <span className="font-mono text-xs font-bold text-[#B91C1C]">
                  Total Leaked: {telemetry.estimated_water_loss.toFixed(2)} L
                </span>
              </div>

              {alerts.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#634A32]">
                  Your pipeline is peaceful — no leaks or alerts have been recorded.
                </p>
              ) : (
                <div className="mt-3 space-y-3">
                  {alerts.map((a) => (
                    <div
                      key={a.id}
                      className={`rounded-xl border-2 p-3.5 text-xs ${
                        a.severity === 'CRITICAL'
                          ? 'border-[#991B1B] bg-[#FEE2E2]'
                          : 'border-[#D97706] bg-[#FEF3C7]'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-display text-sm font-bold text-[#2A1D12]">
                          {getProperAlertTitle(a.category)}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                            a.status === 'ACTIVE'
                              ? 'bg-[#D92D20] text-white'
                              : a.status === 'ACKNOWLEDGED'
                              ? 'bg-[#F5C542] text-[#2A1D12]'
                              : 'bg-[#166534] text-white'
                          }`}
                        >
                          {a.status}
                        </span>
                      </div>

                      <p className="mt-1.5 leading-relaxed text-[#2A1D12]">
                        {a.recommended_action}
                      </p>

                      <p className="mt-1.5 font-mono text-[10px] text-[#634A32]">
                        {formatDateTime(a.timestamp)} • Entering: {a.inlet_flow.toFixed(1)} L/m •
                        Leaving: {a.outlet_flow.toFixed(1)} L/m • Total Water Leaked:{' '}
                        {a.estimated_water_loss.toFixed(2)} L
                      </p>

                      {a.status !== 'RESOLVED' && (
                        <div className="mt-2.5 flex gap-2">
                          {a.status === 'ACTIVE' && (
                            <button
                              type="button"
                              onClick={() => acknowledgeAlert(a.id)}
                              className="inline-flex items-center gap-1 rounded-xl border border-[#7D5128] bg-[#F5C542] px-3 py-1 font-bold text-[#2A1D12]"
                            >
                              <Check className="h-3 w-3" /> Acknowledge
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => resolveAlert(a.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#166534] px-3 py-1 font-bold text-white"
                          >
                            <CheckCheck className="h-3 w-3" /> Mark Resolved
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Emergency Contacts */}
            <div className="kingdom-card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-sm font-bold text-[#2A1D12]">
                    Emergency Plumber &amp; Contacts
                  </h2>
                  <p className="text-[11px] text-[#634A32]">
                    Enter your trusted plumber or building manager phone numbers.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingContacts((v) => !v)}
                  className="rounded-xl border border-[#7D5128] bg-[#EFE0BC] px-3 py-1 text-xs font-bold text-[#2A1D12]"
                >
                  {editingContacts ? 'Cancel' : 'Edit'}
                </button>
              </div>

              {editingContacts ? (
                <form onSubmit={handleSaveContacts} className="mt-3 space-y-2.5">
                  {draftContacts.slice(0, 3).map((c) => (
                    <div key={c.id} className="kingdom-inset p-3 text-xs">
                      <p className="font-bold text-[#2A1D12]">{c.role}</p>
                      <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <input
                          type="text"
                          placeholder="Name"
                          value={c.name}
                          onChange={(e) =>
                            setDraftContacts((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, name: e.target.value } : x))
                            )
                          }
                          className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5"
                        />
                        <input
                          type="tel"
                          placeholder="Phone number"
                          value={c.phone}
                          onChange={(e) =>
                            setDraftContacts((prev) =>
                              prev.map((x) => (x.id === c.id ? { ...x, phone: e.target.value } : x))
                            )
                          }
                          className="rounded-lg border border-[#7D5128] bg-white px-2.5 py-1.5"
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="submit"
                    className="w-full rounded-xl border-2 border-[#7D5128] bg-[#F5C542] py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm"
                  >
                    Save Contacts
                  </button>
                </form>
              ) : (
                <div className="mt-3 space-y-2">
                  {contacts.filter((c) => c.name.trim() && c.phone.trim()).length === 0 ? (
                    <p className="text-xs text-[#634A32]">
                      No contacts saved yet. Tap Edit to add your plumber or building manager.
                    </p>
                  ) : (
                    contacts
                      .filter((c) => c.name.trim() && c.phone.trim())
                      .map((c) => (
                        <a
                          key={c.id}
                          href={`tel:${c.phone.replace(/\s+/g, '')}`}
                          className="flex items-center justify-between rounded-xl border-2 border-[#166534] bg-[#DCFCE7] px-3.5 py-2.5 text-xs font-bold text-[#14532D]"
                        >
                          <span>
                            {c.name} ({c.role}) — {c.phone}
                          </span>
                          <Phone className="h-4 w-4 text-[#166534]" />
                        </a>
                      ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Clash of Clans Wood & Gold Bottom App Tab Bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t-4 border-[#7D5128] bg-gradient-to-b from-[#5A3B1F] to-[#3B2411] text-[#EFE0BC] shadow-2xl">
        <div className="mx-auto grid max-w-3xl grid-cols-4">
          {(
            [
              { id: 'home', label: 'Live', icon: Activity },
              { id: 'valve', label: 'Valve', icon: Lock },
              { id: 'thresholds', label: 'Thresholds', icon: Sliders },
              {
                id: 'alerts',
                label: 'Alerts',
                icon: Swords,
                badge: activeAlerts.length > 0 ? activeAlerts.length : undefined,
              },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = consumerTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setConsumerTab(item.id)}
                className={`relative flex flex-col items-center justify-center py-2.5 font-display text-[11px] font-bold transition ${
                  active ? 'bg-[#2E1C0D] text-[#F5C542]' : 'text-[#EFE0BC] hover:text-white'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span className="mt-0.5">{item.label}</span>
                {'badge' in item && item.badge !== undefined && (
                  <span className="absolute right-1/4 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full border border-white bg-[#D92D20] px-1 font-mono text-[9px] font-bold text-white">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
