import { useEffect } from 'react';
import AdminDashboard from '@/components/AdminDashboard';
import { seedDemoData } from '@/lib/booking-storage';

export default function AdminPage() {
  useEffect(() => {
    // Seed demo data on first load
    seedDemoData();
  }, []);

  return <AdminDashboard />;
}