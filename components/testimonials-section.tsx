import { Card, CardContent } from "@/components/ui/card"
import { Star } from "lucide-react"

export function TestimonialsSection() {
  const testimonials = [
    {
      name: "Sarah Johnson",
      role: "CTO",
      company: "TechStart Inc.",
      image: "/professional-woman-headshot.png",
      rating: 5,
      testimonial:
        "M14 inc transformed our development process. Their team integrated seamlessly with ours and delivered exceptional results ahead of schedule. The quality of their work is outstanding.",
    },
    {
      name: "Michael Chen",
      role: "VP of Engineering",
      company: "Global Retail Corp",
      image: "/professional-man-headshot.png",
      rating: 5,
      testimonial:
        "Working with M14 inc has been a game-changer. Their nearshore model provides the perfect balance of cost efficiency and quality. Communication is excellent and they truly understand our business needs.",
    },
    {
      name: "Emily Rodriguez",
      role: "Product Manager",
      company: "FinanceFlow",
      image: "/professional-woman-headshot.png",
      rating: 5,
      testimonial:
        "The team at M14 inc delivered our mobile app with incredible attention to detail. Their expertise in fintech regulations and security standards gave us complete confidence in the solution.",
    },
  ]

  return (
    <section className="py-20">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">What Our Clients Say</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Don&apos;t just take our word for it. Here&apos;s what industry leaders say about their experience working with M14
            inc.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-12">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
              <CardContent className="p-8">
                <div className="flex items-center mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-accent text-accent" />
                  ))}
                </div>
                <blockquote className="text-muted-foreground mb-6 text-pretty">&ldquo;{testimonial.testimonial}&rdquo;</blockquote>
                <div className="flex items-center">
                  <img
                    src={testimonial.image || "/placeholder.svg"}
                    alt={testimonial.name}
                    className="w-12 h-12 rounded-full mr-4"
                  />
                  <div>
                    <div className="font-semibold">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {testimonial.role}, {testimonial.company}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-accent/5 rounded-2xl p-8 md:p-12 text-center">
          <h3 className="text-2xl font-bold mb-4">Join Our Success Stories</h3>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto text-pretty">
            Ready to experience the M14 inc difference? Let&apos;s discuss how we can help accelerate your development goals
            and drive your business forward.
          </p>
          <div className="flex items-center justify-center space-x-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-accent">98%</div>
              <div className="text-sm text-muted-foreground">Client Satisfaction</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-accent">4.9/5</div>
              <div className="text-sm text-muted-foreground">Average Rating</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-accent">95%</div>
              <div className="text-sm text-muted-foreground">Client Retention</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
