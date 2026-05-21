import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, ExternalLink } from "lucide-react"

export function CaseStudiesSection() {
  const caseStudies = [
    {
      title: "E-commerce Platform Transformation",
      client: "Fortune 500 Retailer",
      description:
        "Modernized legacy e-commerce platform, resulting in 300% increase in conversion rates and 50% reduction in page load times.",
      technologies: ["React", "Node.js", "AWS", "MongoDB"],
      results: ["300% conversion increase", "50% faster load times", "99.9% uptime"],
      image: "/modern-e-commerce-platform-dashboard.jpg",
    },
    {
      title: "Healthcare Management System",
      client: "Regional Healthcare Network",
      description:
        "Built comprehensive patient management system serving 100,000+ patients with HIPAA compliance and real-time analytics.",
      technologies: ["Angular", "Python", "PostgreSQL", "Docker"],
      results: ["100K+ patients served", "HIPAA compliant", "40% efficiency gain"],
      image: "/healthcare-management-system.png",
    },
    {
      title: "FinTech Mobile Application",
      client: "Digital Banking Startup",
      description:
        "Developed secure mobile banking app with biometric authentication, serving 50,000+ active users daily.",
      technologies: ["React Native", "Java", "Kubernetes", "Redis"],
      results: ["50K+ daily users", "Bank-grade security", "4.8 app store rating"],
      image: "/mobile-banking-app.png",
    },
  ]

  return (
    <section id="case-studies" className="py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">Success Stories</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Discover how we&apos;ve helped businesses transform their operations and achieve remarkable results through
            innovative software solutions.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {caseStudies.map((study, index) => (
            <Card key={index} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <div className="relative overflow-hidden rounded-t-lg">
                <img
                  src={study.image || "/placeholder.svg"}
                  alt={study.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/20 to-transparent" />
              </div>
              <CardContent className="p-6">
                <div className="mb-3">
                  <h3 className="text-lg font-semibold mb-1">{study.title}</h3>
                  <p className="text-sm text-accent">{study.client}</p>
                </div>
                <p className="text-muted-foreground text-sm mb-4 text-pretty">{study.description}</p>

                <div className="mb-4">
                  <h4 className="text-sm font-semibold mb-2">Technologies Used:</h4>
                  <div className="flex flex-wrap gap-2">
                    {study.technologies.map((tech, techIndex) => (
                      <span key={techIndex} className="px-2 py-1 bg-accent/10 text-accent text-xs rounded-md">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-6">
                  <h4 className="text-sm font-semibold mb-2">Key Results:</h4>
                  <ul className="space-y-1">
                    {study.results.map((result, resultIndex) => (
                      <li key={resultIndex} className="flex items-center text-xs">
                        <div className="w-1.5 h-1.5 bg-accent rounded-full mr-2" />
                        {result}
                      </li>
                    ))}
                  </ul>
                </div>

                <Button variant="outline" size="sm" className="group/btn bg-transparent">
                  View Case Study
                  <ExternalLink className="ml-2 h-3 w-3 group-hover/btn:translate-x-0.5 transition-transform" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center">
          <Button size="lg" className="bg-accent hover:bg-accent/90 text-accent-foreground group">
            View All Case Studies
            <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Button>
        </div>
      </div>
    </section>
  )
}
