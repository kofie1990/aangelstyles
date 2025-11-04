import { supabase } from './supabase';
import { Database } from '../types/supabase';

type Tables = Database['public']['Tables'];
type BookingRow = Tables['bookings']['Row'];
type BookingInsert = Tables['bookings']['Insert'];
type BookingUpdate = Tables['bookings']['Update'];
type NotificationInsert = Tables['admin_notifications']['Insert'];
type PaymentProofInsert = Tables['payment_proofs']['Insert'];

// Services
export async function getServices() {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('active', true)
    .order('name');

  if (error) throw error;
  return data;
}

// Stylists
export async function getStylists() {
  const { data, error } = await supabase
    .from('stylists')
    .select('*')
    .eq('active', true)
    .order('display_name');

  if (error) throw error;
  return data;
}

// Bookings
export async function getBookings() {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      payment_proofs (*)
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;
  
  // Transform data to match our existing booking type
  return data.map(booking => ({
    id: booking.id,
    clientName: booking.client_name,
    email: booking.email,
    phone: booking.phone,
    service: booking.service_name,
    stylist: booking.stylist_name,
    date: booking.appointment_date,
    time: booking.appointment_time,
    duration: booking.duration,
    price: booking.price ? `₵${booking.price}` : undefined,
    status: booking.status,
    notes: booking.client_notes,
    adminNotes: booking.admin_notes,
    depositRequired: booking.deposit_required,
    paymentProof: booking.payment_proofs ? {
      id: booking.payment_proofs.id,
      paymentMethod: booking.payment_proofs.payment_method,
      transactionRef: booking.payment_proofs.transaction_ref,
      amount: booking.payment_proofs.amount,
      uploadedAt: new Date(booking.payment_proofs.uploaded_at),
      fileName: booking.payment_proofs.file_name,
      fileUrl: booking.payment_proofs.file_url,
      notes: booking.payment_proofs.notes
    } : undefined,
    createdAt: new Date(booking.created_at),
    updatedAt: new Date(booking.updated_at)
  }));
}

export async function createBooking(bookingData: {
  clientName: string;
  email: string;
  phone: string;
  serviceName: string;
  serviceId?: string;
  stylistName: string;
  stylistId?: string;
  date: string;
  time: string;
  duration?: string;
  price?: number;
  notes?: string;
  depositRequired: number;
}) {
  const booking: BookingInsert = {
    client_name: bookingData.clientName,
    email: bookingData.email,
    phone: bookingData.phone,
    service_id: bookingData.serviceId,
    service_name: bookingData.serviceName,
    stylist_id: bookingData.stylistId,
    stylist_name: bookingData.stylistName,
    appointment_date: bookingData.date,
    appointment_time: bookingData.time,
    duration: bookingData.duration,
    price: bookingData.price,
    client_notes: bookingData.notes,
    deposit_required: bookingData.depositRequired,
    status: 'pending_payment'
  };

  const { data, error } = await supabase
    .from('bookings')
    .insert(booking)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateBookingStatus(
  bookingId: string, 
  status: BookingRow['status'], 
  adminNotes?: string
) {
  const updateData: BookingUpdate = {
    status,
    ...(adminNotes && { admin_notes: adminNotes })
  };

  const { data, error } = await supabase
    .from('bookings')
    .update(updateData)
    .eq('id', bookingId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateBookingPaymentProof(
  bookingId: string,
  paymentProofId: string
) {
  const { data, error } = await supabase
    .from('bookings')
    .update({ 
      payment_proof_id: paymentProofId,
      status: 'payment_submitted'
    })
    .eq('id', bookingId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Payment Proofs
export async function createPaymentProof(paymentData: {
  paymentMethod: 'momo' | 'bank_transfer' | 'cash';
  transactionRef: string;
  amount: number;
  fileName?: string;
  notes?: string;
}) {
  const paymentProof: PaymentProofInsert = {
    payment_method: paymentData.paymentMethod,
    transaction_ref: paymentData.transactionRef,
    amount: paymentData.amount,
    file_name: paymentData.fileName,
    notes: paymentData.notes
  };

  const { data, error } = await supabase
    .from('payment_proofs')
    .insert(paymentProof)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function uploadPaymentReceipt(file: File, paymentProofId: string) {
  const fileExt = file.name.split('.').pop();
  const fileName = `${paymentProofId}.${fileExt}`;
  const filePath = `receipts/${fileName}`;

  // Upload file to Supabase Storage
  const { data: uploadData, error: uploadError } = await supabase.storage
    .from('payment-receipts')
    .upload(filePath, file);

  if (uploadError) throw uploadError;

  // Get public URL
  const { data: urlData } = supabase.storage
    .from('payment-receipts')
    .getPublicUrl(filePath);

  // Update payment proof with file URL
  const { data, error } = await supabase
    .from('payment_proofs')
    .update({ 
      file_url: urlData.publicUrl,
      file_name: file.name
    })
    .eq('id', paymentProofId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Notifications
export async function getNotifications() {
  const { data, error } = await supabase
    .from('admin_notifications')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(50);

  if (error) throw error;
  
  return data.map(notification => ({
    id: notification.id,
    type: notification.type,
    title: notification.title,
    message: notification.message,
    bookingId: notification.booking_id!,
    read: notification.read,
    createdAt: new Date(notification.created_at)
  }));
}

export async function createNotification(notificationData: {
  type: 'new_booking' | 'payment_submitted' | 'booking_cancelled';
  title: string;
  message: string;
  bookingId: string;
}) {
  const notification: NotificationInsert = {
    type: notificationData.type,
    title: notificationData.title,
    message: notificationData.message,
    booking_id: notificationData.bookingId,
    read: false
  };

  const { data, error } = await supabase
    .from('admin_notifications')
    .insert(notification)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function markNotificationAsRead(notificationId: string) {
  const { data, error } = await supabase
    .from('admin_notifications')
    .update({ read: true })
    .eq('id', notificationId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Real-time subscriptions
export function subscribeToBookings(callback: (payload: unknown) => void) {
  return supabase
    .channel('bookings-changes')
    .on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: 'bookings' 
      }, 
      callback
    )
    .subscribe();
}

export function subscribeToNotifications(callback: (payload: unknown) => void) {
  return supabase
    .channel('notifications-changes')
    .on('postgres_changes', 
      { 
        event: '*', 
        schema: 'public', 
        table: 'admin_notifications' 
      }, 
      callback
    )
    .subscribe();
}
