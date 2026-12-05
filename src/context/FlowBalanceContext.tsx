import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import {
  Achievement,
  AlertCategory,
  AlertIncident,
  AlertSeverity,
  AlertStatus,
  BattleLogEntry,
  DemoScenario,
  EmergencyContact,
  FaultTarget,
  LossEventRecord,
  MaintenanceLogEntry,
  MqttStatus,
  NavSection,
  OperatingMode,
  SystemSettings,
  TelemetryFrame,
  ToastItem,
  ValveCommandState,
  VillageBuildingId,
} from '../types/flowbalance';
import { ClientMockEngine } from '../services/clientMockEngine';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_MAINTENANCE_LOGS,
  INITIAL_SIMULATED_LOSS_EVENTS,
} from '../data/hardwareInventory';
import {
  getNotificationPermission,
  NotificationPermState,
  registerServiceWorker,
  requestNotificationPermission,
  sendLeakSystemNotification,
} from '../services/notificationService';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export type AppViewMode = 'CONSUMER' | 'PRO';
export type ConsumerTab = 'home' | 'valve' | 'thresholds' | 'alerts';

const STORAGE_CONTACTS_KEY = 'flowbalance_emergency_contacts_v1';
const STORAGE_SETTINGS_KEY = 'flowbalance_settings_v2';
const STORAGE_MAINTENANCE_KEY = 'flowbalance_maintenance_logs_v1';
const STORAGE_TH_LEVEL_KEY = 'flowbalance_town_hall_level_v1';
const STORAGE_AUTH_TOKEN_KEY = 'flowbalance_auth_token_v1';

export interface AuthUser {
  id: string;
  username: string;
  email: string;
  role: 'ADMIN' | 'OPERATOR';
}

const DEFAULT_CONTACTS: EmergencyContact[] = [
  { id: 'c-maint', role: 'Building Maintenance Contact', name: '', phone: '', email: '', priority: 'PRIMARY' },
  { id: 'c-mgr', role: 'Building Manager', name: '', phone: '', email: '', priority: 'SECONDARY' },
  { id: 'c-plumber', role: 'Preferred Plumber', name: '', phone: '', email: '', priority: 'PRIMARY' },
  { id: 'c-elec', role: 'Emergency Electrician', name: '', phone: '', email: '', priority: 'SECONDARY' },
  { id: 'c-backup', role: 'Backup Maintenance Contact', name: '', phone: '', email: '', priority: 'SECONDARY' },
];

const DEFAULT_SETTINGS: SystemSettings = {
  buildingName: 'Pipeline Kingdom Keep',
  deviceName: 'FLOWBALANCE_01',
  inletCalibrationFactor: 7.5,
  outletCalibrationFactor: 7.5,
  leakWarningThresholdLpm: 1.5,
  criticalBurstThresholdLpm: 6.0,
  persistenceDurationSec: 5,
  autoShutOffEnabled: true,
  autoShutOffLeakLitres: 2.0,
  soundAlertsEnabled: true,
  desktopNotificationsEnabled: false,
  reducedMotion: false,
};

