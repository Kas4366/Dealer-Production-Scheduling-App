import React, { useState, useEffect } from 'react';
import Layout, { type Page } from './components/Layout';
import DailyView from './components/DailyView';
import WeeklyView from './components/WeeklyView';
import HolidaysView from './components/HolidaysView';
import DealersView from './components/DealersView';
import SettingsView from './components/SettingsView';
import ReportsView from './components/ReportsView';
import { useKeepAlive } from './hooks/useData';
import { getSheetsConfig, syncPendingRecords } from './lib/sheetsSync';

export default function App() {
  const [page, setPage] = useState<Page>('daily');
  useKeepAlive();

  useEffect(() => {
    // Self-healing catch-up: send every record that never reached the sheet
    if (!getSheetsConfig()) return;
    syncPendingRecords();
  }, []);

  return (
    <Layout page={page} onNavigate={setPage}>
      {page === 'daily' && <DailyView />}
      {page === 'weekly' && <WeeklyView />}
      {page === 'holidays' && <HolidaysView />}
      {page === 'reports' && <ReportsView />}
      {page === 'dealers' && <DealersView />}
      {page === 'settings' && <SettingsView />}
    </Layout>
  );
}
