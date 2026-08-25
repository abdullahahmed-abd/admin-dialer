import React from 'react';
import { DialerProvider, useDialer } from './context/DialerContext';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { AlertBanner } from './components/layout/AlertBanner';
import { CallTimelineDrawer } from './components/timeline/CallTimelineDrawer';
import { LiveControlModal } from './components/supervisor/LiveControlModal';

// 20 Modules
import { Step1Dashboard } from './components/modules/Step1Dashboard';
import { Step2AgentManagement } from './components/modules/Step2AgentManagement';
import { Step3LiveMonitoring } from './components/modules/Step3LiveMonitoring';
import { Step4CallPerformance } from './components/modules/Step4CallPerformance';
import { Step5AhtAttAcw } from './components/modules/Step5AhtAttAcw';
import { Step6DispositionDelay } from './components/modules/Step6DispositionDelay';
import { Step7PauseMonitoring } from './components/modules/Step7PauseMonitoring';
import { Step8ExcessivePause } from './components/modules/Step8ExcessivePause';
import { Step9MissedCalls } from './components/modules/Step9MissedCalls';
import { Step10LoginLogout } from './components/modules/Step10LoginLogout';
import { Step11Productivity } from './components/modules/Step11Productivity';
import { Step12CallHistory } from './components/modules/Step12CallHistory';
import { Step13Dispositions } from './components/modules/Step13Dispositions';
import { Step14CallRecording } from './components/modules/Step14CallRecording';
import { Step15QueueMonitoring } from './components/modules/Step15QueueMonitoring';
import { Step16CampaignManagement } from './components/modules/Step16CampaignManagement';
import { Step17Reports } from './components/modules/Step17Reports';
import { Step18SupervisorControls } from './components/modules/Step18SupervisorControls';
import { Step19SystemIssues } from './components/modules/Step19SystemIssues';
import { Step20AgentScorecard } from './components/modules/Step20AgentScorecard';

const MainContent: React.FC = () => {
  const { selectedTab } = useDialer();

  const renderActiveModule = () => {
    switch (selectedTab) {
      case 'step-1':
        return <Step1Dashboard />;
      case 'step-2':
        return <Step2AgentManagement />;
      case 'step-3':
        return <Step3LiveMonitoring />;
      case 'step-4':
        return <Step4CallPerformance />;
      case 'step-5':
        return <Step5AhtAttAcw />;
      case 'step-6':
        return <Step6DispositionDelay />;
      case 'step-7':
        return <Step7PauseMonitoring />;
      case 'step-8':
        return <Step8ExcessivePause />;
      case 'step-9':
        return <Step9MissedCalls />;
      case 'step-10':
        return <Step10LoginLogout />;
      case 'step-11':
        return <Step11Productivity />;
      case 'step-12':
        return <Step12CallHistory />;
      case 'step-13':
        return <Step13Dispositions />;
      case 'step-14':
        return <Step14CallRecording />;
      case 'step-15':
        return <Step15QueueMonitoring />;
      case 'step-16':
        return <Step16CampaignManagement />;
      case 'step-17':
        return <Step17Reports />;
      case 'step-18':
        return <Step18SupervisorControls />;
      case 'step-19':
        return <Step19SystemIssues />;
      case 'step-20':
        return <Step20AgentScorecard />;
      default:
        return <Step1Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 dark:bg-[#0B0F19] dark:text-slate-100 flex flex-col font-sans transition-colors">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 lg:p-8">
          <div className="max-w-[1600px] mx-auto">
            <AlertBanner />
            {renderActiveModule()}
          </div>
        </main>
      </div>

      {/* Global Modals & Timeline Drawer */}
      <CallTimelineDrawer />
      <LiveControlModal />
    </div>
  );
};

export function App() {
  return (
    <DialerProvider>
      <MainContent />
    </DialerProvider>
  );
}

export default App;
