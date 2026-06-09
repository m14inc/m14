import { Card, CardContent } from "@/components/ui/card"
import { Users, Target, Award } from "lucide-react"

export function AboutSection() {
  return (
    <section id="about" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">About M14 inc</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            We are a leading nearshore software development company dedicated to helping U.S. and global businesses
            scale their technology capabilities with top-tier talent.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card className="text-center group hover:shadow-lg transition-shadow">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-accent/20 transition-colors">
                <Users className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Expert Team</h3>
              <p className="text-muted-foreground">
                Our carefully vetted engineers bring years of experience in cutting-edge technologies and proven track
                records of successful project delivery.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center group hover:shadow-lg transition-shadow">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-accent/20 transition-colors">
                <Target className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Mission-Driven</h3>
              <p className="text-muted-foreground">
                We&apos;re committed to bridging the gap between exceptional talent and innovative companies, creating
                lasting partnerships that drive mutual success.
              </p>
            </CardContent>
          </Card>

          <Card className="text-center group hover:shadow-lg transition-shadow">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-accent/20 transition-colors">
                <Award className="h-8 w-8 text-accent" />
              </div>
              <h3 className="text-xl font-semibold mb-4">Proven Excellence</h3>
              <p className="text-muted-foreground">
                With a 98% client satisfaction rate and hundreds of successful projects, we&apos;ve established ourselves as
                a trusted technology partner.
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="bg-card rounded-2xl p-8 md:p-12">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-6">Why Nearshore Matters</h3>
              <p className="text-muted-foreground mb-6 text-pretty">
                Nearshore development offers the perfect balance of cost efficiency, cultural alignment, and time zone
                compatibility. Our teams work seamlessly with your existing processes, ensuring smooth communication and
                rapid project delivery.
              </p>
              <ul className="space-y-3">
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-3" />
                  <span>Overlapping business hours for real-time collaboration</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-3" />
                  <span>Cultural compatibility and strong English proficiency</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-3" />
                  <span>Cost-effective scaling without compromising quality</span>
                </li>
                <li className="flex items-center">
                  <div className="w-2 h-2 bg-accent rounded-full mr-3" />
                  <span>Access to top-tier Latin American talent pool</span>
                </li>
              </ul>
            </div>
            <div className="relative">
              <img
                src="/nearshore-software-development-collaboration-map.jpg"
                alt="Nearshore collaboration"
                className="rounded-xl shadow-lg"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
