import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  Search, 
  Bell, 
  CheckCircle, 
  XCircle, 
  Eye,
  FileText,
  MessageSquare,
  TrendingUp,
  DollarSign,
  AlertCircle,
  Filter,
  MoreHorizontal,
  Download
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Booking, AdminNotification } from '@/types/booking';
import { 
  getBookings, 
  getNotifications, 
  updateBookingStatus, 
  markNotificationAsRead,
  addNotification 
} from '@/lib/booking-storage';

export default function AdminDashboard() {
  const { toast } = useToast();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setBookings(getBookings());
    setNotifications(getNotifications());
  };

  const getStatusColor = (status: Booking['status']) => {
    switch (status) {
      case 'pending_payment': 
        return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'payment_submitted': 
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'payment_approved':
      case 'confirmed': 
        return 'bg-green-100 text-green-800 border-green-300';
      case 'payment_rejected':
      case 'cancelled': 
        return 'bg-red-100 text-red-800 border-red-300';
      case 'completed': 
        return 'bg-gray-100 text-gray-800 border-gray-300';
      case 'no_show': 
        return 'bg-orange-100 text-orange-800 border-orange-300';
      default: 
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusLabel = (status: Booking['status']) => {
    switch (status) {
      case 'pending_payment': return 'Pending Payment';
      case 'payment_submitted': return 'Payment Submitted';
      case 'payment_approved': return 'Payment Approved';
      case 'payment_rejected': return 'Payment Rejected';
      case 'confirmed': return 'Confirmed';
      case 'cancelled': return 'Cancelled';
      case 'completed': return 'Completed';
      case 'no_show': return 'No Show';
      default: return status;
    }
  };

  const handleStatusUpdate = (bookingId: string, newStatus: Booking['status'], notes?: string) => {
    updateBookingStatus(bookingId, newStatus, notes);
    
    // Find the booking to get client info
    const booking = bookings.find(b => b.id === bookingId);
    if (booking) {
      // Add notification for status change
      const notificationMessage = newStatus === 'payment_approved' 
        ? `${booking.clientName}'s payment approved - booking confirmed`
        : newStatus === 'payment_rejected'
        ? `${booking.clientName}'s payment rejected`
        : `${booking.clientName}'s booking status updated to ${getStatusLabel(newStatus)}`;
      
      addNotification({
        type: 'booking_cancelled', // Using generic type for status updates
        title: 'Booking Status Updated',
        message: notificationMessage,
        bookingId,
        read: true // Mark as read since admin made the change
      });
    }
    
    loadData(); // Refresh data
    setSelectedBooking(null);
    setAdminNotes("");
    
    toast({
      title: "Status Updated",
      description: `Booking status changed to ${getStatusLabel(newStatus)}.`,
    });
  };

  const handleNotificationClick = (notification: AdminNotification) => {
    markNotificationAsRead(notification.id);
    loadData();
    
    // Find and select the related booking
    const relatedBooking = bookings.find(b => b.id === notification.bookingId);
    if (relatedBooking) {
      setSelectedBooking(relatedBooking);
    }
  };

  const filteredBookings = bookings.filter(booking => {
    const matchesSearch = booking.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.phone.includes(searchTerm) ||
                         booking.service.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         booking.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || booking.status === statusFilter;
    
    const today = new Date();
    const bookingDate = new Date(booking.date);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const weekFromNow = new Date(today);
    weekFromNow.setDate(weekFromNow.getDate() + 7);
    
    const matchesDate = dateFilter === "all" ||
                       (dateFilter === "today" && bookingDate.toDateString() === today.toDateString()) ||
                       (dateFilter === "tomorrow" && bookingDate.toDateString() === tomorrow.toDateString()) ||
                       (dateFilter === "week" && bookingDate <= weekFromNow && bookingDate >= today);
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Calculate stats
  const stats = {
    totalBookings: bookings.length,
    pendingPayments: bookings.filter(b => b.status === 'payment_submitted').length,
    confirmedToday: bookings.filter(b => {
      const today = new Date().toDateString();
      const bookingDate = new Date(b.date).toDateString();
      return bookingDate === today && (b.status === 'confirmed' || b.status === 'payment_approved');
    }).length,
    totalRevenue: bookings
      .filter(b => b.status === 'confirmed' || b.status === 'completed')
      .reduce((sum, b) => sum + (parseInt(b.price?.replace('₵', '') || '0')), 0),
    unreadNotifications: notifications.filter(n => !n.read).length
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4">
        {/* Header with Notifications */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-dancing font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground text-lg">
              Manage bookings, approve payments, and track your business.
            </p>
          </div>
          
          <div className="relative">
            <Button 
              variant="outline" 
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative"
            >
              <Bell className="h-4 w-4 mr-2" />
              Notifications
              {stats.unreadNotifications > 0 && (
                <Badge className="absolute -top-2 -right-2 px-1 py-0 text-xs">
                  {stats.unreadNotifications}
                </Badge>
              )}
            </Button>
            
            {showNotifications && (
              <Card className="absolute right-0 top-12 w-80 max-h-96 overflow-y-auto z-50">
                <div className="p-4">
                  <h3 className="font-semibold mb-3">Recent Notifications</h3>
                  {notifications.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No notifications</p>
                  ) : (
                    <div className="space-y-2">
                      {notifications.slice(0, 10).map((notification) => (
                        <div
                          key={notification.id}
                          className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                            !notification.read 
                              ? 'bg-primary/5 border-primary/20' 
                              : 'bg-muted/20 border-muted/30'
                          }`}
                          onClick={() => handleNotificationClick(notification)}
                        >
                          <p className="text-sm font-medium">{notification.title}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {notification.message}
                          </p>
                          <p className="text-xs text-muted-foreground mt-2">
                            {new Date(notification.createdAt).toLocaleString()}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            )}
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Bookings</p>
                <p className="text-3xl font-bold">{stats.totalBookings}</p>
              </div>
              <Calendar className="h-8 w-8 text-primary" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Pending Payments</p>
                <p className="text-3xl font-bold text-amber-600">{stats.pendingPayments}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-amber-600" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Today's Appointments</p>
                <p className="text-3xl font-bold text-green-600">{stats.confirmedToday}</p>
              </div>
              <Clock className="h-8 w-8 text-green-600" />
            </div>
          </Card>
          
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <p className="text-3xl font-bold text-blue-600">₵{stats.totalRevenue}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
          </Card>
        </div>

        {/* Filters */}
        <Card className="p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, phone, email, or service..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending_payment">Pending Payment</SelectItem>
                  <SelectItem value="payment_submitted">Payment Submitted</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="Filter by date" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Dates</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="tomorrow">Tomorrow</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Bookings List */}
        <div className="space-y-4">
          {filteredBookings.map((booking) => (
            <Card key={booking.id} className="p-6">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                {/* Client Info */}
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-lg">{booking.clientName}</h3>
                        <Badge className={getStatusColor(booking.status)}>
                          {getStatusLabel(booking.status)}
                        </Badge>
                      </div>
                      <div className="grid md:grid-cols-2 gap-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {booking.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {booking.email}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="lg:w-80">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Service:</span>
                      <p className="font-medium">{booking.service}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Price:</span>
                      <p className="font-medium">{booking.price}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Date:</span>
                      <p className="font-medium flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {booking.date}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Time:</span>
                      <p className="font-medium flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {booking.time}
                      </p>
                    </div>
                  </div>
                  
                  {booking.paymentProof && (
                    <div className="mt-3 p-2 bg-blue-50 rounded">
                      <p className="text-xs text-blue-700">
                        💳 Payment: {booking.paymentProof.paymentMethod} - {booking.paymentProof.transactionRef}
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="lg:w-48">
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        className="w-full mb-2"
                        onClick={() => setSelectedBooking(booking)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        View Details
                      </Button>
                    </DialogTrigger>
                    
                    {/* Quick Actions */}
                    {booking.status === 'payment_submitted' && (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(booking.id, 'payment_approved', 'Payment approved by admin')}
                          className="flex-1 bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleStatusUpdate(booking.id, 'payment_rejected', 'Payment rejected by admin')}
                          className="flex-1"
                        >
                          <XCircle className="w-3 h-3 mr-1" />
                          Reject
                        </Button>
                      </div>
                    )}
                  </Dialog>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {filteredBookings.length === 0 && (
          <Card className="p-12 text-center">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No bookings found</h3>
            <p className="text-muted-foreground">
              {searchTerm || statusFilter !== "all" || dateFilter !== "all"
                ? "Try adjusting your filters to see more results."
                : "No bookings have been made yet."}
            </p>
          </Card>
        )}

        {/* Booking Details Dialog */}
        {selectedBooking && (
          <Dialog open={!!selectedBooking} onOpenChange={() => setSelectedBooking(null)}>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  {selectedBooking.clientName} - Booking Details
                </DialogTitle>
                <DialogDescription>
                  Booking ID: {selectedBooking.id}
                </DialogDescription>
              </DialogHeader>
              
              <div className="space-y-6">
                {/* Client Information */}
                <div>
                  <h4 className="font-semibold mb-3">Client Information</h4>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Name:</span>
                      <p className="font-medium">{selectedBooking.clientName}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Email:</span>
                      <p className="font-medium">{selectedBooking.email}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Phone:</span>
                      <p className="font-medium">{selectedBooking.phone}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Status:</span>
                      <Badge className={getStatusColor(selectedBooking.status)}>
                        {getStatusLabel(selectedBooking.status)}
                      </Badge>
                    </div>
                  </div>
                </div>

                {/* Service Information */}
                <div>
                  <h4 className="font-semibold mb-3">Service Details</h4>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Service:</span>
                      <p className="font-medium">{selectedBooking.service}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Duration:</span>
                      <p className="font-medium">{selectedBooking.duration}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Price:</span>
                      <p className="font-medium">{selectedBooking.price}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Deposit Required:</span>
                      <p className="font-medium">₵{selectedBooking.depositRequired}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Date:</span>
                      <p className="font-medium">{selectedBooking.date}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Time:</span>
                      <p className="font-medium">{selectedBooking.time}</p>
                    </div>
                  </div>
                </div>

                {/* Payment Information */}
                {selectedBooking.paymentProof && (
                  <div>
                    <h4 className="font-semibold mb-3">Payment Information</h4>
                    <div className="grid md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Method:</span>
                        <p className="font-medium capitalize">
                          {selectedBooking.paymentProof.paymentMethod.replace('_', ' ')}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Transaction Ref:</span>
                        <p className="font-medium">{selectedBooking.paymentProof.transactionRef}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Amount:</span>
                        <p className="font-medium">₵{selectedBooking.paymentProof.amount}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Uploaded:</span>
                        <p className="font-medium">
                          {new Date(selectedBooking.paymentProof.uploadedAt).toLocaleString()}
                        </p>
                      </div>
                      {selectedBooking.paymentProof.fileName && (
                        <div className="md:col-span-2">
                          <span className="text-muted-foreground">Receipt:</span>
                          <p className="font-medium flex items-center gap-2">
                            <FileText className="h-4 w-4" />
                            {selectedBooking.paymentProof.fileName}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Notes */}
                {selectedBooking.notes && (
                  <div>
                    <h4 className="font-semibold mb-2">Client Notes</h4>
                    <p className="text-sm bg-muted/20 p-3 rounded">{selectedBooking.notes}</p>
                  </div>
                )}

                {/* Admin Notes */}
                <div>
                  <Label htmlFor="adminNotes">Admin Notes</Label>
                  <Textarea
                    id="adminNotes"
                    value={adminNotes || selectedBooking.adminNotes || ''}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    placeholder="Add internal notes about this booking..."
                    className="mt-2"
                  />
                </div>

                {/* Status Update */}
                <div>
                  <Label>Update Status</Label>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    {selectedBooking.status === 'payment_submitted' && (
                      <>
                        <Button
                          onClick={() => handleStatusUpdate(selectedBooking.id, 'payment_approved', adminNotes)}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Approve Payment
                        </Button>
                        <Button
                          variant="destructive"
                          onClick={() => handleStatusUpdate(selectedBooking.id, 'payment_rejected', adminNotes)}
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Reject Payment
                        </Button>
                      </>
                    )}
                    
                    {(selectedBooking.status === 'confirmed' || selectedBooking.status === 'payment_approved') && (
                      <>
                        <Button
                          onClick={() => handleStatusUpdate(selectedBooking.id, 'completed', adminNotes)}
                          className="bg-blue-600 hover:bg-blue-700"
                        >
                          Mark Completed
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleStatusUpdate(selectedBooking.id, 'no_show', adminNotes)}
                        >
                          Mark No Show
                        </Button>
                      </>
                    )}
                    
                    <Button
                      variant="outline"
                      onClick={() => handleStatusUpdate(selectedBooking.id, 'cancelled', adminNotes)}
                      className="text-red-600 border-red-200 hover:bg-red-50"
                    >
                      Cancel Booking
                    </Button>
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setSelectedBooking(null)}>
                  Close
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}