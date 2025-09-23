import { Card, CardContent } from "@/components/ui/card"
import { Clock, DollarSign, Globe, Zap } from "lucide-react"

export function WhyNearshoreSection() {
  const benefits = [
    {
      icon: Clock,
      title: "Time Zone Alignment",
      description: "Work with teams in similar time zones for real-time collaboration and faster decision-making.",
      stat: "6-8 hours",
      statLabel: "overlap daily",
    },
    {
      icon: DollarSign,
      title: "Cost Efficiency",
      description: "Reduce development costs by up to 60% while maintaining high-quality standards and expertise.",
      stat: "60%",
      statLabel: "cost savings",
    },
    {
      icon: Globe,
      title: "Cultural Compatibility",
      description: "Strong cultural alignment and excellent English proficiency ensure smooth communication.",
      stat: "95%",
      statLabel: "English fluency",
    },
    {
      icon: Zap,
      title: "Technical Excellence",
      description: "Access to top-tier Latin American talent with expertise in the latest technologies.",
      stat: "500+",
      statLabel: "certified engineers",
    },
  ]

  return (
    <section id="why-nearshore" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">Why Choose Nearshore?</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Discover the strategic advantages of nearshore development and why leading companies choose us as their
            trusted technology partner.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
          {benefits.map((benefit, index) => (
            <Card
              key={index}
              className="text-center group hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
            >
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-accent/20 transition-colors">
                  <benefit.icon className="h-8 w-8 text-accent" />
                </div>
                <div className="mb-4">
                  <div className="text-3xl font-bold text-accent">{benefit.stat}</div>
                  <div className="text-sm text-muted-foreground">{benefit.statLabel}</div>
                </div>
                <h3 className="text-lg font-semibold mb-3">{benefit.title}</h3>
                <p className="text-muted-foreground text-sm text-pretty">{benefit.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-card rounded-2xl p-8 md:p-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <img src="/global-software-development-team-collaboration.jpg" alt="Global collaboration" className="rounded-xl shadow-lg" />
            </div>
            <div>
              <h3 className="text-2xl font-bold mb-6">The Nearshore Advantage</h3>
              <p className="text-muted-foreground mb-6 text-pretty">
                Unlike offshore development, nearshore partnerships offer the perfect balance of cost savings and
                operational efficiency. Our teams work during your business hours, speak your language, and understand
                your market.
              </p>
              <div className="space-y-4">
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center mr-4 mt-0.5">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Seamless Integration</h4>
                    <p className="text-sm text-muted-foreground">
                      Our teams integrate with your existing workflows and tools
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center mr-4 mt-0.5">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Agile Methodology</h4>
                    <p className="text-sm text-muted-foreground">
                      Proven agile practices for faster delivery and better outcomes
                    </p>
                  </div>
                </div>
                <div className="flex items-start">
                  <div className="w-6 h-6 bg-accent/20 rounded-full flex items-center justify-center mr-4 mt-0.5">
                    <div className="w-2 h-2 bg-accent rounded-full" />
                  </div>
                  <div>
                    <h4 className="font-semibold mb-1">Quality Assurance</h4>
                    <p className="text-sm text-muted-foreground">Rigorous testing and quality control processes</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
