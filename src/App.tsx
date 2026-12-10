import { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './lib/firebase';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import MetricsBar from './components/MetricsBar';
import SolutionsSection from './components/SolutionsSection';
import ServicesSection from './components/ServicesSection';
import ConversionFooter from './components/ConversionFooter';
import TrackingModal from './components/TrackingModal';
import AuthModals, { AuthUser } from './components/AuthModals';
import AdminDashboard from './components/admin/AdminDashboard';
import UserDashboard from './components/user/UserDashboard';
import {
  ServiceDetailModal,
  SolutionDetailModal,
  AccountBookingModal,
  SupportModal,
  LegalModal,
  PickupPrefill,
} from './components/InteractiveModals';
import {
  lookupMockTracking,
  ServiceItem,
  SolutionItem,
  TrackingQueryType,
  TrackingResult,
} from './data/logisticsData';

export default function App() {
  const [heroTab, setHeroTab] = useState<'track' | 'ship'>('track');
  const [trackingResult, setTrackingResult] = useState<TrackingResult | null>(null);
  const [activeService, setActiveService] = useState<ServiceItem | null>(null);
  const [activeSolution, setActiveSolution] = useState<SolutionItem | null>(null);
  const [accountModalMode, setAccountModalMode] = useState<'personal' | 'business' | null>(null);
  const [pickupPrefill, setPickupPrefill] = useState<PickupPrefill | null>(null);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportAwb, setSupportAwb] = useState<string | undefined>(undefined);
  const [legalDocKey, setLegalDocKey] = useState<
    'terms' | 'privacy' | 'prohibited' | 'claims' | null
  >(null);

  // User & Admin auth modal + in-memory session state
  const [authPortal, setAuthPortal] = useState<'user' | 'admin' | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [userToken, setUserToken] = useState<string | null>(null);
  const [currentAdmin, setCurrentAdmin] = useState<AuthUser | null>(null);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [showAdminDashboard, setShowAdminDashboard] = useState(false);
  const [showUserDashboard, setShowUserDashboard] = useState(false);

  const trackInputRef = useRef<HTMLInputElement | null>(null);
  const pickupInputRef = useRef<HTMLInputElement | null>(null);

  // Restore active HTTP-only cookie and Firebase Auth sessions on load
  useEffect(() => {
    fetch('/api/admin/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentAdmin(data.user);
        }
      })
      .catch(() => {});

    fetch('/api/user/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) {
          setCurrentUser({ ...data.user, authProvider: 'express' });
        }
      })
      .catch(() => {});

    const unsubscribeFirebaseAuth = onAuthStateChanged(auth, (fbUser) => {
      if (fbUser) {
        const mappedUser: AuthUser = {
          id: fbUser.uid,
          name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
          email: fbUser.email || '',
          role: 'user',
          failedLoginAttempts: 0,
          lastLoginAt: new Date().toISOString(),
          createdAt: fbUser.metadata.creationTime || new Date().toISOString(),
          authProvider: 'firebase',
        };
        setCurrentUser(mappedUser);
      } else {
        setCurrentUser((prev) => (prev?.authProvider === 'firebase' ? null : prev));
      }
    });

    return () => {
      unsubscribeFirebaseAuth();
    };
  }, []);

  const handleAdminLogout = async () => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      await fetch('/api/admin/logout', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
    } catch {
      // Ignore network errors during logout cleanup
    }
    setCurrentAdmin(null);
    setAdminToken(null);
    setShowAdminDashboard(false);
    setAuthPortal(null);
  };

  const handleUserLogout = async () => {
    try {
      await signOut(auth);
    } catch {
      // Ignore Firebase signOut errors if not signed in via Firebase
    }
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      };
      if (userToken) {
        headers.Authorization = `Bearer ${userToken}`;
      }
      await fetch('/api/user/logout', {
        method: 'POST',
        credentials: 'include',
        headers,
      });
    } catch {
      // Ignore network errors during logout cleanup
    }
    setCurrentUser(null);
    setUserToken(null);
    setShowUserDashboard(false);
    setAuthPortal(null);
  };

  // Render full-page Admin Dashboard immediately when an authenticated admin enters dashboard mode
  if (showAdminDashboard && currentAdmin) {
    return (
      <AdminDashboard
        admin={currentAdmin}
        adminToken={adminToken}
        onLogout={handleAdminLogout}
        onReturnToWebsite={() => setShowAdminDashboard(false)}
      />
    );
  }

  // Render full-page Customer Portal immediately after user sign in
  if (showUserDashboard && currentUser) {
    return (
      <UserDashboard
        user={currentUser}
        onLogout={handleUserLogout}
        onReturnToWebsite={() => setShowUserDashboard(false)}
      />
    );
  }

  const scrollToHeroAndFocus = (tab: 'track' | 'ship') => {
    setHeroTab(tab);
    const heroEl = document.getElementById('hero-utility');
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      if (tab === 'track') {
        trackInputRef.current?.focus();
      } else {
        pickupInputRef.current?.focus();
      }
    }, 260);
  };

  const handleTrackSubmit = (query: string, type: TrackingQueryType) => {
    const result = lookupMockTracking(query, type);
    setTrackingResult(result);
  };

  const handleBookPickupFromRate = (prefill: {
    pickupPincode: string;
    deliveryPincode: string;
    weightKg: number;
    serviceOption: string;
    estimatedPrice: number;
  }) => {
    setPickupPrefill(prefill);
    setAccountModalMode('personal');
  };

  const handleOpenAccountModal = (mode: 'personal' | 'business') => {
    setPickupPrefill(null);
    setAccountModalMode(mode);
  };

  const handleOpenSupport = (awb?: string) => {
    setTrackingResult(null);
    setSupportAwb(awb);
    setSupportOpen(true);
  };

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#FFF7ED] text-[#1C1917]">
      <Navbar
        onNavigateTrack={() => scrollToHeroAndFocus('track')}
        onNavigateShip={() => scrollToHeroAndFocus('ship')}
        onOpenSupport={() => handleOpenSupport()}
        onSelectService={(service) => setActiveService(service)}
        onSelectSolution={(solution) => setActiveSolution(solution)}
        onOpenUserLogin={() => {
          if (currentUser) {
            setShowUserDashboard(true);
          } else {
            setAuthPortal('user');
          }
        }}
        onOpenAdminLogin={() => {
          if (currentAdmin) {
            setShowAdminDashboard(true);
          } else {
            setAuthPortal('admin');
          }
        }}
        currentUser={currentUser}
        currentAdmin={currentAdmin}
      />

      <main className="flex-1">
        <HeroSection
          activeTab={heroTab}
          onTabChange={setHeroTab}
          onTrackSubmit={handleTrackSubmit}
          onBookPickupFromRate={handleBookPickupFromRate}
          trackInputRef={trackInputRef}
          pickupInputRef={pickupInputRef}
        />

        <MetricsBar />

        <SolutionsSection onSelectSolution={(solution) => setActiveSolution(solution)} />

        <ServicesSection onSelectService={(service) => setActiveService(service)} />
      </main>

      <ConversionFooter
        onOpenAccountModal={handleOpenAccountModal}
        onSelectService={(service) => setActiveService(service)}
        onSelectSolution={(solution) => setActiveSolution(solution)}
        onNavigateTrack={() => scrollToHeroAndFocus('track')}
        onNavigateShip={() => scrollToHeroAndFocus('ship')}
        onOpenSupport={() => handleOpenSupport()}
        onOpenLegal={(docKey) => setLegalDocKey(docKey)}
      />

      {/* User & Admin Auth Modals */}
      <AuthModals
        portal={authPortal}
        onClose={() => setAuthPortal(null)}
        currentUser={currentUser}
        userToken={userToken}
        onUserAuthChange={(user, token) => {
          setCurrentUser(user);
          setUserToken(token);
          if (user) {
            setShowUserDashboard(true);
          } else {
            setShowUserDashboard(false);
          }
        }}
        currentAdmin={currentAdmin}
        adminToken={adminToken}
        onAdminAuthChange={(admin, token) => {
          setCurrentAdmin(admin);
          setAdminToken(token);
          if (admin) {
            setShowAdminDashboard(true);
          } else {
            setShowAdminDashboard(false);
          }
        }}
      />

      {/* Interactive Modals */}
      <TrackingModal
        result={trackingResult}
        onClose={() => setTrackingResult(null)}
        onNeedHelp={(awb) => handleOpenSupport(awb)}
      />

      <ServiceDetailModal
        service={activeService}
        onClose={() => setActiveService(null)}
        onRequestAccount={handleOpenAccountModal}
      />

      <SolutionDetailModal
        solution={activeSolution}
        onClose={() => setActiveSolution(null)}
        onStartMode={handleOpenAccountModal}
      />

      <AccountBookingModal
        mode={accountModalMode}
        prefill={pickupPrefill}
        onClose={() => {
          setAccountModalMode(null);
          setPickupPrefill(null);
        }}
      />

      <SupportModal
        open={supportOpen}
        prefillAwb={supportAwb}
        onClose={() => setSupportOpen(false)}
      />

      <LegalModal docKey={legalDocKey} onClose={() => setLegalDocKey(null)} />
    </div>
  );
}
