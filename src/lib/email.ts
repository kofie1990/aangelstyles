import { supabase } from '@/lib/supabase';

export type EmailType = 'booking_submitted' | 'booking_confirmed' | 'booking_reminder';

export interface BookingEmailPayload {
  to: string;
  clientName: string;
  serviceName: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "12:00 PM"
  bookingId: string;
}

export async function sendEmail(type: EmailType, payload: BookingEmailPayload) {
  const { data, error } = await supabase.functions.invoke('send-email', {
    body: { type, payload },
  });

  if (error) {
    console.error('Email send failed:', error);
    return { ok: false, error };
  }

  return { ok: true, data };
}