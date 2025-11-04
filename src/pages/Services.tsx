import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Clock, Scissors, Sparkles, Heart } from "lucide-react";
import { Link } from "react-router-dom";

export default function Services() {
  const serviceCategories = [
    {
      icon: Sparkles,
      title: "Installation Services",
      description: "Professional hair installations with flawless finish",
      services: [
        { name: "Frontal Installations", duration: "Contact for details", price: "GH₵ 180" },
        { name: "Closure Installations", duration: "Contact for details", price: "GH₵ 160" },
      ]
    },
    {
      icon: Scissors,
      title: "Sewins",
      description: "Expert ponytail styling for a sleek, elegant look", 
      services: [
        { name: "Sidepart / Middlepart", duration: "Contact for details", price: "GH₵ 250" },
        { name: "Versatile", duration: "Contact for details", price: "GH₵ 380" },
        { name: "REVAMP", duration: "Contact for details", price: "GH₵ 80-120" },
        { name: "Frontal Pony", duration: "Contact for details", price: "GH₵ 220", note: "Must arrive with hair cleaned, washed and blowdried" },
        { name: "Natural Pony", duration: "Contact for details", price: "GH₵ 150" },
        
      ]
    },
    {
      icon: Scissors,
      title: "Styling",
      description: "Expert ponytail styling for a sleek, elegant look", 
      services: [
        { name: "Curling", duration: "Contact for details", price: "GH₵ 60" },
        { name: "Crimping", duration: "Contact for details", price: "GH₵ 60" },
        { name: "Straightening", duration: "Contact for details", price: "GH₵ 60" },
      ]
    }
  ];

  return (
    <div className="min-h-screen pt-20 pb-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-dancing font-bold mb-6">Our Services</h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Select your preferred category below. Each service is delivered with expertise and care to enhance your beauty.
          </p>
        </div>

        {/* Service Categories */}
        <div className="space-y-16">
          {serviceCategories.map((category, index) => (
            <div key={index} className="max-w-6xl mx-auto">
              <div className="text-center mb-12">
                <category.icon className="h-16 w-16 text-primary mx-auto mb-4" />
                <h2 className="text-3xl font-dancing font-bold mb-3">{category.title}</h2>
                <p className="text-muted-foreground text-lg">{category.description}</p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                {category.services.map((service, serviceIndex) => (
                  <Card key={serviceIndex} className="card-luxury hover-lift">
                    <div className="text-center">
                      <h3 className="font-semibold text-4xl mb-2">{service.name}</h3>
                      <div className="flex items-center justify-center text-muted-foreground mb-3">
                        <Clock className="h-4 w-4 mr-1" />
                        <span className="text-sm">{service.duration}</span>
                      </div>
                      <div className="text-2xl font-bold text-gold mb-2">{service.price}</div>
                      {(service as any).note && (
                        <p className="text-xs text-muted-foreground italic mb-2">{(service as any).note}</p>
                      )}
                      <Link to="/book">
                        <Button size="sm" className="w-full bg-primary/20 hover:bg-primary/30 text-primary border border-primary/30">
                          Book Service
                        </Button>
                      </Link>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Additional Info */}
        <div className="mt-20 text-center">
          <Card className="card-luxury max-w-4xl mx-auto">
            <div className="flex items-center justify-center mb-4">
              <Heart className="h-8 w-8 text-primary mr-3" />
              <h3 className="text-2xl font-dancing font-bold">Ready to Book?</h3>
            </div>
            <p className="text-muted-foreground mb-6 text-lg">
              Please read all booking policies carefully before securing your appointment. 
              I can't wait to service you!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/book">
                <Button className="btn-hero">
                  Book Consultation
                </Button>
              </Link>
              <Link to="/contact">
                <Button variant="outline" className="border-primary/30 text-foreground hover:bg-primary/10">
                  Ask About Packages
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}