interface FlowBalanceContextValue {
  activeNav: NavSection;
  setActiveNav: (section: NavSection) => void;
  alertsSubTab: 'raids' | 'emergency';
  setAlertsSubTab: (tab: 'raids' | 'emergency') => void;
  openEmergencyCentre: () => void;
  selectedBuilding: VillageBuildingId | null;
  setSelectedBuilding: (id: VillageBuildingId | null) => void;
  townHallLevel: number;
  kingdomXp: number;
  upgradeTownHall: () => void;
  mode: OperatingMode;
  setMode: (mode: OperatingMode) => Promise<void>;
  demoScenario: DemoScenario;
  faultTarget: FaultTarget;
  triggerDemoScenario: (scenario: DemoScenario, target?: FaultTarget) => Promise<void>;
  resetDemo: () => Promise<void>;
  telemetry: TelemetryFrame;
  history: TelemetryFrame[];
  alerts: AlertIncident[];
  battleLogs: BattleLogEntry[];
  achievements: Achievement[];
  acknowledgeAlert: (id: string) => Promise<void>;
  resolveAlert: (id: string) => Promise<void>;
  issueValveCommand: (
    command: ValveCommandState,
    reason: string,
    confirmedSafetyChecklist?: boolean
  ) => Promise<{ ok: boolean; message: string }>;
  backendConnected: boolean;
  mqttStatus: MqttStatus;
  contacts: EmergencyContact[];
  saveContacts: (next: EmergencyContact[]) => Promise<void>;
  settings: SystemSettings;
  saveSettings: (next: SystemSettings) => Promise<void>;
  lossEvents: LossEventRecord[];
  maintenanceLogs: MaintenanceLogEntry[];
  addMaintenanceLog: (entry: Omit<MaintenanceLogEntry, 'id' | 'timestamp'>) => void;
  toasts: ToastItem[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  reopenModalOpen: boolean;
  setReopenModalOpen: (open: boolean) => void;
  authToken: string | null;
  currentUser: AuthUser | null;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;
  login: (identifier: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (
    username: string,
    email: string,
    password: string
  ) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  appViewMode: AppViewMode;
  setAppViewMode: (mode: AppViewMode) => void;
  consumerTab: ConsumerTab;
  setConsumerTab: (tab: ConsumerTab) => void;
  notificationPermission: NotificationPermState;
  enableNotifications: () => Promise<NotificationPermState>;
  sendTestNotification: () => Promise<void>;
  canInstallApp: boolean;
  isStandalone: boolean;
  promptInstallApp: () => Promise<void>;
  liveEspDetected: {
    device_id: string;
    inlet_flow: number;
    outlet_flow: number;
    timestamp: string;
  } | null;
}

const FlowBalanceContext = createContext<FlowBalanceContextValue | null>(null);

function loadStored<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const FlowBalanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const clientEngineRef = useRef<ClientMockEngine>(new ClientMockEngine());
  const socketRef = useRef<Socket | null>(null);
  const autoLeakTicksRef = useRef<number>(0);
  const lastAutoShutOffAtRef = useRef<number>(0);
  const demoAutoClosedReasonRef = useRef<string | null>(null);

  const [activeNav, setActiveNav] = useState<NavSection>('overview');
  const [alertsSubTab, setAlertsSubTab] = useState<'raids' | 'emergency'>('raids');
  const [selectedBuilding, setSelectedBuilding] = useState<VillageBuildingId | null>(null);
  const [townHallLevel, setTownHallLevel] = useState<number>(() =>
    loadStored(STORAGE_TH_LEVEL_KEY, 1)
  );
  const [mode, setModeState] = useState<OperatingMode>('DEMO');
  const [demoScenario, setDemoScenario] = useState<DemoScenario>('NORMAL');
  const [faultTarget, setFaultTarget] = useState<FaultTarget>('outlet');
  const [backendConnected, setBackendConnected] = useState<boolean>(false);

  const [telemetry, setTelemetry] = useState<TelemetryFrame>(() => clientEngineRef.current.nextFrame());
  const [history, setHistory] = useState<TelemetryFrame[]>(() => [clientEngineRef.current.nextFrame()]);
  const [alerts, setAlerts] = useState<AlertIncident[]>([]);
  const [battleLogs, setBattleLogs] = useState<BattleLogEntry[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>(INITIAL_ACHIEVEMENTS);
  const [mqttStatus, setMqttStatus] = useState<MqttStatus>({
    enabled: false,
    connected: false,
    brokerUrl: 'mock://local-simulator',
    error: null,
  });
  const [liveEspDetected, setLiveEspDetected] = useState<{
    device_id: string;
    inlet_flow: number;
    outlet_flow: number;
    timestamp: string;
  } | null>(null);

  const [contacts, setContacts] = useState<EmergencyContact[]>(() =>
    loadStored(STORAGE_CONTACTS_KEY, DEFAULT_CONTACTS)
  );
  const [settings, setSettings] = useState<SystemSettings>(() => ({
    ...DEFAULT_SETTINGS,
    ...loadStored(STORAGE_SETTINGS_KEY, DEFAULT_SETTINGS),
  }));
  const [lossEvents, setLossEvents] = useState<LossEventRecord[]>(INITIAL_SIMULATED_LOSS_EVENTS);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLogEntry[]>(() =>
    loadStored(STORAGE_MAINTENANCE_KEY, INITIAL_MAINTENANCE_LOGS)
  );

  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [reopenModalOpen, setReopenModalOpen] = useState<boolean>(false);
  const [authToken, setAuthToken] = useState<string | null>(() =>
    localStorage.getItem(STORAGE_AUTH_TOKEN_KEY)
  );
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [appViewMode, setAppViewMode] = useState<AppViewMode>('CONSUMER');
  const [consumerTab, setConsumerTab] = useState<ConsumerTab>('home');
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermState>(() =>
    getNotificationPermission()
  );
  const [deferredInstallPrompt, setDeferredInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true
    );
  });

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Register PWA Service Worker & Capture Install Prompt
  useEffect(() => {
    registerServiceWorker(() => {
      setConsumerTab('alerts');
      setActiveNav('alerts');
    });

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredInstallPrompt(null);
      setIsStandalone(true);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const enableNotifications = useCallback(async () => {
    const perm = await requestNotificationPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      await sendLeakSystemNotification({
        title: 'FlowBalance Leak Alerts Enabled',
        body: 'You will receive instant notifications whenever a water leak or burst is detected.',
        tag: 'flowbalance-welcome',
        soundEnabled: settings.soundAlertsEnabled,
      });
    }
    return perm;
  }, [settings.soundAlertsEnabled]);

  const promptInstallApp = useCallback(async () => {
    if (!deferredInstallPrompt) return;
    await deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredInstallPrompt(null);
    }
  }, [deferredInstallPrompt]);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      setTimeout(() => {
        dismissToast(id);
      }, 5000);
    },
    [dismissToast]
  );

  const sendTestNotification = useCallback(async () => {
    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setNotificationPermission(perm);
    }
    if (perm !== 'granted') {
      pushToast({
        title: 'Notifications Blocked',
        message: 'Allow browser notifications in site settings to receive OS leak alerts.',
        variant: 'warning',
      });
      return;
    }
    await sendLeakSystemNotification({
      title: 'FlowBalance Test Alert',
      body: 'Leak notification test succeeded! Alerts will fire automatically on leaks or bursts.',
      tag: `flowbalance-test-${Date.now()}`,
      critical: false,
      soundEnabled: settings.soundAlertsEnabled,
    });
    pushToast({
      title: 'Test Notification Sent',
      message: 'Check your device notification tray.',
      variant: 'success',
    });
  }, [pushToast, settings.soundAlertsEnabled]);

  const unlockAchievement = useCallback(
    (id: string, simulatedBasis: boolean) => {
      setAchievements((prev) => {
        const target = prev.find((a) => a.id === id);
        if (!target || target.unlocked) return prev;
        pushToast({
          title: `Achievement Unlocked: ${target.title}`,
          message: `+${target.xpReward} Kingdom XP (${simulatedBasis ? 'Simulated event' : 'Verified action'})`,
          variant: 'success',
        });
        return prev.map((a) =>
          a.id === id
            ? { ...a, unlocked: true, unlockedAt: new Date().toISOString(), simulatedBasis }
            : a
        );
      });
    },
    [pushToast]
  );

  const openEmergencyCentre = useCallback(() => {
    setAlertsSubTab('emergency');
    setActiveNav('alerts');
  }, []);

  const recordBattleForAlert = useCallback((alert: AlertIncident) => {
    setBattleLogs((prev) => {
      if (prev.some((b) => b.id === alert.id)) return prev;
      const entry: BattleLogEntry = {
        id: alert.id,
        timestamp: alert.timestamp,
        raidType: alert.category,
        severity: alert.severity,
        zoneName: alert.section,
        inletFlow: alert.inlet_flow,
        outletFlow: alert.outlet_flow,
        estimatedLossBeforeIsolation: alert.estimated_water_loss,
        estimatedSavedAfterIsolation: null,
        resolutionStatus: 'RAID ACTIVE',
        simulated: alert.simulated,
        summary: alert.recommended_action,
      };
      return [entry, ...prev].slice(0, 60);
    });
  }, []);

  const appendAlertIfNew = useCallback(
    (frame: TelemetryFrame) => {
      let category: AlertCategory | null = null;
      let severity: AlertSeverity = 'WARNING';
      let action = '';

      if (frame.system_status === 'POSSIBLE_LEAK') {
        category = 'POSSIBLE_LEAK';
        severity = 'WARNING';
        action = `Water leak detected: ${frame.inlet_flow.toFixed(
          1
        )} L/min entering vs ${frame.outlet_flow.toFixed(
          1
        )} L/min leaving (${frame.flow_difference.toFixed(
          1
        )} L/min lost). Total water leaked: ${frame.estimated_water_loss.toFixed(
          2
        )} L. Please inspect visible pipes, joints, and taps.`;
        unlockAchievement('ach-leak-detective', frame.simulated);
      } else if (frame.system_status === 'SUSPECTED_BURST') {
        category = 'SUSPECTED_BURST';
        severity = 'CRITICAL';
        action = `Critical pipe burst suspected (${frame.inlet_flow.toFixed(
          1
        )} L/min in vs ${frame.outlet_flow.toFixed(
          1
        )} L/min out). Automatic shut-off command issued to the main valve. Stay clear of wet electrical outlets and contact a plumber immediately.`;
      } else if (frame.system_status === 'SENSOR_FAULT') {
        category = 'SENSOR_DISCONNECTION';
        severity = 'WARNING';
        action =
          'Flow sensor disconnected or reporting unreliable readings. Please check sensor wiring and power on the ESP32 unit.';
        unlockAchievement('ach-sensor-steward', frame.simulated);
      } else if (frame.system_status === 'COMM_FAILURE') {
        category = 'COMMUNICATION_LOSS';
        severity = 'WARNING';
        action =
          'Device Wi-Fi or MQTT connection lost. Local automatic burst protection remains active on the controller.';
      }

      if (!category) return;

      setAlerts((prev) => {
        if (prev.some((a) => a.category === category && a.status === 'ACTIVE')) {
          return prev;
        }
        const nextAlert: AlertIncident = {
          id: `RAID-${Date.now().toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
          category,
          severity,
          timestamp: new Date().toISOString(),
          section: 'Zone A — Kitchen Keep (Prototype Span)',
          inlet_flow: frame.inlet_flow,
          outlet_flow: frame.outlet_flow,
          flow_imbalance: frame.flow_difference,
          estimated_water_loss: frame.estimated_water_loss,
          recommended_action: action,
          status: 'ACTIVE',
          simulated: frame.simulated,
        };
        recordBattleForAlert(nextAlert);
        const notifTitle =
          category === 'SUSPECTED_BURST'
            ? 'Critical Pipe Burst Alert — Automatic Shut-Off Sent'
            : category === 'POSSIBLE_LEAK'
            ? 'Water Leak Detected in Your Pipeline'
            : category === 'SENSOR_DISCONNECTION'
            ? 'Water Flow Sensor Disconnected'
            : 'FlowBalance Device Offline';
        void sendLeakSystemNotification({
          title: notifTitle,
          body: action,
          tag: `flowbalance-${category}`,
          critical: severity === 'CRITICAL',
          soundEnabled: settings.soundAlertsEnabled,
        });
        return [nextAlert, ...prev].slice(0, 100);
      });
    },
    [recordBattleForAlert, settings.soundAlertsEnabled, unlockAchievement]
  );

  const authHeaders = useCallback((): Record<string, string> => {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers.Authorization = `Bearer ${authToken}`;
    }
    return headers;
  }, [authToken]);

  const login = useCallback(
    async (identifier: string, password: string) => {
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identifier, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Invalid credentials' };
        }
        setAuthToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem(STORAGE_AUTH_TOKEN_KEY, data.token);
        pushToast({
          title: 'Authenticated',
          message: `Signed in as ${data.user.username} (${data.user.role}).`,
          variant: 'success',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Backend API unavailable.' };
      }
    },
    [pushToast]
  );

  const register = useCallback(
    async (username: string, email: string, password: string) => {
      try {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, email, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { ok: false, error: data.error || 'Registration failed' };
        }
        setAuthToken(data.token);
        setCurrentUser(data.user);
        localStorage.setItem(STORAGE_AUTH_TOKEN_KEY, data.token);
        pushToast({
          title: 'Account Created',
          message: `Welcome ${data.user.username} (${data.user.role}).`,
          variant: 'success',
        });
        return { ok: true };
      } catch {
        return { ok: false, error: 'Backend API unavailable.' };
      }
    },
    [pushToast]
  );

  const logout = useCallback(() => {
    setAuthToken(null);
    setCurrentUser(null);
    localStorage.removeItem(STORAGE_AUTH_TOKEN_KEY);
    pushToast({
      title: 'Signed Out',
      message: 'Operator session cleared.',
      variant: 'info',
    });
  }, [pushToast]);

  // Verify existing token & hydrate persisted DB state when backend is connected
  useEffect(() => {
    if (!backendConnected) return;
    fetch('/api/state')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data) return;
        if (data.settings) setSettings((prev) => ({ ...prev, ...data.settings }));
        if (Array.isArray(data.contacts) && data.contacts.length > 0) setContacts(data.contacts);
        if (Array.isArray(data.history) && data.history.length > 0) setHistory(data.history);
        if (Array.isArray(data.alerts)) {
          setAlerts(data.alerts);
        }
      })
      .catch(() => {});

    fetch('/api/maintenance')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.records) && data.records.length > 0) {
          setMaintenanceLogs(
            data.records.map((rec: {
              id: string;
              created_at: string;
              technician: string;
              component: string;
              action: string;
              notes: string;
            }) => ({
              id: rec.id,
              timestamp: rec.created_at,
              technician: rec.technician,
              component: rec.component,
              action: rec.action,
              notes: rec.notes,
            }))
          );
        }
      })
      .catch(() => {});

    if (authToken) {
      fetch('/api/auth/me', { headers: { Authorization: `Bearer ${authToken}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.user) setCurrentUser(data.user);
          else {
            setAuthToken(null);
            localStorage.removeItem(STORAGE_AUTH_TOKEN_KEY);
          }
        })
        .catch(() => {});
    }
  }, [backendConnected, authToken]);

  // Conservation achievement check based on actual frame values
  useEffect(() => {
    if (telemetry.estimated_water_saved >= 5.0) {
      unlockAchievement('ach-drop-saver', telemetry.simulated);
    }
  }, [telemetry.estimated_water_saved, telemetry.simulated, unlockAchievement]);

  // Connect to Express + Socket.IO backend if available
  useEffect(() => {
    const socket = io('/', {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 3,
      timeout: 3000,
    });
    socketRef.current = socket;

    socket.on('connect', () => setBackendConnected(true));
    socket.on('disconnect', () => setBackendConnected(false));
    socket.on('connect_error', () => setBackendConnected(false));

    socket.on('init', (payload) => {
      if (payload.mode) setModeState(payload.mode);
      if (payload.demoScenario) setDemoScenario(payload.demoScenario);
      if (payload.telemetry) setTelemetry(payload.telemetry);
      if (Array.isArray(payload.history) && payload.history.length > 0) {
        setHistory(payload.history);
      }
      if (Array.isArray(payload.alerts)) {
        setAlerts(payload.alerts);
        payload.alerts.forEach((a: AlertIncident) => recordBattleForAlert(a));
      }
      if (payload.mqttStatus) setMqttStatus(payload.mqttStatus);
    });

    socket.on('telemetry:update', (frame: TelemetryFrame) => {
      if (!frame.simulated) {
        setLiveEspDetected(null);
      }
      if (frame.valve_command === 'CLOSE_COMMAND_ISSUED') {
        demoAutoClosedReasonRef.current = null;
      }
      const effectiveFrame: TelemetryFrame =
        frame.valve_command === 'OPEN' && demoAutoClosedReasonRef.current
          ? {
              ...frame,
              inlet_flow: 0,
              outlet_flow: 0,
              flow_difference: 0,
              water_loss_rate: 0,
              valve_command: 'CLOSE_COMMAND_ISSUED',
              valve_reason: demoAutoClosedReasonRef.current,
            }
          : frame;
      setTelemetry(effectiveFrame);
      setHistory((prev) => [...prev.slice(-1799), effectiveFrame]);
    });

    socket.on('alert:new', (alert: AlertIncident) => {
      setAlerts((prev) => {
        if (prev.some((a) => a.id === alert.id)) return prev;
        return [alert, ...prev].slice(0, 100);
      });
      recordBattleForAlert(alert);
      if (alert.category === 'POSSIBLE_LEAK') unlockAchievement('ach-leak-detective', alert.simulated);
      if (alert.category === 'SENSOR_DISCONNECTION') unlockAchievement('ach-sensor-steward', alert.simulated);

      const alertTitle =
        alert.category === 'AUTO_VALVE_SHUTOFF'
          ? 'Automatic Valve Shut-Off Activated — Water Turned Off'
          : alert.category === 'SUSPECTED_BURST'
          ? 'Critical Pipe Burst Alert — Automatic Shut-Off Sent'
          : alert.category === 'POSSIBLE_LEAK'
          ? 'Water Leak Detected in Your Pipeline'
          : alert.category === 'SENSOR_DISCONNECTION'
          ? 'Water Flow Sensor Disconnected'
          : alert.category === 'COMMUNICATION_LOSS'
          ? 'FlowBalance Device Offline'
          : 'Pipeline Alert';

      pushToast({
        title: alertTitle,
        message: alert.recommended_action,
        variant: alert.severity === 'CRITICAL' ? 'critical' : 'warning',
      });
      void sendLeakSystemNotification({
        title: alertTitle,
        body: alert.recommended_action,
        tag: `flowbalance-${alert.category}`,
        critical: alert.severity === 'CRITICAL',
        soundEnabled: settings.soundAlertsEnabled,
      });
    });

    socket.on('alert:updated', (updated: AlertIncident) => {
      setAlerts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    });

    socket.on('connection:status', (status: MqttStatus) => setMqttStatus(status));

    socket.on('settings:updated', (next: Partial<SystemSettings>) => {
      setSettings((prev) => ({ ...prev, ...next }));
    });

    socket.on(
      'esp32:live_available',
      (info: { device_id: string; inlet_flow: number; outlet_flow: number; timestamp: string }) => {
        setLiveEspDetected(info);
      }
    );

    socket.on('demo:reset', (payload) => {
      autoLeakTicksRef.current = 0;
      lastAutoShutOffAtRef.current = 0;
      demoAutoClosedReasonRef.current = null;
      setDemoScenario('NORMAL');
      setAlerts([]);
      if (payload?.telemetry) {
        setTelemetry(payload.telemetry);
        setHistory([payload.telemetry]);
      }
    });

    return () => {
      socket.disconnect();
    };
  }, [pushToast, recordBattleForAlert, unlockAchievement]);

  // Fallback client-side simulation tick when backend is offline in DEMO mode
  useEffect(() => {
    if (backendConnected) return;
    const timer = setInterval(() => {
      if (mode === 'DEMO') {
        const frame = clientEngineRef.current.nextFrame();
        setTelemetry(frame);
        setHistory((prev) => [...prev.slice(-1799), frame]);
        appendAlertIfNew(frame);
      } else {
        setTelemetry((prev) => ({
          ...prev,
          system_status: 'COMM_FAILURE',
          stale: true,
        }));
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [backendConnected, mode, appendAlertIfNew]);

  // App-managed automatic valve shut-off when leak rate or total leaked exceeds threshold
  useEffect(() => {
    if (!settings.autoShutOffEnabled) {
      autoLeakTicksRef.current = 0;
      return;
    }

    if (
      telemetry.valve_command !== 'OPEN' ||
      telemetry.system_status === 'SENSOR_FAULT' ||
      telemetry.system_status === 'COMM_FAILURE'
    ) {
      if (telemetry.valve_command !== 'OPEN') {
        autoLeakTicksRef.current = 0;
      }
      return;
    }

    const rateExceeded =
      telemetry.system_status === 'POSSIBLE_LEAK' ||
      telemetry.system_status === 'SUSPECTED_BURST' ||
      telemetry.flow_difference >= settings.leakWarningThresholdLpm;
    const volumeExceeded = telemetry.estimated_water_loss >= settings.autoShutOffLeakLitres;

    if (!rateExceeded && !volumeExceeded) {
      autoLeakTicksRef.current = 0;
      lastAutoShutOffAtRef.current = 0;
      return;
    }

    autoLeakTicksRef.current += 1;
    const baseTicks = Math.max(1, Math.min(3, Math.round(settings.persistenceDurationSec)));
    // When backend is connected, allow backend loop/processor 1 tick to act first on rate breaches,
    // while cumulative volume breaches act immediately so total leaked never silently passes the limit.
    const requiredTicks = backendConnected ? baseTicks + 1 : baseTicks;
    const immediate = telemetry.system_status === 'SUSPECTED_BURST' || volumeExceeded;

    if (!immediate && autoLeakTicksRef.current < requiredTicks) {
      return;
    }

    const nowMs = Date.now();
    if (nowMs - lastAutoShutOffAtRef.current < 15000) {
      return;
    }
    lastAutoShutOffAtRef.current = nowMs;
    autoLeakTicksRef.current = 0;

    const reason = volumeExceeded
      ? `Total water leaked (${telemetry.estimated_water_loss.toFixed(
          2
        )} L) exceeded safety limit (${settings.autoShutOffLeakLitres.toFixed(1)} L)`
      : `Water leak rate (${telemetry.flow_difference.toFixed(
          1
        )} L/min) exceeded threshold (${settings.leakWarningThresholdLpm.toFixed(1)} L/min)`;

    const emitFrontendAutoAlert = (alertMessage: string) => {
      const nowIso = new Date().toISOString();
      const autoAlert: AlertIncident = {
        id: `AUTO-${nowMs.toString().slice(-5)}-${Math.floor(Math.random() * 90 + 10)}`,
        category: 'AUTO_VALVE_SHUTOFF',
        severity: 'CRITICAL',
        timestamp: nowIso,
        section: 'Zone A — Kitchen Keep (Prototype Span)',
        inlet_flow: telemetry.inlet_flow,
        outlet_flow: telemetry.outlet_flow,
        flow_imbalance: telemetry.flow_difference,
        estimated_water_loss: telemetry.estimated_water_loss,
        recommended_action: alertMessage,
        status: 'ACTIVE',
        simulated: telemetry.simulated,
      };
      setAlerts((prev) => {
        if (prev.some((a) => a.category === 'AUTO_VALVE_SHUTOFF' && a.status === 'ACTIVE')) {
          return prev;
        }
        recordBattleForAlert(autoAlert);
        return [autoAlert, ...prev].slice(0, 100);
      });
      pushToast({
        title: 'Automatic Valve Shut-Off Activated',
        message: alertMessage,
        variant: 'critical',
      });
      void sendLeakSystemNotification({
        title: 'Automatic Valve Shut-Off Activated — Water Turned Off',
        body: alertMessage,
        tag: 'flowbalance-AUTO_VALVE_SHUTOFF',
        critical: true,
        soundEnabled: settings.soundAlertsEnabled,
      });
    };

    if (mode === 'DEMO') {
      if (backendConnected) {
        void fetch('/api/demo/auto-shutoff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ reason }),
        })
          .then(async (r) => {
            if (!r.ok) throw new Error('demo auto-shutoff endpoint unavailable');
            return r.json();
          })
          .then((data) => {
            if (data?.telemetry) setTelemetry(data.telemetry);
          })
          .catch(() => {
            // Fallback when running against an older backend process or offline cache
            const fallbackReason = `App Auto Shut-Off: ${reason}`;
            demoAutoClosedReasonRef.current = fallbackReason;
            clientEngineRef.current.issueManualValveCommand(
              'CLOSE_COMMAND_ISSUED',
              fallbackReason
            );
            setTelemetry((prev) => ({
              ...prev,
              inlet_flow: 0,
              outlet_flow: 0,
              flow_difference: 0,
              water_loss_rate: 0,
              valve_command: 'CLOSE_COMMAND_ISSUED',
              valve_command_timestamp: new Date().toISOString(),
              valve_reason: fallbackReason,
            }));
            emitFrontendAutoAlert(
              `Automatic Shut-Off Activated (Demo): ${reason}. The app automatically switched the main valve to CLOSE (Demo mode — no hardware triggered). Inspect pipes before reopening.`
            );
          });
      } else {
        clientEngineRef.current.issueManualValveCommand(
          'CLOSE_COMMAND_ISSUED',
          `App Auto Shut-Off: ${reason}`
        );
        const closedFrame = clientEngineRef.current.nextFrame();
        setTelemetry(closedFrame);
        emitFrontendAutoAlert(
          `Automatic Shut-Off Activated (Demo): ${reason}. The app automatically switched the main valve to CLOSE (Demo mode — no hardware triggered). Inspect pipes before reopening.`
        );
      }
      return;
    }

    if (backendConnected && authToken) {
      void fetch('/api/valve/command', {
        method: 'POST',
        headers: authHeaders(),
        body: JSON.stringify({
          command: 'CLOSE_COMMAND_ISSUED',
          reason: `App Auto Shut-Off: ${reason}`,
          confirmedSafetyChecklist: false,
        }),
      })
        .then(async (res) => {
          const data = await res.json().catch(() => ({}));
          if (res.ok) {
            emitFrontendAutoAlert(
              `Automatic Shut-Off Activated: ${reason}. App issued CLOSE command to your main shut-off valve (physical closure NOT VERIFIED without feedback sensor).`
            );
          } else {
            emitFrontendAutoAlert(
              `Automatic Shut-Off Failed — Manual Action Required: ${reason}. Delivery failed (${
                data?.error || 'MQTT unavailable'
              }). Shut off your main water valve manually!`
            );
          }
        })
        .catch(() => {
          emitFrontendAutoAlert(
            `Automatic Shut-Off Failed — Manual Action Required: ${reason}. Unable to reach backend controller. Turn off the main water valve manually!`
          );
        });
    } else {
      emitFrontendAutoAlert(
        `URGENT Leak Threshold Exceeded (${reason}) — Sign in & connect MQTT to let FlowBalance send live CLOSE commands, or turn off your main water valve manually!`
      );
    }
  }, [
    authHeaders,
    authToken,
    backendConnected,
    mode,
    pushToast,
    recordBattleForAlert,
    settings.autoShutOffEnabled,
    settings.autoShutOffLeakLitres,
    settings.leakWarningThresholdLpm,
    settings.persistenceDurationSec,
    settings.soundAlertsEnabled,
    telemetry,
  ]);

  const setMode = useCallback(
    async (nextMode: OperatingMode) => {
      if (backendConnected) {
        try {
          const res = await fetch('/api/mode', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ mode: nextMode }),
          });
          if (res.status === 401) {
            setAuthModalOpen(true);
            pushToast({
              title: 'Sign-In Required',
              message: 'Please sign in as an Operator or Admin to switch operating modes.',
              variant: 'warning',
            });
            return;
          }
        } catch {
          // ignore
        }
      }
      setModeState(nextMode);
      if (nextMode === 'LIVE') {
        setLiveEspDetected(null);
      }
      pushToast({
        title: `Switched to ${nextMode} Mode`,
        message:
          nextMode === 'DEMO'
            ? 'Simulated readings active. Physical hardware commands remain disabled.'
            : 'Listening for live ESP32 MQTT telemetry.',
        variant: nextMode === 'DEMO' ? 'info' : 'success',
      });
    },
    [authHeaders, backendConnected, pushToast]
  );

  const triggerDemoScenario = useCallback(
    async (scenario: DemoScenario, target: FaultTarget = 'outlet') => {
      if (mode !== 'DEMO') {
        await setMode('DEMO');
      }
      setDemoScenario(scenario);
      setFaultTarget(target);

      if (scenario === 'POSSIBLE_LEAK' || scenario === 'SUSPECTED_BURST') {
        setLossEvents((prev) => [
          {
            id: `EVT-${Date.now().toString().slice(-4)}`,
            timestamp: new Date().toISOString(),
            eventType: scenario,
            durationLabel: 'Active raid scenario',
            peakImbalanceLpm: scenario === 'SUSPECTED_BURST' ? 13.0 : 3.0,
            estimatedLossLitres: scenario === 'SUSPECTED_BURST' ? 2.6 : 1.1,
            estimatedSavedLitres: scenario === 'SUSPECTED_BURST' ? 13.0 : 0,
            isolatedAutomatically: scenario === 'SUSPECTED_BURST',
            simulated: true,
          },
          ...prev.slice(0, 14),
        ]);
      }

      if (backendConnected) {
        try {
          const res = await fetch('/api/demo/scenario', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ scenario, faultTarget: target }),
          });
          if (res.ok) {
            const json = await res.json();
            if (json.telemetry) setTelemetry(json.telemetry);
          }
        } catch {
          // fallback
        }
      } else {
        clientEngineRef.current.setScenario(scenario, target);
        const frame = clientEngineRef.current.nextFrame();
        setTelemetry(frame);
        setHistory((prev) => [...prev.slice(-1799), frame]);
        appendAlertIfNew(frame);
      }

      const labels: Record<DemoScenario, string> = {
        NORMAL: 'Peaceful Kingdom (10.0 / 9.8 L/min)',
        POSSIBLE_LEAK: 'Leak Raid Warning (10.0 / 7.0 L/min)',
        SUSPECTED_BURST: 'Major Burst Raid! (15.0 / 2.0 L/min — Auto-Close Issued)',
        SENSOR_FAULT: `Watchtower / Sensor Fault (${target.toUpperCase()})`,
        WIFI_DISCONNECTED: 'Wi-Fi / MQTT Link Lost (Local ESP32 Guard Active)',
      };

      pushToast({
        title: 'Kingdom Demo Scenario',
        message: labels[scenario],
        variant:
          scenario === 'SUSPECTED_BURST'
            ? 'critical'
            : scenario === 'NORMAL'
            ? 'success'
            : 'warning',
      });
    },
    [mode, setMode, backendConnected, appendAlertIfNew, pushToast]
  );

  const resetDemo = useCallback(async () => {
    autoLeakTicksRef.current = 0;
    lastAutoShutOffAtRef.current = 0;
    demoAutoClosedReasonRef.current = null;
    setDemoScenario('NORMAL');
    setFaultTarget('outlet');
    setAlerts([]);
    setLossEvents(INITIAL_SIMULATED_LOSS_EVENTS);

    if (backendConnected) {
      try {
        const res = await fetch('/api/demo/reset', { method: 'POST' });
        if (res.ok) {
          const json = await res.json();
          if (json.telemetry) {
            setTelemetry(json.telemetry);
            setHistory([json.telemetry]);
          }
        }
      } catch {
        // ignore
      }
    } else {
      clientEngineRef.current.reset();
      const frame = clientEngineRef.current.nextFrame();
      setTelemetry(frame);
      setHistory([frame]);
    }

    pushToast({
      title: 'Kingdom Reset',
      message: 'Pipeline telemetry, active raids, and simulated valve state reset to peaceful baseline.',
      variant: 'info',
    });
  }, [backendConnected, pushToast]);

  const acknowledgeAlert = useCallback(
    async (id: string) => {
      const updateStatus = (status: AlertStatus) => {
        setAlerts((prev) =>
          prev.map((a) => (a.id === id ? { ...a, status, updatedAt: new Date().toISOString() } : a))
        );
      };
      updateStatus('ACKNOWLEDGED');
      setBattleLogs((prev) =>
        prev.map((b) => (b.id === id ? { ...b, resolutionStatus: 'ACKNOWLEDGED' } : b))
      );
      if (backendConnected) {
        try {
          const res = await fetch(`/api/alerts/${id}`, {
            method: 'PATCH',
            headers: authHeaders(),
            body: JSON.stringify({ status: 'ACKNOWLEDGED' }),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // optimistic
        }
      }
      pushToast({
        title: 'Raid Acknowledged',
        message: `Incident ${id} acknowledged by Kingdom Commander.`,
        variant: 'info',
      });
    },
    [backendConnected, pushToast]
  );

  const resolveAlert = useCallback(
    async (id: string) => {
      const targetAlert = alerts.find((a) => a.id === id);
      const nowIso = new Date().toISOString();
      setAlerts((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: 'RESOLVED', updatedAt: nowIso } : a))
      );
      setBattleLogs((prev) =>
        prev.map((b) =>
          b.id === id
            ? {
                ...b,
                resolvedAt: nowIso,
                resolutionStatus: 'SUCCESSFUL DEFENSE',
                estimatedSavedAfterIsolation:
                  telemetry.estimated_water_saved > 0 ? telemetry.estimated_water_saved : null,
              }
            : b
        )
      );
      unlockAchievement('ach-kingdom-guardian', Boolean(targetAlert?.simulated ?? telemetry.simulated));
      if (backendConnected) {
        try {
          const res = await fetch(`/api/alerts/${id}`, {
            method: 'PATCH',
            headers: authHeaders(),
            body: JSON.stringify({ status: 'RESOLVED' }),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // optimistic
        }
      }
      pushToast({
        title: 'Successful Defense Recorded!',
        message: `Incident ${id} resolved and logged in the Kingdom Battle Log.`,
        variant: 'success',
      });
    },
    [alerts, backendConnected, pushToast, telemetry.estimated_water_saved, telemetry.simulated, unlockAchievement]
  );

  const issueValveCommand = useCallback(
    async (
      command: ValveCommandState,
      reason: string,
      confirmedSafetyChecklist = false
    ): Promise<{ ok: boolean; message: string }> => {
      if (
        command === 'OPEN' &&
        (telemetry.system_status === 'SUSPECTED_BURST' ||
          telemetry.valve_command === 'CLOSE_COMMAND_ISSUED') &&
        !confirmedSafetyChecklist
      ) {
        return {
          ok: false,
          message: 'Safety checklist confirmation is required before reopening the valve.',
        };
      }

      if (command === 'OPEN') {
        demoAutoClosedReasonRef.current = null;
      }

      if (backendConnected) {
        try {
          const res = await fetch('/api/valve/command', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({ command, reason, confirmedSafetyChecklist }),
          });
          const data = await res.json();
          if (res.status === 401) {
            setAuthModalOpen(true);
            pushToast({
              title: 'Operator Sign-In Required',
              message: 'Please sign in before issuing Defense Tower valve commands.',
              variant: 'warning',
            });
            return { ok: false, message: 'Authentication required' };
          }
          if (!res.ok) {
            pushToast({
              title: 'Defense Command Blocked',
              message: data.error || 'Command failed.',
              variant: 'critical',
            });
            return { ok: false, message: data.error || 'Command failed' };
          }
          if (data.telemetry) setTelemetry(data.telemetry);
          pushToast({
            title: mode === 'DEMO' ? 'Simulated Defense Command' : 'Valve Command Sent',
            message: data.message,
            variant: command === 'OPEN' ? 'warning' : 'info',
          });
          return { ok: true, message: data.message };
        } catch {
          // fall through
        }
      }

      if (mode === 'DEMO') {
        clientEngineRef.current.issueManualValveCommand(command, reason);
        const frame = clientEngineRef.current.nextFrame();
        setTelemetry(frame);
        const msg =
          'Demo mode active: simulated valve state updated. No hardware command transmitted.';
        pushToast({
          title: 'Simulated Defense Command',
          message: msg,
          variant: 'info',
        });
        return { ok: true, message: msg };
      }

      const errMsg = 'Cannot transmit live valve command: backend MQTT bridge disconnected.';
      pushToast({ title: 'Command Failed', message: errMsg, variant: 'critical' });
      return { ok: false, message: errMsg };
    },
    [backendConnected, mode, pushToast, telemetry.system_status, telemetry.valve_command]
  );

  const saveContacts = useCallback(
    async (next: EmergencyContact[]) => {
      setContacts(next);
      localStorage.setItem(STORAGE_CONTACTS_KEY, JSON.stringify(next));
      if (backendConnected) {
        try {
          const res = await fetch('/api/contacts', {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify(next),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // persisted
        }
      }
      pushToast({
        title: 'Emergency Contacts Saved',
        message: 'Administrator-verified emergency contact list updated.',
        variant: 'success',
      });
    },
    [backendConnected, pushToast]
  );

  const saveSettings = useCallback(
    async (next: SystemSettings) => {
      setSettings(next);
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(next));
      if (backendConnected) {
        try {
          const res = await fetch('/api/settings', {
            method: 'PUT',
            headers: authHeaders(),
            body: JSON.stringify(next),
          });
          if (res.status === 401) setAuthModalOpen(true);
        } catch {
          // persisted
        }
      }
      pushToast({
        title: 'Kingdom Settings Saved',
        message: 'Thresholds and calibration parameters updated locally.',
        variant: 'success',
      });
    },
    [backendConnected, pushToast]
  );

  const addMaintenanceLog = useCallback(
    async (entry: Omit<MaintenanceLogEntry, 'id' | 'timestamp'>) => {
      let createdId = `MNT-${Date.now().toString().slice(-4)}`;
      let createdTs = new Date().toISOString();

      if (backendConnected) {
        try {
          const res = await fetch('/api/maintenance', {
            method: 'POST',
            headers: authHeaders(),
            body: JSON.stringify({
              technician: entry.technician,
              component: entry.component,
              action: entry.action,
              notes: entry.notes,
            }),
          });
          if (res.status === 401) {
            setAuthModalOpen(true);
            pushToast({
              title: 'Operator Sign-In Required',
              message: 'Sign in to persist maintenance records to the server database.',
              variant: 'warning',
            });
            return;
          }
          if (res.ok) {
            const json = await res.json();
            if (json.record) {
              createdId = json.record.id;
              createdTs = json.record.created_at;
            }
          }
        } catch {
          // fallback
        }
      }

      const nextEntry: MaintenanceLogEntry = {
        ...entry,
        id: createdId,
        timestamp: createdTs,
      };
      setMaintenanceLogs((prev) => {
        const updated = [nextEntry, ...prev];
        localStorage.setItem(STORAGE_MAINTENANCE_KEY, JSON.stringify(updated));
        return updated;
      });
      unlockAchievement('ach-master-builder', false);
      pushToast({
        title: 'Workshop Log Recorded',
        message: `${entry.component}: ${entry.action}`,
        variant: 'success',
      });
    },
    [authHeaders, backendConnected, pushToast, unlockAchievement]
  );

  const kingdomXp = useMemo(
    () => achievements.filter((a) => a.unlocked).reduce((acc, a) => acc + a.xpReward, 0),
    [achievements]
  );

  const upgradeTownHall = useCallback(() => {
    const requiredXp = townHallLevel * 100;
    if (townHallLevel >= 5) return;
    if (kingdomXp < requiredXp) {
      pushToast({
        title: 'More Kingdom XP Needed',
        message: `Earn ${requiredXp} XP via monitoring, raid defenses, or workshop inspections (current: ${kingdomXp} XP).`,
        variant: 'warning',
      });
      return;
    }
    const next = townHallLevel + 1;
    setTownHallLevel(next);
    localStorage.setItem(STORAGE_TH_LEVEL_KEY, String(next));
    pushToast({
      title: `Town Hall Upgraded to Level ${next}!`,
      message: 'Visual keep presentation upgraded (hardware specs remain accurately unchanged).',
      variant: 'success',
    });
  }, [kingdomXp, pushToast, townHallLevel]);

  const value = useMemo<FlowBalanceContextValue>(
    () => ({
      activeNav,
      setActiveNav,
      alertsSubTab,
      setAlertsSubTab,
      openEmergencyCentre,
      selectedBuilding,
      setSelectedBuilding,
      townHallLevel,
      kingdomXp,
      upgradeTownHall,
      mode,
      setMode,
      demoScenario,
      faultTarget,
      triggerDemoScenario,
      resetDemo,
      telemetry,
      history,
      alerts,
      battleLogs,
      achievements,
      acknowledgeAlert,
      resolveAlert,
      issueValveCommand,
      backendConnected,
      mqttStatus,
      contacts,
      saveContacts,
      settings,
      saveSettings,
      lossEvents,
      maintenanceLogs,
      addMaintenanceLog,
      toasts,
      dismissToast,
      pushToast,
      reopenModalOpen,
      setReopenModalOpen,
      authToken,
      currentUser,
      authModalOpen,
      setAuthModalOpen,
      login,
      register,
      logout,
      appViewMode,
      setAppViewMode,
      consumerTab,
      setConsumerTab,
      notificationPermission,
      enableNotifications,
      sendTestNotification,
      canInstallApp: Boolean(deferredInstallPrompt),
      isStandalone,
      promptInstallApp,
      liveEspDetected,
    }),
    [
      activeNav,
      alertsSubTab,
      openEmergencyCentre,
      selectedBuilding,
      townHallLevel,
      kingdomXp,
      upgradeTownHall,
      mode,
      setMode,
      demoScenario,
      faultTarget,
      triggerDemoScenario,
      resetDemo,
      telemetry,
      history,
      alerts,
      battleLogs,
      achievements,
      acknowledgeAlert,
      resolveAlert,
      issueValveCommand,
      backendConnected,
      mqttStatus,
      contacts,
      saveContacts,
      settings,
      saveSettings,
      lossEvents,
      maintenanceLogs,
      addMaintenanceLog,
      toasts,
      dismissToast,
      pushToast,
      reopenModalOpen,
      authToken,
      currentUser,
      authModalOpen,
      login,
      register,
      logout,
      appViewMode,
      consumerTab,
      notificationPermission,
      enableNotifications,
      sendTestNotification,
      deferredInstallPrompt,
      isStandalone,
      promptInstallApp,
      liveEspDetected,
    ]
  );

  return <FlowBalanceContext.Provider value={value}>{children}</FlowBalanceContext.Provider>;
};

export function useFlowBalance(): FlowBalanceContextValue {
  const ctx = useContext(FlowBalanceContext);
  if (!ctx) {
    throw new Error('useFlowBalance must be used inside FlowBalanceProvider');
  }
  return ctx;
}
