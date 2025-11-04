import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Star, Calendar, Clock, Scissors, Sparkles, Users } from "lucide-react";
import heroSalon from "@/assets/hero.jpg";

export default function Home() {
  const features = [
    {
      icon: Calendar,
      title: "BUSINESS HOURS",
      description: "We are open Monday-Sunday 9am-5pm. Out-of-hours appointments are limited and only available upon request."
    },
    {
      icon: Scissors,
      title: "PREMIUM INSTALLATIONS",
      description: "Specializing in frontal installations, closure installations, sewins, and natural ponytails."
    },
    {
      icon: Sparkles,
      title: "FLAWLESS RESULTS",
      description: "Creating a smooth, flawless look with elegance in every detail."
    }
  ];

  const testimonials = [
    {
      name: "Sarah Johnson",
      text: "Absolutely love my new cut! The team here is incredibly talented.",
      rating: 5
    },
    {
      name: "Emily Davis", 
      text: "Best salon experience I've ever had. Professional and welcoming.",
      rating: 5
    },
    {
      name: "Rachel Wilson",
      text: "My hair has never looked better. Will definitely be coming back!",
      rating: 5
    }
  ];

  return (
    <div className="mt-7 min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-16 pb-20 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${heroSalon})` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-br from-background/70 via-background/60 to-muted/100"></div>
        <div className="top-20 container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-6xl md:text-8xl font-vibes font-normal mb-6">
              <span className="text-gold">Aangelstyles</span>
            </h1>
            <p className="text-md md:text-2xl text-muted-foreground mb-8 max-w-2xl mx-auto">
              I specialize in creating a smooth, flawless look. My goal is to bring elegance to every detail, making your style truly stand out.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/book">
                <Button className="btn-hero">
                  <Calendar className="mr-2 h-5 w-5" />
                  Book Appointment
                </Button>
              </Link>
              <Link to="/services">
                <Button variant="outline" className="border-primary/30 text-foreground hover:bg-primary/10 px-8 py-4 text-lg">
                  View Services
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-dancing font-bold mb-4">Welcome to Aangelstyles</h2>
            <p className="text-muted-foreground text-md max-w-2xl mx-auto">
              I am honoured to have you as my new or returning client and strive to enhance your beauty through my work to the best of my ability.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {features.map((feature, index) => (
              <Card key={index} className="card-luxury hover-lift text-center">
                <feature.icon className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-dancing font-bold mb-4">What Our Clients Say</h2>
            <p className="text-muted-foreground text-lg">Real reviews from real clients</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {testimonials.map((testimonial, index) => (
              <Card key={index} className="card-luxury">
                <div className="flex mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-muted-foreground mb-4 italic">"{testimonial.text}"</p>
                <p className="font-semibold text-foreground">- {testimonial.name}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary/10 to-accent/10">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-dancing font-bold mb-4">I Need an Appointment</h2>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Thank you for booking with me and I hope to have you in my chair soon!
          </p>
          <Link to="/book">
            <Button className="btn-hero">
              <Calendar className="mr-2 h-5 w-5" />
              Book Now
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}