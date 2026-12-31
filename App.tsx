import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { AuthOnboarding } from './components/auth/AuthOnboarding';
import { AppShell } from './components/layout/AppShell';
import { HomeVillage } from './components/home/HomeVillage';
import { LeagueSection } from './components/league/LeagueSection';
import { StoreSection } from './components/store/StoreSection';
import { CeremonyAndHalls } from './components/ceremony/CeremonyAndHalls';
import { ProfileSection } from './components/profile/ProfileSection';
import { AdminRoom } from './components/admin/AdminRoom';
import {
  CeremonySubTab,
  LeagueSubTab,
  NavTab,
  ProfileSubTab,
} from './types';
import { CheckCircle2, Info, X, XCircle } from 'lucide-react';

const ToastBanner: React.FC = () => {
  const { toast, dismissToast } = useApp();
  if (!toast) return null;
  const styles =
    toast.kind === 'success'
      ? 'bg-emerald-950/95 border-emerald-400/50 text-emerald-100'
      : toast.kind === 'error'
      ? 'bg-red-950/95 border-red-400/50 text-red-100'
      : 'bg-[#112036]/95 border-[#38a3e8]/50 text-slate-100';

  return (
    <div className="fixed top-4 left-4 right-4 sm:left-4 sm:right-auto sm:max-w-sm z-[60] pointer-events-auto">
      <div className={`px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md flex items-center gap-2.5 text-xs ${styles}`}>
        {toast.kind === 'success' ? (
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
        ) : toast.kind === 'error' ? (
          <XCircle className="w-4 h-4 text-red-400 shrink-0" />
        ) : (
          <Info className="w-4 h-4 text-[#38a3e8] shrink-0" />
        )}
        <span className="flex-1 leading-snug">{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          className="text-slate-400 hover:text-white cursor-pointer"
          aria-label="إغلاق التنبيه"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

const MainAppContent: React.FC = () => {
  const { currentUser } = useApp();
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [leagueSubTab, setLeagueSubTab] = useState<LeagueSubTab>('official');
  const [ceremonySubTab, setCeremonySubTab] = useState<CeremonySubTab>('live');
  const [profileSubTab, setProfileSubTab] = useState<ProfileSubTab>('overview');
  const [messagesTab, setMessagesTab] = useState<'friends' | 'deals'>('friends');
  const [activeDealId, setActiveDealId] = useState<string | null>(null);

  if (!currentUser || currentUser.onboardingStep < 4) {
    return (
      <>
        <ToastBanner />
        <AuthOnboarding />
      </>
    );
  }

  return (
    <>
      <ToastBanner />
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenNotifications={() => {
          setProfileSubTab('notifications');
          setActiveTab('profile');
        }}
        onOpenCeremonySub={(sub) => {
          setCeremonySubTab(sub);
          setActiveTab('ceremony');
        }}
        onOpenProfileSub={(sub) => {
          setProfileSubTab(sub);
          setActiveTab('profile');
        }}
      >
        <div key={activeTab} className="animate-page-enter">
          {activeTab === 'home' && (
            <HomeVillage
              onGoToCeremony={() => {
                setCeremonySubTab('live');
                setActiveTab('ceremony');
              }}
              onOpenMessages={() => {
                setMessagesTab('friends');
                setProfileSubTab('messages');
                setActiveTab('profile');
              }}
            />
          )}
          {activeTab === 'league' && (
            <LeagueSection subTab={leagueSubTab} onChangeSubTab={setLeagueSubTab} />
          )}
          {activeTab === 'ceremony' && (
            <CeremonyAndHalls subTab={ceremonySubTab} onChangeSubTab={setCeremonySubTab} />
          )}
          {activeTab === 'store' && (
            <StoreSection
              onOpenDealChat={(dealId) => {
                setActiveDealId(dealId);
                setMessagesTab('deals');
                setProfileSubTab('messages');
                setActiveTab('profile');
              }}
            />
          )}
          {activeTab === 'profile' && (
            <ProfileSection
              subTab={profileSubTab}
              onChangeSubTab={setProfileSubTab}
              onOpenAdminTab={() => setActiveTab('admin')}
              initialMessagesTab={messagesTab}
              initialDealId={activeDealId}
            />
          )}
          {activeTab === 'admin' && (
            <AdminRoom onExitToPlayer={() => setActiveTab('home')} />
          )}
        </div>
      </AppShell>
    </>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainAppContent />
    </AppProvider>
  );
}
