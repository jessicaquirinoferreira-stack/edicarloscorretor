/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { CinematicIntro } from './components/CinematicIntro';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FloatingConcierge } from './components/FloatingConcierge';
import { SiteProvider, useSite } from './context/SiteContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { HomePage } from './pages/HomePage';
import { LandingPageView } from './pages/LandingPageView';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';

function AppRouter() {
  const { currentPath } = useSite();
  const normalized = currentPath.replace(/\/+$/, '') || '/';
  const isAdminRoute = normalized === '/admin' || normalized.startsWith('/admin/');
  const [introDone, setIntroDone] = useState(false);

  if (normalized === '/admin/login') {
    return <AdminLoginPage />;
  }
  if (isAdminRoute) {
    return <AdminDashboardPage />;
  }

  let page: React.ReactNode;
  if (normalized === '/') {
    page = <HomePage />;
  } else if (normalized === '/imoveis') {
    page = <PropertiesPage initialFilter="todos" />;
  } else if (normalized === '/lancamentos') {
    page = <PropertiesPage initialFilter="lancamentos" />;
  } else if (normalized.startsWith('/imovel/')) {
    const slug = normalized.slice('/imovel/'.length);
    page = <PropertyDetailPage slug={slug} />;
  } else if (normalized.startsWith('/lp/')) {
    const slug = normalized.slice('/lp/'.length);
    page = <LandingPageView slug={slug} />;
  } else {
    page = <HomePage />;
  }

  return (
    <>
      {!introDone && <CinematicIntro onComplete={() => setIntroDone(true)} />}
      {page}
      <FloatingConcierge />
    </>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <SiteProvider>
          <AppRouter />
        </SiteProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
