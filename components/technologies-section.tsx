export function TechnologiesSection() {
  const technologies = [
    { name: "React", logo: "/react-logo.png" },
    { name: "Node.js", logo: "/nodejs-logo.png" },
    { name: "Python", logo: "/python-logo.png" },
    { name: "TypeScript", logo: "/typescript-logo.png" },
    { name: "AWS", logo: "/aws-logo.png" },
    { name: "Docker", logo: "/docker-logo.png" },
    { name: "Kubernetes", logo: "/kubernetes-logo.png" },
    { name: "PostgreSQL", logo: "/postgresql-logo.png" },
    { name: "MongoDB", logo: "/mongodb-logo.png" },
    { name: "Angular", logo: "/angular-logo.png" },
    { name: "Vue.js", logo: "/vuejs-logo.png" },
    { name: "Java", logo: "/placeholder.svg?height=60&width=60" },
  ]

  return (
    <section id="technologies" className="py-20 bg-muted/30">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-balance">Technologies We Master</h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto text-pretty">
            Our expert teams are proficient in the latest technologies and frameworks, ensuring your projects are built
            with cutting-edge tools and best practices.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mb-12">
          {technologies.map((tech, index) => (
            <div
              key={index}
              className="flex flex-col items-center group hover:scale-105 transition-transform duration-200"
            >
              <div className="w-16 h-16 bg-card rounded-xl shadow-sm flex items-center justify-center mb-3 group-hover:shadow-md transition-shadow">
                <img
                  src={tech.logo || "/placeholder.svg"}
                  alt={`${tech.name} logo`}
                  className="w-10 h-10 object-contain"
                />
              </div>
              <span className="text-sm font-medium text-center">{tech.name}</span>
            </div>
          ))}
        </div>

        <div className="bg-card rounded-2xl p-8 md:p-12">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-6">Full-Stack Expertise</h3>
            <p className="text-muted-foreground mb-8 max-w-3xl mx-auto text-pretty">
              From frontend frameworks to cloud infrastructure, our teams have deep expertise across the entire
              technology stack. We stay current with emerging technologies and industry best practices to deliver
              future-proof solutions.
            </p>
            <div className="grid md:grid-cols-3 gap-8">
              <div>
                <h4 className="font-semibold mb-3 text-accent">Frontend</h4>
                <p className="text-sm text-muted-foreground">
                  React, Angular, Vue.js, TypeScript, Next.js, Tailwind CSS
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-3 text-accent">Backend</h4>
                <p className="text-sm text-muted-foreground">Node.js, Python, Java, .NET, PHP, Go, Microservices</p>
              </div>
              <div>
                <h4 className="font-semibold mb-3 text-accent">Cloud & DevOps</h4>
                <p className="text-sm text-muted-foreground">AWS, Azure, GCP, Docker, Kubernetes, CI/CD, Terraform</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
