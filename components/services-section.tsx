import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Code, Users, Cog, MessageSquare, ArrowRight } from "lucide-react"

export function ServicesSection() {
  const services = [
    {
      icon: Code,
      title: "Custom Software Development",
      description:
        "End-to-end development of web applications, mobile apps, and enterprise software tailored to your specific business needs.",
      features: ["Full-stack development", "API integration", "Database design", "Quality assurance"],
    },
    {
      icon: Users,
      title: "Staff Augmentation",
      description:
        "Scale your development team quickly with our pre-vetted engineers who integrate seamlessly with your existing processes.",
      features: ["Flexible scaling", "Quick onboarding", "Cultural fit", "Long-term partnerships"],
    },
    {
      icon: Cog,
      title: "Dedicated Teams",
      description:
        "Get a complete development team dedicated exclusively to your project, managed by experienced project leads.",
      features: ["Project management", "Agile methodology", "Regular reporting", "Direct communication"],
    },
    {
      icon: MessageSquare,
      title: "Technology Consulting",
      description:
        "Strategic guidance on technology decisions, architecture design, and digital transformation initiatives.",
      features: ["Architecture review", "Technology roadmap", "Best practices", "Performance optimization"],
    },
  ]

  return (
    <section id="services" className="py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">Our Services</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Comprehensive software development solutions designed to accelerate your business growth and digital
            transformation journey.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {services.map((service, index) => (
            <Card key={index} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardHeader>
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 group-hover:bg-accent/20 transition-colors">
                  <service.icon className="h-6 w-6 text-accent" />
                </div>
                <CardTitle className="text-xl">{service.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-6 text-pretty">{service.description}</p>
                <ul className="space-y-2 mb-6">
                  {service.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center text-sm">
                      <div className="w-1.5 h-1.5 bg-accent rounded-full mr-3" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button variant="outline" className="group/btn bg-transparent">
                  Learn More
                  <ArrowRight className="ml-2 h-4 w-4 group-hover/btn:translate-x-1 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  )
}
