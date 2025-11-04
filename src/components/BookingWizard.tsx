import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  MessageSquare, 
  AlertCircle, 
  DollarSign, 
  Info, 
  CheckCircle,
  Upload,
  CreditCard,
  FileText,
  ArrowLeft,
  ArrowRight,
  Loader2
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { BookingFormData, BookingStep, Booking, PaymentProof } from '@/types/booking';
import { 
  getServices, 
  getStylists, 
  createBooking, 
  createPaymentProof, 
  uploadPaymentReceipt,
  updateBookingPaymentProof,
  createNotification 
} from '@/lib/supabase-services';
import { sendEmail } from '@/lib/email';

// Services and stylists will be loaded from Supabase

const TIME_SLOTS = [
  "9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
  "12:00 PM", "12:30 PM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM",
  "3:00 PM", "3:30 PM", "4:00 PM", "4:30 PM", "5:00 PM"
];

export default function BookingWizard() {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [bookingId, setBookingId] = useState<string>('');
  const [services, setServices] = useState<Array<{ id: string; name: string; duration: string; price: number }>>([]);
  const [stylists, setStylists] = useState<Array<{ id: string; name: string; display_name: string }>>([]);
  
  const [formData, setFormData] = useState<BookingFormData>({
    name: "",
    email: "",
    phone: "",
    service: "",
    stylist: "",
    date: "",
    time: "",
    notes: ""
  });

  const [paymentData, setPaymentData] = useState<Partial<PaymentProof>>({
    paymentMethod: 'momo',
    amount: 50,
    transactionRef: '',
    notes: ''
  });

  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const steps: BookingStep[] = [
    {
      step: 1,
      title: "Booking Details",
      description: "Enter your personal information and select service",
      completed: currentStep > 1,
      current: currentStep === 1
    },
    {
      step: 2,
      title: "Payment Information",
      description: "Submit your ₵50 deposit payment proof",
      completed: currentStep > 2,
      current: currentStep === 2
    },
    {
      step: 3,
      title: "Confirmation",
      description: "Review and confirm your booking",
      completed: currentStep > 3,
      current: currentStep === 3
    }
  ];

  // Load services and stylists on component mount
  useEffect(() => {
    async function loadData() {
      try {
        const [servicesData, stylistsData] = await Promise.all([
          getServices(),
          getStylists()
        ]);
        setServices(servicesData);
        setStylists(stylistsData);
        
        // Set default stylist if available
        if (stylistsData.length > 0 && !formData.stylist) {
          setFormData(prev => ({ ...prev, stylist: stylistsData[0].name }));
        }
      } catch (error) {
        console.error('Error loading data:', error);
        toast({
          title: "Error loading services",
          description: "Please refresh the page and try again.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    }
    
    loadData();
  }, []);

  const selectedService = services.find(s => s.name === formData.service || s.id === formData.service);
  const selectedStylist = stylists.find(s => s.name === formData.stylist || s.id === formData.stylist);
  const today = new Date().toISOString().split('T')[0];

  const handleInputChange = (field: keyof BookingFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePaymentChange = (field: keyof PaymentProof, value: string | number) => {
    setPaymentData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Validate file type (images and PDFs)
      const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
      if (!validTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload an image (JPG, PNG) or PDF file.",
          variant: "destructive"
        });
        return;
      }
      
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 5MB.",
          variant: "destructive"
        });
        return;
      }
      
      setUploadedFile(file);
    }
  };

  const validateStep1 = (): boolean => {
    const required = ['name', 'email', 'phone', 'service', 'date', 'time'];
    return required.every(field => formData[field as keyof BookingFormData].trim() !== '');
  };

  const validateStep2 = (): boolean => {
    return !!(uploadedFile && paymentData.transactionRef && paymentData.paymentMethod);
  };

  const nextStep = () => {
    if (currentStep === 1 && !validateStep1()) {
      toast({
        title: "Please fill all required fields",
        description: "All fields marked with * are required.",
        variant: "destructive"
      });
      return;
    }
    
    if (currentStep === 2 && !validateStep2()) {
      toast({
        title: "Please complete payment submission",
        description: "Upload your payment receipt and enter transaction reference.",
        variant: "destructive"
      });
      return;
    }
    
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const submitBooking = async () => {
    if (!validateStep1() || !validateStep2()) return;
    
    setIsSubmitting(true);
    
    try {
      // Step 1: Create the booking
      const bookingData = {
        clientName: formData.name,
        email: formData.email,
        phone: formData.phone,
        serviceName: selectedService?.name || formData.service,
        serviceId: selectedService?.id,
        stylistName: selectedStylist?.display_name || "Aangelstyles",
        stylistId: selectedStylist?.id,
        date: formData.date,
        time: formData.time,
        duration: selectedService?.duration,
        price: selectedService?.price,
        notes: formData.notes,
        depositRequired: 50
      };
      
      const booking = await createBooking(bookingData);
      setBookingId(booking.id);
      
      // Step 2: Create payment proof
      const paymentProof = await createPaymentProof({
        paymentMethod: paymentData.paymentMethod!,
        transactionRef: paymentData.transactionRef!,
        amount: 50,
        fileName: uploadedFile?.name,
        notes: paymentData.notes
      });
      
      // Step 3: Upload file if provided
      if (uploadedFile) {
        await uploadPaymentReceipt(uploadedFile, paymentProof.id);
      }
      
      // Step 4: Link payment proof to booking
      await updateBookingPaymentProof(booking.id, paymentProof.id);
      
      // Step 5: Create admin notification
      await createNotification({
        type: 'payment_submitted',
        title: 'New Payment Submitted',
        message: `${formData.name} submitted payment proof for ${bookingData.serviceName}`,
        bookingId: booking.id
      });
      
      // Step 6: Send confirmation email to client
      try {
        await sendEmail('booking_submitted', {
          to: formData.email,
          clientName: formData.name,
          serviceName: bookingData.serviceName,
          date: formData.date,
          time: formData.time,
          bookingId: booking.id
        });
      } catch (emailError) {
        console.error('Failed to send confirmation email:', emailError);
        // Don't fail the booking if email fails
      }
      
      toast({
        title: "Booking Submitted Successfully!",
        description: "Your payment proof has been submitted. Check your email for confirmation.",
      });
      
      setCurrentStep(4); // Success step
      
    } catch (error) {
      console.error('Error submitting booking:', error);
      toast({
        title: "Error submitting booking",
        description: "Please try again or contact support.",
        variant: "destructive"
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card className="card-luxury text-center py-12">
            <Loader2 className="h-16 w-16 text-primary mx-auto mb-6 animate-spin" />
            <h2 className="text-2xl font-dancing font-bold mb-4">Loading Services...</h2>
            <p className="text-muted-foreground">
              Please wait while we load available services and stylists.
            </p>
          </Card>
        </div>
      </div>
    );
  }

  if (currentStep === 4) {
    return (
      <div className="min-h-screen pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-2xl">
          <Card className="card-luxury text-center py-12">
            <CheckCircle className="h-16 w-16 text-success mx-auto mb-6" />
            <h1 className="text-3xl font-dancing font-bold mb-4">Booking Submitted!</h1>
            <p className="text-muted-foreground mb-6">
              Your booking request has been submitted successfully. We'll review your payment proof and notify you within 24 hours.
            </p>
            <div className="bg-muted/20 p-4 rounded-lg mb-6">
              <p className="text-sm"><strong>Booking ID:</strong> {bookingId}</p>
              <p className="text-sm"><strong>Service:</strong> {selectedService?.name}</p>
              <p className="text-sm"><strong>Date & Time:</strong> {formData.date} at {formData.time}</p>
            </div>
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                📧 A confirmation email has been sent to {formData.email}
              </p>
              <p className="text-sm text-muted-foreground">
                📱 You'll receive SMS updates on your booking status
              </p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-dancing font-bold mb-6">Book Your Appointment</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Schedule your appointment with Aangelstyles. Please read all booking policies carefully before securing your appointment.
          </p>
        </div>

        {/* Booking Policies Card */}
        <div className="max-w-4xl mx-auto mb-8">
          <Card className="card-luxury bg-accent/5 border-primary/20">
            <div className="space-y-6">
              <h2 className="text-2xl font-dancing font-semibold text-center mb-6">Booking Policies</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="flex gap-3">
                  <Clock className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-1">BUSINESS HOURS</h3>
                    <p className="text-sm text-muted-foreground">Monday-Sunday: 9am-5pm<br/>Out-of-hours appointments are limited and only available upon request.</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <DollarSign className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-1">DEPOSITS</h3>
                    <p className="text-sm text-muted-foreground">A GH₵ 50 deposit is required to secure your slot. Deposits are non-refundable if you cancel your appointment.</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <AlertCircle className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-1">LATENESS & CANCELLATIONS</h3>
                    <p className="text-sm text-muted-foreground">20 minute grace period allowed. After 20 minutes, your appointment will be cancelled and deposit forfeited. 24 hours' notice required for cancellations.</p>
                  </div>
                </div>
                
                <div className="flex gap-3">
                  <Info className="h-5 w-5 text-primary mt-1 flex-shrink-0" />
                  <div>
                    <h3 className="font-semibold mb-1">IMPORTANT NOTES</h3>
                    <p className="text-sm text-muted-foreground">For cornrows or frontal ponytails: You MUST arrive with hair cleaned, washed and blowdried. I DO NOT work on unwashed hair.</p>
                  </div>
                </div>
              </div>
              
              <p className="text-center text-sm text-muted-foreground italic">By booking, you are agreeing to these policies.</p>
            </div>
          </Card>
        </div>

        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            {steps.map((step, index) => (
              <div
                key={step.step}
                className={`flex items-center ${index < steps.length - 1 ? 'flex-1' : ''}`}
              >
                <div className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${
                      step.completed
                        ? 'bg-success text-success-foreground'
                        : step.current
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted text-muted-foreground'
                    }`}
                  >
                    {step.completed ? (
                      <CheckCircle className="w-4 h-4" />
                    ) : (
                      step.step
                    )}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-semibold">{step.title}</p>
                    <p className="text-xs text-muted-foreground">{step.description}</p>
                  </div>
                </div>
                {index < steps.length - 1 && (
                  <div className="flex-1 mx-4">
                    <div
                      className={`h-0.5 ${
                        step.completed ? 'bg-success' : 'bg-muted'
                      }`}
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
          <Progress value={(currentStep / 3) * 100} className="h-2" />
        </div>

        <Card className="card-luxury">
          {/* Step 1: Booking Details */}
          {currentStep === 1 && (
            <div className="space-y-8">
              <h2 className="text-2xl font-dancing font-semibold">Booking Details</h2>
              
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <User className="mr-2 h-5 w-5 text-primary" />
                  Personal Information
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="name">Full Name *</Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={(e) => handleInputChange("name", e.target.value)}
                      className="mt-2"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange("email", e.target.value)}
                      className="mt-2"
                      required
                    />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="phone">Phone Number *</Label>
                    <Input
                      id="phone"
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleInputChange("phone", e.target.value)}
                      className="mt-2"
                      placeholder="0XXXXXXXXX"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Service Selection */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Calendar className="mr-2 h-5 w-5 text-primary" />
                  Service Selection
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="service">Select Service *</Label>
                    <Select value={formData.service} onValueChange={(value) => handleInputChange("service", value)} required>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Choose a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map((service) => (
                          <SelectItem key={service.id} value={service.name}>
                            <div className="flex flex-col">
                              <span>{service.name}</span>
                              <span className="text-sm text-muted-foreground">
                                {service.duration} • ₵{service.price}
                              </span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Stylist</Label>
                    <div className="mt-2 p-3 bg-muted/20 rounded-md">
                      <p className="font-medium">{selectedStylist?.display_name || "Aangelstyles"}</p>
                      <p className="text-sm text-muted-foreground">Primary Stylist</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Date & Time */}
              <div>
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Clock className="mr-2 h-5 w-5 text-primary" />
                  Date & Time
                </h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Preferred Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleInputChange("date", e.target.value)}
                      min={today}
                      className="mt-2"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="time">Preferred Time *</Label>
                    <Select value={formData.time} onValueChange={(value) => handleInputChange("time", value)} required>
                      <SelectTrigger className="mt-2">
                        <SelectValue placeholder="Choose a time" />
                      </SelectTrigger>
                      <SelectContent>
                        {TIME_SLOTS.map((time) => (
                          <SelectItem key={time} value={time}>
                            {time}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              {/* Notes */}
              <div>
                <Label htmlFor="notes">Special Requests or Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => handleInputChange("notes", e.target.value)}
                  className="mt-2"
                  placeholder="Any special requests, hair concerns, or if you need an out-of-hours appointment..."
                />
              </div>
            </div>
          )}

          {/* Step 2: Payment Information */}
          {currentStep === 2 && (
            <div className="space-y-8">
              <h2 className="text-2xl font-dancing font-semibold">Payment Information</h2>
              
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-6">
                <div className="flex items-start gap-3">
                  <DollarSign className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold mb-2">Deposit Payment Required</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      A non-refundable deposit of <strong>₵50</strong> is required to secure your appointment.
                      Please make the payment and upload your receipt below.
                    </p>
                    <div className="space-y-2 text-sm">
                      <p><strong>Mobile Money (MTN):</strong> 0593223083 (Aangelstyles)</p>
                      <p><strong>Bank Transfer:</strong> Available on request</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        💡 <strong>Tip:</strong> Use your phone number as reference when making payment
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid gap-6">
                <div>
                  <Label htmlFor="paymentMethod">Payment Method *</Label>
                  <Select 
                    value={paymentData.paymentMethod} 
                    onValueChange={(value) => handlePaymentChange("paymentMethod", value)}
                  >
                    <SelectTrigger className="mt-2">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="momo">Mobile Money (MTN/Vodafone/AirtelTigo)</SelectItem>
                      <SelectItem value="bank_transfer">Bank Transfer</SelectItem>
                      <SelectItem value="cash">Cash Payment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="transactionRef">Transaction Reference *</Label>
                  <Input
                    id="transactionRef"
                    value={paymentData.transactionRef}
                    onChange={(e) => handlePaymentChange("transactionRef", e.target.value)}
                    className="mt-2"
                    placeholder="Enter transaction ID or reference number"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="receipt">Upload Payment Receipt *</Label>
                  <div className="mt-2">
                    <input
                      type="file"
                      id="receipt"
                      accept="image/*,application/pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                    <label
                      htmlFor="receipt"
                      className="flex flex-col items-center justify-center border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 cursor-pointer hover:border-primary/50 transition-colors"
                    >
                      <Upload className="h-10 w-10 text-muted-foreground mb-4" />
                      {uploadedFile ? (
                        <div className="text-center">
                          <p className="font-medium text-success">{uploadedFile.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {(uploadedFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      ) : (
                        <div className="text-center">
                          <p className="font-medium">Click to upload receipt</p>
                          <p className="text-sm text-muted-foreground">
                            PNG, JPG or PDF (Max 5MB)
                          </p>
                        </div>
                      )}
                    </label>
                  </div>
                </div>

                <div>
                  <Label htmlFor="paymentNotes">Additional Notes</Label>
                  <Textarea
                    id="paymentNotes"
                    value={paymentData.notes}
                    onChange={(e) => handlePaymentChange("notes", e.target.value)}
                    className="mt-2"
                    placeholder="Any additional information about your payment..."
                  />
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {currentStep === 3 && (
            <div className="space-y-8">
              <h2 className="text-2xl font-dancing font-semibold">Review & Confirm</h2>
              
              <div className="grid gap-6">
                {/* Booking Summary */}
                <div className="bg-muted/20 p-6 rounded-lg">
                  <h3 className="font-semibold mb-4">Booking Summary</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Client Name</p>
                      <p className="font-medium">{formData.name}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Email</p>
                      <p className="font-medium">{formData.email}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Phone</p>
                      <p className="font-medium">{formData.phone}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Service</p>
                      <p className="font-medium">{selectedService?.name}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Date</p>
                      <p className="font-medium">{formData.date}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Time</p>
                      <p className="font-medium">{formData.time}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p className="font-medium">{selectedService?.duration}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Price</p>
                      <p className="font-medium">₵{selectedService?.price}</p>
                    </div>
                  </div>
                </div>

                {/* Payment Summary */}
                <div className="bg-success/10 border border-success/20 p-6 rounded-lg">
                  <h3 className="font-semibold mb-4">Payment Information</h3>
                  <div className="grid md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Payment Method</p>
                      <p className="font-medium capitalize">
                        {paymentData.paymentMethod?.replace('_', ' ')}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Transaction Reference</p>
                      <p className="font-medium">{paymentData.transactionRef}</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Deposit Amount</p>
                      <p className="font-medium">₵50</p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Receipt</p>
                      <p className="font-medium text-success">
                        {uploadedFile?.name} ✓
                      </p>
                    </div>
                  </div>
                </div>

                {/* Important Notice */}
                <div className="bg-amber-50 border border-amber-200 p-4 rounded-lg">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-semibold text-amber-800 mb-2">Important:</p>
                      <ul className="space-y-1 text-amber-700">
                        <li>• Your booking will be reviewed within 24 hours</li>
                        <li>• You'll receive SMS/Email notification once approved</li>
                        <li>• The ₵50 deposit is non-refundable if you cancel</li>
                        <li>• Please arrive on time (20-minute grace period)</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between pt-8 border-t">
            {currentStep > 1 && (
              <Button variant="outline" onClick={prevStep}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>
            )}
            
            <div className="ml-auto">
              {currentStep < 3 ? (
                <Button onClick={nextStep}>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  onClick={submitBooking} 
                  disabled={isSubmitting}
                  className="bg-success hover:bg-success/90"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Confirm Booking
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}