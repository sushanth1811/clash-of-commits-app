import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FlowBalanceProvider, useFlowBalance } from './context/FlowBalanceContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DemoControlBar } from './components/common/DemoControlBar';
import { EmergencyBanner } from './components/common/EmergencyBanner';
import { ToastContainer } from './components/common/ToastContainer';
import { ValveReopenModal } from './components/common/ValveReopenModal';
import { AuthModal } from './components/common/AuthModal';
import { BuildingInspectorModal } from './components/village/BuildingInspectorModal';
import { HomeownerApp } from './components/app/HomeownerApp';
import { OverviewPage } from './pages/OverviewPage';
import { LiveMonitoringPage } from './pages/LiveMonitoringPage';
import { PipelineZonesPage } from './pages/PipelineZonesPage';
import { WaterAnalyticsPage } from './pages/WaterAnalyticsPage';
import { AlertsPage } from './pages/AlertsPage';
import { ValveControlPage } from './pages/ValveControlPage';
import { MaintenancePage } from './pages/MaintenancePage';
import { BattleLogPage } from './pages/BattleLogPage';
import { AchievementsPage } from './pages/AchievementsPage';
import { SettingsPage } from './pages/SettingsPage';

const DashboardShell: React.FC = () => {
  const { activeNav, settings, appViewMode } = useFlowBalance();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderPage = () => {
    switch (activeNav) {
      case 'overview':
        return <OverviewPage />;
      case 'monitoring':
        return <LiveMonitoringPage />;
      case 'zones':
        return <PipelineZonesPage />;
      case 'alerts':
        return <AlertsPage />;
      case 'analytics':
        return <WaterAnalyticsPage />;
      case 'valve':
        return <ValveControlPage />;
      case 'maintenance':
        return <MaintenancePage />;
      case 'battlelog':
        return <BattleLogPage />;
      case 'achievements':
        return <AchievementsPage />;
      case 'settings':
        return <SettingsPage />;
    }
  };

  if (appViewMode === 'CONSUMER') {
    return (
      <>
        <HomeownerApp />
        <ValveReopenModal />
        <AuthModal />
        <ToastContainer />
      </>
    );
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-[#2A4D1E] via-[#24431A] to-[#1D3514] text-[#2A1D12]">
      <Sidebar mobileOpen={mobileMenuOpen} onCloseMobile={() => setMobileMenuOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <DemoControlBar />

        <main className="flex-1 p-3.5 sm:p-5 lg:p-6">
          <div className="mx-auto max-w-[1440px]">
            <EmergencyBanner />

            <AnimatePresence mode="wait">
              <motion.div
                key={activeNav}
                initial={settings.reducedMotion ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={settings.reducedMotion ? undefined : { opacity: 0, y: -4 }}
                transition={{ duration: settings.reducedMotion ? 0 : 0.16 }}
              >
                {renderPage()}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <BuildingInspectorModal />
      <ValveReopenModal />
      <AuthModal />
      <ToastContainer />
    </div>
  );
};

export function App() {
  return (
    <FlowBalanceProvider>
      <DashboardShell />
    </FlowBalanceProvider>
  );
}

export default App;
