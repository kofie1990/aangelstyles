import { useEffect } from 'react';
import BookingWizard from '@/components/BookingWizard';
import { seedDemoData } from '@/lib/booking-storage';

export default function BookingPage() {
  useEffect(() => {
    // Seed demo data on first load
    seedDemoData();
  }, []);

  return <BookingWizard />;
}
