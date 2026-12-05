import React, { useState } from 'react';
import { ArrowRight, Radio, Save, ShieldAlert, Sliders } from 'lucide-react';
import { useFlowBalance } from '../context/FlowBalanceContext';
import { SystemSettings } from '../types/flowbalance';

export const SettingsPage: React.FC = () => {
  const { settings, saveSettings, mode, setMode, mqttStatus, telemetry, openEmergencyCentre } =
    useFlowBalance();

  const [form, setForm] = useState<SystemSettings>(settings);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.buildingName.trim() || !form.deviceName.trim()) {
      setError('Facility / Kingdom name and Device ID cannot be empty.');
      return;
    }
    if (form.inletCalibrationFactor <= 0 || form.outletCalibrationFactor <= 0) {
      setError('YF-S201 calibration factors must be greater than zero.');
      return;
    }
    if (form.leakWarningThresholdLpm >= form.criticalBurstThresholdLpm) {
      setError('Leak warning threshold must be lower than critical burst threshold.');
      return;
    }
    setError(null);
    await saveSettings(form);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <form onSubmit={handleSubmit} className="kingdom-card space-y-5 p-5 xl:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#D9C08C] pb-3.5">
            <div>
              <h1 className="font-display text-base font-bold text-[#2A1D12]">
                Kingdom &amp; Sensor Configuration
              </h1>
              <p className="text-xs text-[#634A32]">
                Configure facility identity, YF-S201 calibration constants, thresholds, and motion
                accessibility
              </p>
            </div>
            <Sliders className="h-4 w-4 text-[#7D5128]" />
          </div>

          {error && (
            <div className="rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-3 text-xs text-[#7F1D1D]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Facility / Kingdom Name
              </label>
              <input
                type="text"
                value={form.buildingName}
                onChange={(e) => setForm({ ...form, buildingName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">ESP32 Device ID</label>
              <input
                type="text"
                value={form.deviceName}
                onChange={(e) => setForm({ ...form, deviceName: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Inlet YF-S201 Calibration Factor{' '}
                <span className="font-mono text-[10px] text-[#125EAB]">(Configurable)</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={form.inletCalibrationFactor}
                onChange={(e) =>
                  setForm({ ...form, inletCalibrationFactor: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Outlet YF-S201 Calibration Factor{' '}
                <span className="font-mono text-[10px] text-[#125EAB]">(Configurable)</span>
              </label>
              <input
                type="number"
                step="0.1"
                value={form.outletCalibrationFactor}
                onChange={(e) =>
                  setForm({ ...form, outletCalibrationFactor: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Leak Warning Threshold (L/min)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.leakWarningThresholdLpm}
                onChange={(e) =>
                  setForm({ ...form, leakWarningThresholdLpm: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Critical Imbalance Threshold (L/min)
              </label>
              <input
                type="number"
                step="0.1"
                value={form.criticalBurstThresholdLpm}
                onChange={(e) =>
                  setForm({ ...form, criticalBurstThresholdLpm: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">
                Persistence Duration (seconds)
              </label>
              <input
                type="number"
                min="1"
                max="120"
                value={form.persistenceDurationSec}
                onChange={(e) =>
                  setForm({ ...form, persistenceDurationSec: Number(e.target.value) })
                }
                className="mt-1.5 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 font-mono text-xs text-[#2A1D12] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#2A1D12]">Operating Mode</label>
              <div className="mt-1.5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setMode('DEMO')}
                  className={`flex-1 rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold ${
                    mode === 'DEMO'
                      ? 'border-[#7D5128] bg-[#F5C542] text-[#2A1D12]'
                      : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32]'
                  }`}
                >
                  DEMO MODE
                </button>
                <button
                  type="button"
                  onClick={() => setMode('LIVE')}
                  className={`flex-1 rounded-xl border-2 px-3 py-2 font-mono text-xs font-bold ${
                    mode === 'LIVE'
                      ? 'border-[#14532D] bg-[#22C55E] text-[#052E16]'
                      : 'border-[#D9C08C] bg-[#EFE0BC] text-[#634A32]'
                  }`}
                >
                  LIVE ESP32
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-2 border-t border-[#D9C08C] pt-4 text-xs">
            <p className="font-bold text-[#2A1D12]">Preferences &amp; Accessibility</p>
            <label className="flex cursor-pointer items-center gap-2.5 text-[#2A1D12]">
              <input
                type="checkbox"
                checked={form.soundAlertsEnabled}
                onChange={(e) => setForm({ ...form, soundAlertsEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#7D5128]"
              />
              Enable toast &amp; visual raid notifications
            </label>
            <label className="flex cursor-pointer items-center gap-2.5 text-[#2A1D12]">
              <input
                type="checkbox"
                checked={form.reducedMotion}
                onChange={(e) => setForm({ ...form, reducedMotion: e.target.checked })}
                className="h-4 w-4 accent-[#7D5128]"
              />
              Reduce village water &amp; pulse animations (Reduced Motion mode)
            </label>
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-[#F59E0B] bg-[#FEF3C7] p-3 text-xs text-[#78350F]">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#D97706]" />
            <span>
              <strong>Safety Isolation Boundary:</strong> Changing thresholds in this UI does not
              override the ESP32&apos;s compiled fail-safe burst thresholds unless explicitly synced
              via validated device configuration.
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              onClick={openEmergencyCentre}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#125EAB] hover:underline"
            >
              Configure Emergency Contacts &amp; Response Guides
              <ArrowRight className="h-3.5 w-3.5" />
            </button>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] px-4 py-2 font-display text-xs font-bold text-[#2A1D12] shadow-game-sm hover:bg-[#ffd666]"
            >
              <Save className="h-3.5 w-3.5" />
              Save Settings
            </button>
          </div>
        </form>

        {/* MQTT Architecture Card */}
        <div className="kingdom-card space-y-4 p-5">
          <div className="flex items-center gap-2 border-b border-[#D9C08C] pb-3">
            <Radio className="h-4 w-4 text-[#166534]" />
            <h2 className="font-display text-xs font-bold uppercase tracking-wider text-[#2A1D12]">
              ESP32 MQTT Integration
            </h2>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#634A32]">Transport Mode</span>
              <span className="font-mono font-bold text-[#2A1D12]">
                {mqttStatus.enabled
                  ? 'External MQTT'
                  : !telemetry.simulated && !telemetry.stale
                  ? 'Direct Wi-Fi HTTP Sync'
                  : 'Standby / Direct HTTP Ready'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#634A32]">Endpoint</span>
              <span className="font-mono font-semibold text-[#125EAB]">
                {mqttStatus.enabled ? mqttStatus.brokerUrl : 'POST /api/esp32/sync'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#634A32]">Connection</span>
              <span className="font-mono font-bold text-[#2A1D12]">
                {mqttStatus.connected || (!telemetry.simulated && !telemetry.stale)
                  ? 'CONNECTED'
                  : 'STANDBY'}
              </span>
            </div>
          </div>

          <div className="kingdom-inset p-3 font-mono text-[11px] text-[#2A1D12]">
            <p className="mb-1.5 text-[10px] font-bold uppercase text-[#7D5128]">
              Expected MQTT Topics
            </p>
            <p>flowbalance/device01/telemetry</p>
            <p>flowbalance/device01/status</p>
            <p>flowbalance/device01/alerts</p>
            <p>flowbalance/device01/commands</p>
          </div>

          <div className="kingdom-inset p-3 text-[11px] text-[#634A32]">
            <p className="font-bold text-[#2A1D12]">Credential Security</p>
            <p className="mt-1">
              MQTT broker usernames and passwords are never exposed in frontend code; they live
              exclusively in server <span className="font-mono font-bold text-[#2A1D12]">.env</span>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
