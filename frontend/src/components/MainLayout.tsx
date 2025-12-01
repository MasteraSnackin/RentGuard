import { useState } from 'react';
import { Home, FileText, Users, BookOpen, Camera, Menu, LogOut, Bell } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { useGetCallerUserProfile, useSetLanguagePreference, useGetMyNotifications } from '../hooks/useQueries';
import DashboardPage from '../pages/DashboardPage';
import MyCasesPage from '../pages/MyCasesPage';
import CommunityPage from '../pages/CommunityPage';
import ResourcesPage from '../pages/ResourcesPage';
import DocumentIssueModal from './DocumentIssueModal';
import LanguageToggle from './LanguageToggle';
import NotificationBanner from './NotificationBanner';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { useTranslation, type Language } from '../lib/translations';

type TabType = 'dashboard' | 'cases' | 'community' | 'resources';

export default function MainLayout() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [showDocumentModal, setShowDocumentModal] = useState(false);
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();
  const { data: userProfile } = useGetCallerUserProfile();
  const { data: notifications } = useGetMyNotifications();
  const setLanguage = useSetLanguagePreference();

  const currentLanguage = (userProfile?.language || 'en') as Language;
  const t = useTranslation(currentLanguage);

  const unreadCount = notifications?.filter(n => !n.read).length || 0;

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  const handleLanguageChange = (language: 'en' | 'es') => {
    setLanguage.mutate(language);
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage language={currentLanguage} />;
      case 'cases':
        return <MyCasesPage language={currentLanguage} />;
      case 'community':
        return <CommunityPage language={currentLanguage} />;
      case 'resources':
        return <ResourcesPage language={currentLanguage} />;
      default:
        return <DashboardPage language={currentLanguage} />;
    }
  };

  const NavButton = ({ tab, icon: Icon, label }: { tab: TabType; icon: any; label: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
        activeTab === tab
          ? 'bg-primary text-primary-foreground'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
      }`}
    >
      <Icon className="h-5 w-5" />
      <span className="font-medium">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-40 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <img 
                src="/assets/generated/rentguard-logo-transparent.dim_200x200.png" 
                alt="RentGuard" 
                className="h-10 w-10"
              />
              <h1 className="text-2xl font-bold text-primary">RentGuard</h1>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-2">
              <NavButton tab="dashboard" icon={Home} label={t.dashboard} />
              <NavButton tab="cases" icon={FileText} label={t.myCases} />
              <NavButton tab="community" icon={Users} label={t.community} />
              <NavButton tab="resources" icon={BookOpen} label={t.resources} />
            </nav>

            <div className="flex items-center gap-2">
              {/* Notification indicator */}
              {unreadCount > 0 && (
                <div className="relative hidden md:block">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 flex items-center justify-center p-0 text-xs">
                    {unreadCount}
                  </Badge>
                </div>
              )}

              <LanguageToggle
                currentLanguage={currentLanguage}
                onLanguageChange={handleLanguageChange}
              />

              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="hidden md:flex"
              >
                <LogOut className="h-4 w-4 mr-2" />
                {t.logout}
              </Button>

              {/* Mobile Menu */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="icon" className="md:hidden">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right">
                  <nav className="flex flex-col gap-4 mt-8">
                    <NavButton tab="dashboard" icon={Home} label={t.dashboard} />
                    <NavButton tab="cases" icon={FileText} label={t.myCases} />
                    <NavButton tab="community" icon={Users} label={t.community} />
                    <NavButton tab="resources" icon={BookOpen} label={t.resources} />
                    <Button
                      variant="outline"
                      onClick={handleLogout}
                      className="justify-start"
                    >
                      <LogOut className="h-4 w-4 mr-2" />
                      {t.logout}
                    </Button>
                  </nav>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <NotificationBanner />
        {renderContent()}
      </main>

      {/* Floating Camera Button */}
      <Button
        onClick={() => setShowDocumentModal(true)}
        size="lg"
        className="fixed bottom-6 right-6 h-16 w-16 rounded-full shadow-lg bg-primary hover:bg-primary/90 z-50"
      >
        <Camera className="h-6 w-6" />
      </Button>

      {/* Document Issue Modal */}
      {showDocumentModal && (
        <DocumentIssueModal onClose={() => setShowDocumentModal(false)} language={currentLanguage} />
      )}
    </div>
  );
}
