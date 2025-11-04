import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Clock, User, Phone, Mail, Search, Filter, MessageSquare, Check, X, LogOut } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import type { Database } from "@/types/supabase";
import { sendEmail } from "@/lib/email";

type Booking = Database['public']['Tables']['bookings']['Row'];

export default function Dashboard() {
  const { toast } = useToast();
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("all");
  const [appointments, setAppointments] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch bookings from Supabase
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('bookings')
          .select('*')
          .order('appointment_date', { ascending: true })
          .order('appointment_time', { ascending: true });

        if (error) {
          console.error('Error fetching bookings:', error);
          toast({
            title: "Error",
            description: "Failed to load bookings. Please refresh the page.",
            variant: "destructive",
          });
          return;
        }

        setAppointments(data || []);
      } catch (error) {
        console.error('Error fetching bookings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();

    // Set up real-time subscription
    const channel = supabase
      .channel('bookings_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'bookings'
        },
        () => {
          // Refetch bookings on any change
          fetchData();
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [toast]);


  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'bg-success/20 text-success border-success/30';
      case 'pending_payment': return 'bg-accent/20 text-accent border-accent/30';
      case 'payment_submitted': return 'bg-primary/20 text-primary border-primary/30';
      case 'payment_approved': return 'bg-success/20 text-success border-success/30';
      case 'payment_rejected': return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'cancelled': return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'completed': return 'bg-muted/20 text-muted-foreground border-muted/30';
      case 'no_show': return 'bg-destructive/20 text-destructive border-destructive/30';
      default: return 'bg-muted/20 text-muted-foreground border-muted/30';
    }
  };

  const formatStatus = (status: string) => {
    return status.split('_').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
  };

  const handleStatusUpdate = async (appointmentId: string, newStatus: Database['public']['Enums']['booking_status']) => {
    try {
      // Find the booking before updating
      const booking = appointments.find(a => a.id === appointmentId);
      if (!booking) return;

      const { error } = await supabase
        .from('bookings')
        .update({ status: newStatus })
        .eq('id', appointmentId);

      if (error) {
        console.error('Error updating booking:', error);
        toast({
          title: "Error",
          description: "Failed to update booking status.",
          variant: "destructive",
        });
        return;
      }

      // Update local state immediately for instant UI update
      setAppointments(prevAppointments => 
        prevAppointments.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, status: newStatus }
            : apt
        )
      );

      // Send email on confirmation
      if (newStatus === 'confirmed') {
        try {
          await sendEmail('booking_confirmed', {
            to: booking.email,
            clientName: booking.client_name,
            serviceName: booking.service_name,
            date: booking.appointment_date,
            time: booking.appointment_time,
            bookingId: booking.id
          });
        } catch (emailError) {
          console.error('Failed to send confirmation email:', emailError);
          // Don't fail the status update if email fails
        }
      }

      toast({
        title: "Booking Updated",
        description: `Booking status changed to ${formatStatus(newStatus)}. ${newStatus === 'confirmed' ? 'Confirmation email sent.' : ''}`,
      });
    } catch (error) {
      console.error('Error updating booking:', error);
    }
  };

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = appointment.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         appointment.phone.includes(searchTerm) ||
                         appointment.service_name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || appointment.status === statusFilter;
    
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    const weekFromNow = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
    
    const matchesDate = dateFilter === "all" || 
                       (dateFilter === "today" && appointment.appointment_date === today) ||
                       (dateFilter === "tomorrow" && appointment.appointment_date === tomorrow) ||
                       (dateFilter === "week" && appointment.appointment_date >= today && appointment.appointment_date <= weekFromNow);
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  // Calculate stats
  const today = new Date().toISOString().split('T')[0];
  const weekFromNow = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0];
  
  const todayAppointments = appointments.filter(a => a.appointment_date === today && a.status !== 'cancelled').length;
  const weekAppointments = appointments.filter(a => a.appointment_date >= today && a.appointment_date <= weekFromNow && a.status !== 'cancelled').length;
  const pendingAppointments = appointments.filter(a => ['pending_payment', 'payment_submitted'].includes(a.status)).length;
  const todayRevenue = appointments
    .filter(a => a.appointment_date === today && ['confirmed', 'completed'].includes(a.status))
    .reduce((sum, a) => sum + (a.price || 0), 0);

  const sendSmsReminder = async (appointmentId: string) => {
    try {
      const booking = appointments.find(a => a.id === appointmentId);
      if (!booking) return;

      // Send email reminder
      await sendEmail('booking_reminder', {
        to: booking.email,
        clientName: booking.client_name,
        serviceName: booking.service_name,
        date: booking.appointment_date,
        time: booking.appointment_time,
        bookingId: booking.id
      });

      toast({
        title: "Reminder Sent",
        description: "Email reminder has been sent to the client.",
      });
    } catch (error) {
      console.error('Failed to send reminder:', error);
      toast({
        title: "Error",
        description: "Failed to send reminder. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleLogout = async () => {
    await signOut();
    toast({
      title: "Logged out",
      description: "You have been successfully logged out.",
    });
    navigate('/login');
  };

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-dancing font-bold mb-4">Appointment Dashboard</h1>
            <p className="text-muted-foreground text-lg">
              Manage your bookings, send reminders, and track appointment status.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{user?.email}</p>
              <p className="text-xs text-muted-foreground">Admin</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <Card className="card-luxury text-center">
            <h3 className="font-semibold text-sm text-muted-foreground mb-2">Today's Appointments</h3>
            <p className="text-3xl font-bold text-primary">{loading ? '...' : todayAppointments}</p>
          </Card>
          <Card className="card-luxury text-center">
            <h3 className="font-semibold text-sm text-muted-foreground mb-2">This Week</h3>
            <p className="text-3xl font-bold text-primary">{loading ? '...' : weekAppointments}</p>
          </Card>
          <Card className="card-luxury text-center">
            <h3 className="font-semibold text-sm text-muted-foreground mb-2">Pending</h3>
            <p className="text-3xl font-bold text-accent">{loading ? '...' : pendingAppointments}</p>
          </Card>
          <Card className="card-luxury text-center">
            <h3 className="font-semibold text-sm text-muted-foreground mb-2">Revenue Today</h3>
            <p className="text-3xl font-bold text-success">{loading ? '...' : `GH₵${todayRevenue.toFixed(2)}`}</p>
          </Card>
        </div>

        {/* Filters */}
        <Card className="card-luxury mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name, phone, or service..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="input-luxury pl-10"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="input-luxury w-40">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending_payment">Pending Payment</SelectItem>
                  <SelectItem value="payment_submitted">Payment Submitted</SelectItem>
                  <SelectItem value="payment_approved">Payment Approved</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
              <Select value={dateFilter} onValueChange={setDateFilter}>
                <SelectTrigger className="input-luxury w-40">
                  <SelectValue placeholder="Date" />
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

        {/* Appointments List */}
        <div className="space-y-4">
          {loading ? (
            <Card className="card-luxury text-center py-12">
              <p className="text-muted-foreground">Loading bookings...</p>
            </Card>
          ) : filteredAppointments.map((appointment) => (
            <Card key={appointment.id} className="card-luxury">
              <div className="flex flex-col lg:flex-row lg:items-center gap-6">
                {/* Client Info */}
                <div className="flex-1">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-lg">{appointment.client_name}</h3>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-1">
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {appointment.phone}
                        </span>
                        <span className="flex items-center gap-1">
                          <Mail className="h-3 w-3" />
                          {appointment.email}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Appointment Details */}
                <div className="lg:w-80">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-muted-foreground">Service:</span>
                      <p className="font-medium">{appointment.service_name}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Stylist:</span>
                      <p className="font-medium">{appointment.stylist_name}</p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Date:</span>
                      <p className="font-medium flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {new Date(appointment.appointment_date).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Time:</span>
                      <p className="font-medium flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {appointment.appointment_time}
                      </p>
                    </div>
                  </div>
                  
                  {appointment.client_notes && (
                    <div className="mt-3">
                      <span className="text-muted-foreground text-sm">Client Notes:</span>
                      <p className="text-sm italic bg-muted/30 p-2 rounded mt-1">{appointment.client_notes}</p>
                    </div>
                  )}
                  {appointment.admin_notes && (
                    <div className="mt-3">
                      <span className="text-muted-foreground text-sm">Admin Notes:</span>
                      <p className="text-sm italic bg-accent/30 p-2 rounded mt-1">{appointment.admin_notes}</p>
                    </div>
                  )}
                </div>

                {/* Status & Actions */}
                <div className="lg:w-48 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <Badge className={getStatusColor(appointment.status)}>
                      {formatStatus(appointment.status)}
                    </Badge>
                    <span className="font-bold text-primary">GH₵{appointment.price?.toFixed(2) || '0.00'}</span>
                  </div>
                  
                  <div className="flex gap-2">
                    {appointment.status === 'payment_submitted' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(appointment.id, 'payment_approved')}
                          className="flex-1 bg-success/20 hover:bg-success/30 text-success border border-success/30"
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusUpdate(appointment.id, 'payment_rejected')}
                          className="flex-1 border-destructive/30 text-destructive hover:bg-destructive/10"
                        >
                          <X className="h-3 w-3 mr-1" />
                          Reject
                        </Button>
                      </>
                    )}
                    
                    {appointment.status === 'payment_approved' && (
                      <Button
                        size="sm"
                        onClick={() => handleStatusUpdate(appointment.id, 'confirmed')}
                        className="w-full bg-success/20 hover:bg-success/30 text-success border border-success/30"
                      >
                        <Check className="h-3 w-3 mr-1" />
                        Confirm Booking
                      </Button>
                    )}
                    
                    {appointment.status === 'confirmed' && (
                      <>
                        <Button
                          size="sm"
                          onClick={() => sendSmsReminder(appointment.id)}
                          className="flex-1 bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30"
                        >
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Remind
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => handleStatusUpdate(appointment.id, 'completed')}
                          className="flex-1 bg-success/20 hover:bg-success/30 text-success border border-success/30"
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Complete
                        </Button>
                      </>
                    )}

                    {['pending_payment', 'payment_rejected'].includes(appointment.status) && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleStatusUpdate(appointment.id, 'cancelled')}
                        className="w-full border-destructive/30 text-destructive hover:bg-destructive/10"
                      >
                        <X className="h-3 w-3 mr-1" />
                        Cancel
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {filteredAppointments.length === 0 && (
          <Card className="card-luxury text-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No appointments found</h3>
            <p className="text-muted-foreground">
              {searchTerm || statusFilter !== "all" || dateFilter !== "all"
                ? "Try adjusting your filters to see more results."
                : "No appointments scheduled yet."}
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
