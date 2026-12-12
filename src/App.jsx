import React, { useEffect, useState, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { MainframeProvider, useMainframe } from './context/MainframeContext';
import { DataLoaderProvider, useDataLoader } from './context/DataLoaderContext';
import MainframeAccessHUD from './components/MainframeAccessHUD';
import StellarCryoLoader from './components/StellarCryoLoader';
import StellarBackground from './components/StellarBackground';
import { ScaffoldPanel, ScaffoldBlock } from './components/common/LoadingScaffold';
import { supabase, isSupabaseConfigured } from './supabase';

// Lazy-load PortfolioSPA & AdminDashboard to keep initial opening bundle ultra-lean (<150KB)
const PortfolioSPA = lazy(() => import('./components/PortfolioSPA'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard.jsx'));

function getCachedMaintenanceMode() {
  try {
    const cached = localStorage.getItem('portfolio_config');
    if (!cached) return false;
    return Boolean(JSON.parse(cached)?.isMaintenanceMode);
  } catch (_) {
    return false;
  }
}

function AppContent() {
  const location = useLocation();
  const isAdminRoute = location.pathname.startsWith('/admin');
  const { isAccessingMainframe, mainframeProgress, isReturning, returnProgress } = useMainframe();

  const hasEnteredSession = typeof window !== 'undefined' && sessionStorage.getItem('kweyl_stellar_entered') === 'true';

  const [isMaintenanceMode, setIsMaintenanceMode] = useState(getCachedMaintenanceMode);
  const [maintenanceResolved, setMaintenanceResolved] = useState(
    () => isAdminRoute || !isSupabaseConfigured
  );
  const [loaderExited, setLoaderExited] = useState(
    () => isAdminRoute || (hasEnteredSession && !getCachedMaintenanceMode())
  );
  const [isWarping, setIsWarping] = useState(false);
  const [activeSection, setActiveSection] = useState(0);

  // Sync live maintenance mode state from Supabase so the opening screen can be bypassed cleanly
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setMaintenanceResolved(true);
      return undefined;
    }

    let isMounted = true;
    const fallbackTimer = setTimeout(() => {
      if (isMounted) setMaintenanceResolved(true);
    }, 1500);

    supabase
      .from('config')
      .select('data')
      .eq('id', 'main')
      .maybeSingle()
      .then(({ data, error }) => {
        if (!isMounted) return;
        if (!error && data?.data && 'isMaintenanceMode' in data.data) {
          setIsMaintenanceMode(Boolean(data.data.isMaintenanceMode));
        }
        clearTimeout(fallbackTimer);
        setMaintenanceResolved(true);
      })
      .catch(() => {
        if (isMounted) setMaintenanceResolved(true);
      });

    const channel = supabase
      .channel(`config-main-maintenance-${Date.now()}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'config', filter: 'id=eq.main' },
        (payload) => {
          const nextData = payload?.new?.data;
          if (nextData && 'isMaintenanceMode' in nextData) {
            setIsMaintenanceMode(Boolean(nextData.isMaintenanceMode));
            setMaintenanceResolved(true);
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      clearTimeout(fallbackTimer);
      supabase.removeChannel(channel);
    };
  }, []);

  // When maintenance is active, reset entered state so turning it off restores the opening screen
  useEffect(() => {
    if (isMaintenanceMode) {
      try {
        sessionStorage.removeItem('kweyl_stellar_entered');
      } catch (_) {}
      setIsWarping(false);
      setLoaderExited(false);
    } else if (!isAdminRoute) {
      try {
        if (sessionStorage.getItem('kweyl_stellar_entered') !== 'true') {
          setLoaderExited(false);
        }
      } catch (_) {
        setLoaderExited(false);
      }
    }
  }, [isMaintenanceMode, isAdminRoute]);

  // Expose intro replay helper for convenience & testing
  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.__replayStellarIntro = () => {
        sessionStorage.removeItem('kweyl_stellar_entered');
        window.location.reload();
      };
    }
  }, []);

  return (
    <>
      {/* Loading screen with simultaneous data-driven icon loading progression */}
      {maintenanceResolved && !isMaintenanceMode && !loaderExited && !isAdminRoute && (
        <StellarCryoLoader
          onWarpStart={() => setIsWarping(true)}
          onExited={() => {
            try {
              sessionStorage.setItem('kweyl_stellar_entered', 'true');
            } catch (_) {}
            setLoaderExited(true);
            setIsWarping(false);
          }}
        />
      )}

      {/* Persistent celestial background — 3D Full Frostmoon, starfield & procedural constellations scaled with loadProgress */}
      <StellarBackground
        isWarping={isWarping}
        loaderExited={loaderExited || isMaintenanceMode || isAdminRoute}
        activeSection={activeSection}
        isAdminRoute={isAdminRoute}
        isAccessingMainframe={isAccessingMainframe}
        mainframeProgress={mainframeProgress}
        isReturning={isReturning}
        returnProgress={returnProgress}
      />

      {/* Cinematic Mainframe Access HUD */}
      <MainframeAccessHUD />

      <Routes>
        <Route
          path="/"
          element={
            <Suspense fallback={null}>
              <PortfolioSPA
                loaderExited={loaderExited}
                isWarping={isWarping}
                onSectionChange={setActiveSection}
                isMaintenanceOverride={isMaintenanceMode}
                onMaintenanceChange={setIsMaintenanceMode}
              />
            </Suspense>
          }
        />
        <Route 
          path="/admin" 
          element={
            <Suspense fallback={
              <div className="min-h-screen bg-slate-50 dark:bg-[#050811] flex items-center justify-center p-6">
                <ScaffoldPanel className="w-full max-w-sm p-7 flex flex-col items-center gap-4 text-center">
                  <div className="w-12 h-12 rounded-full border border-sky-500/30 dark:border-cyan-400/30 flex items-center justify-center">
                    <span className="w-3 h-3 rounded-full bg-sky-500 dark:bg-cyan-400 animate-ping" />
                  </div>
                  <div className="text-xs font-mono text-sky-600 dark:text-cyan-400 tracking-wider">
                    LOADING ADMIN CONSOLE...
                  </div>
                  <ScaffoldBlock width="80%" height="14px" rounded="rounded" />
                  <ScaffoldBlock width="60%" height="12px" rounded="rounded" />
                  <div className="w-full flex flex-col gap-2.5 pt-3">
                    <ScaffoldBlock width="100%" height="38px" rounded="rounded-xl" />
                    <ScaffoldBlock width="100%" height="38px" rounded="rounded-xl" />
                  </div>
                </ScaffoldPanel>
              </div>
            }>
              <AdminDashboard onMaintenanceChange={setIsMaintenanceMode} />
            </Suspense>
          } 
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <DataLoaderProvider>
        <BrowserRouter>
          <MainframeProvider>
            <AppContent />
          </MainframeProvider>
        </BrowserRouter>
      </DataLoaderProvider>
    </ThemeProvider>
  );
}
