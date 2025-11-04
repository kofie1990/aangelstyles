import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Phone, Mail, Clock, Instagram, Facebook } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

export default function Contact() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: ""
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Simulate contact form submission
    console.log("Contact form data:", formData);
    
    toast({
      title: "Message Sent Successfully!",
      description: "We'll get back to you within 24 hours.",
    });

    // Reset form
    setFormData({ name: "", email: "", phone: "", message: "" });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const businessHours = [
    { day: "Monday", hours: "9:00 AM - 8:00 PM" },
    { day: "Tuesday", hours: "9:00 AM - 8:00 PM" },
    { day: "Wednesday", hours: "9:00 AM - 8:00 PM" },
    { day: "Thursday", hours: "9:00 AM - 8:00 PM" },
    { day: "Friday", hours: "9:00 AM - 8:00 PM" },
    { day: "Saturday", hours: "8:00 AM - 6:00 PM" },
    { day: "Sunday", hours: "Closed" }
  ];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-dancing font-bold mb-6">Get In Touch</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We'd love to hear from you. Send us a message and we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 max-w-6xl mx-auto">
          {/* Contact Form */}
          <Card className="card-luxury">
            <h2 className="text-2xl font-dancing font-bold mb-6">Send us a Message</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  className="input-luxury mt-2"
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
                  className="input-luxury mt-2"
                  required
                />
              </div>

              <div>
                <Label htmlFor="phone">Phone Number</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => handleInputChange("phone", e.target.value)}
                  className="input-luxury mt-2"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <Label htmlFor="message">Message *</Label>
                <Textarea
                  id="message"
                  value={formData.message}
                  onChange={(e) => handleInputChange("message", e.target.value)}
                  className="input-luxury mt-2 min-h-32"
                  placeholder="Tell us how we can help you..."
                  required
                />
              </div>

              <Button type="submit" className="btn-hero w-full">
                <Mail className="mr-2 h-5 w-5" />
                Send Message
              </Button>
            </form>
          </Card>

          {/* Contact Information */}
          <div className="space-y-8">
            {/* Location & Contact */}
            <Card className="card-luxury">
              <h2 className="text-2xl font-dancing font-bold mb-6">Visit Our Studio</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <MapPin className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">Address</h3>
                    <p className="text-muted-foreground">
                      123 Beauty Boulevard<br />
                      Downtown District<br />
                      City, State 12345
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Phone className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">Phone</h3>
                    <p className="text-muted-foreground">(555) 123-HAIR</p>
                    <p className="text-sm text-muted-foreground">Call or text for appointments</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <Mail className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold mb-1">Email</h3>
                    <p className="text-muted-foreground">hello@hairstudio.com</p>
                    <p className="text-sm text-muted-foreground">We respond within 24 hours</p>
                  </div>
                </div>
              </div>
            </Card>

            {/* Business Hours */}
            <Card className="card-luxury">
              <h2 className="text-2xl font-dancing font-bold mb-6 flex items-center">
                <Clock className="mr-2 h-6 w-6 text-primary" />
                Business Hours
              </h2>
              <div className="space-y-3">
                {businessHours.map((schedule, index) => (
                  <div key={index} className="flex justify-between items-center py-2 border-b border-border/30 last:border-b-0">
                    <span className={`font-medium ${schedule.day === 'Sunday' ? 'text-muted-foreground' : ''}`}>
                      {schedule.day}
                    </span>
                    <span className={`${schedule.hours === 'Closed' ? 'text-muted-foreground' : 'text-foreground'}`}>
                      {schedule.hours}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Emergency appointments may be available outside regular hours. Please call to inquire.
              </p>
            </Card>

            {/* Social Media */}
            <Card className="card-luxury">
              <h2 className="text-2xl font-dancing font-bold mb-6">Follow Us</h2>
              <div className="flex gap-4">
                <Button variant="outline" className="border-primary/30 hover:bg-primary/10 flex-1">
                  <Instagram className="mr-2 h-4 w-4" />
                  Instagram
                </Button>
                <Button variant="outline" className="border-primary/30 hover:bg-primary/10 flex-1">
                  <Facebook className="mr-2 h-4 w-4" />
                  Facebook
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                Follow us for style inspiration, behind-the-scenes content, and special offers!
              </p>
            </Card>
          </div>
        </div>

        {/* Map Placeholder */}
        <Card className="card-luxury mt-12">
          <div className="h-64 bg-muted/20 rounded-xl flex items-center justify-center">
            <div className="text-center">
              <MapPin className="h-12 w-12 text-primary mx-auto mb-4" />
              <h3 className="text-xl font-semibold mb-2">Interactive Map</h3>
              <p className="text-muted-foreground">
                Google Maps integration would be displayed here<br />
                showing the exact location of Hair Studio
              </p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}