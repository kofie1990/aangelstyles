import { Booking, AdminNotification } from '@/types/booking';

const BOOKINGS_KEY = 'angel_styles_bookings';
const NOTIFICATIONS_KEY = 'angel_styles_notifications';

// Generate unique ID
export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Bookings storage functions
export const getBookings = (): Booking[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(BOOKINGS_KEY);
    if (!stored) return [];
    
    const bookings = JSON.parse(stored);
    // Convert date strings back to Date objects
    return bookings.map((booking: any) => ({
      ...booking,
      createdAt: new Date(booking.createdAt),
      updatedAt: new Date(booking.updatedAt),
      paymentProof: booking.paymentProof ? {
        ...booking.paymentProof,
        uploadedAt: new Date(booking.paymentProof.uploadedAt)
      } : undefined
    }));
  } catch (error) {
    console.error('Error loading bookings:', error);
    return [];
  }
};

export const saveBooking = (booking: Booking): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const bookings = getBookings();
    const existingIndex = bookings.findIndex(b => b.id === booking.id);
    
    if (existingIndex >= 0) {
      bookings[existingIndex] = booking;
    } else {
      bookings.push(booking);
    }
    
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
  } catch (error) {
    console.error('Error saving booking:', error);
  }
};

export const updateBookingStatus = (bookingId: string, status: Booking['status'], adminNotes?: string): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const bookings = getBookings();
    const bookingIndex = bookings.findIndex(b => b.id === bookingId);
    
    if (bookingIndex >= 0) {
      bookings[bookingIndex].status = status;
      bookings[bookingIndex].updatedAt = new Date();
      if (adminNotes) {
        bookings[bookingIndex].adminNotes = adminNotes;
      }
      
      localStorage.setItem(BOOKINGS_KEY, JSON.stringify(bookings));
    }
  } catch (error) {
    console.error('Error updating booking status:', error);
  }
};

export const deleteBooking = (bookingId: string): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const bookings = getBookings();
    const filtered = bookings.filter(b => b.id !== bookingId);
    localStorage.setItem(BOOKINGS_KEY, JSON.stringify(filtered));
  } catch (error) {
    console.error('Error deleting booking:', error);
  }
};

// Notifications storage functions
export const getNotifications = (): AdminNotification[] => {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(NOTIFICATIONS_KEY);
    if (!stored) return [];
    
    const notifications = JSON.parse(stored);
    // Convert date strings back to Date objects
    return notifications.map((notification: any) => ({
      ...notification,
      createdAt: new Date(notification.createdAt)
    }));
  } catch (error) {
    console.error('Error loading notifications:', error);
    return [];
  }
};

export const addNotification = (notification: Omit<AdminNotification, 'id' | 'createdAt'>): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const notifications = getNotifications();
    const newNotification: AdminNotification = {
      ...notification,
      id: generateId(),
      createdAt: new Date()
    };
    
    notifications.unshift(newNotification); // Add to beginning
    
    // Keep only last 50 notifications
    if (notifications.length > 50) {
      notifications.splice(50);
    }
    
    localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
  } catch (error) {
    console.error('Error saving notification:', error);
  }
};

export const markNotificationAsRead = (notificationId: string): void => {
  if (typeof window === 'undefined') return;
  
  try {
    const notifications = getNotifications();
    const notificationIndex = notifications.findIndex(n => n.id === notificationId);
    
    if (notificationIndex >= 0) {
      notifications[notificationIndex].read = true;
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(notifications));
    }
  } catch (error) {
    console.error('Error marking notification as read:', error);
  }
};

export const clearAllNotifications = (): void => {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(NOTIFICATIONS_KEY);
};

// Demo data seeding
export const seedDemoData = (): void => {
  if (typeof window === 'undefined') return;
  
  const existingBookings = getBookings();
  if (existingBookings.length > 0) return; // Don't seed if data already exists
  
  const demoBookings: Booking[] = [
    {
      id: generateId(),
      clientName: "Akosua Mensah",
      email: "akosua.mensah@email.com",
      phone: "+233 24 123 4567",
      service: "Frontal Installations",
      stylist: "aangelstyles",
      date: "2024-01-20",
      time: "10:00 AM",
      duration: "3 hours",
      price: "₵300",
      status: "payment_submitted",
      notes: "First time client, wants natural look",
      depositRequired: 50,
      paymentProof: {
        id: generateId(),
        paymentMethod: "momo",
        transactionRef: "MM12345678",
        amount: 50,
        uploadedAt: new Date(),
        fileName: "momo_receipt.jpg"
      },
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000)  // 1 hour ago
    },
    {
      id: generateId(),
      clientName: "Efya Asante",
      email: "efya.asante@email.com",
      phone: "+233 26 987 6543",
      service: "Natural Ponytail",
      stylist: "aangelstyles",
      date: "2024-01-21",
      time: "2:00 PM",
      duration: "2 hours",
      price: "₵150",
      status: "pending_payment",
      notes: "Regular client, prefers high ponytail",
      depositRequired: 50,
      createdAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      updatedAt: new Date(Date.now() - 30 * 60 * 1000)
    },
    {
      id: generateId(),
      clientName: "Ama Osei",
      email: "ama.osei@email.com",
      phone: "+233 20 456 7890",
      service: "Sewins",
      stylist: "aangelstyles",
      date: "2024-01-19",
      time: "9:00 AM",
      duration: "4 hours",
      price: "₵400",
      status: "confirmed",
      notes: "Wants protective style for 6 weeks",
      depositRequired: 50,
      paymentProof: {
        id: generateId(),
        paymentMethod: "bank_transfer",
        transactionRef: "BT87654321",
        amount: 50,
        uploadedAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
        fileName: "bank_receipt.pdf"
      },
      createdAt: new Date(Date.now() - 25 * 60 * 60 * 1000),
      updatedAt: new Date(Date.now() - 20 * 60 * 60 * 1000)
    }
  ];
  
  localStorage.setItem(BOOKINGS_KEY, JSON.stringify(demoBookings));
  
  // Add some demo notifications
  const demoNotifications: AdminNotification[] = [
    {
      id: generateId(),
      type: 'payment_submitted',
      title: 'New Payment Submitted',
      message: 'Akosua Mensah submitted payment proof for frontal installation',
      bookingId: demoBookings[0].id,
      read: false,
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000)
    },
    {
      id: generateId(),
      type: 'new_booking',
      title: 'New Booking Request',
      message: 'Efya Asante requested natural ponytail appointment',
      bookingId: demoBookings[1].id,
      read: false,
      createdAt: new Date(Date.now() - 30 * 60 * 1000)
    }
  ];
  
  localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify(demoNotifications));
};