export interface BookingFormData {
  name: string;
  email: string;
  phone: string;
  service: string;
  stylist: string;
  date: string;
  time: string;
  notes: string;
}

export type BookingStatus = 
  | 'pending_payment'     // Initial booking submitted, waiting for payment
  | 'payment_submitted'   // Payment proof uploaded, awaiting admin approval
  | 'payment_approved'    // Payment approved, booking confirmed
  | 'payment_rejected'    // Payment rejected, booking cancelled
  | 'confirmed'          // Booking fully confirmed and added to calendar
  | 'cancelled'          // Booking cancelled
  | 'completed'          // Service completed
  | 'no_show';           // Client didn't show up

export interface PaymentProof {
  id: string;
  file?: File;
  fileUrl?: string;
  fileName?: string;
  paymentMethod: 'momo' | 'bank_transfer' | 'cash';
  transactionRef?: string;
  amount: number;
  uploadedAt: Date;
  notes?: string;
}

export interface Booking {
  id: string;
  // Client Information
  clientName: string;
  email: string;
  phone: string;
  
  // Service Information
  service: string;
  stylist: string;
  date: string;
  time: string;
  duration?: string;
  price?: string;
  
  // Booking Status
  status: BookingStatus;
  notes?: string;
  
  // Payment Information
  depositRequired: number;
  paymentProof?: PaymentProof;
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  
  // Admin notes
  adminNotes?: string;
}

export interface Service {
  id: string;
  name: string;
  duration: string;
  price: string;
  description?: string;
}

export interface Stylist {
  id: string;
  name: string;
  displayName: string;
  available: boolean;
}

export interface BookingStep {
  step: number;
  title: string;
  description: string;
  completed: boolean;
  current: boolean;
}

// Notification types for admin
export interface AdminNotification {
  id: string;
  type: 'new_booking' | 'payment_submitted' | 'booking_cancelled';
  title: string;
  message: string;
  bookingId: string;
  read: boolean;
  createdAt: Date;
}