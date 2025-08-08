import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, CheckCircle, Edit, FileText, BarChart2 } from "lucide-react";
import Logo from "@/components/logo";

export default function Home() {
  const features = [
    {
      icon: <Edit className="w-8 h-8 text-primary" />,
      title: "Intuitive Form Builder",
      description: "Easily create and customize your forms with a drag-and-drop interface.",
    },
    {
      icon: <FileText className="w-8 h-8 text-primary" />,
      title: "Multiple Question Types",
      description: "From simple text to file uploads, we have all the question types you need.",
    },
    {
      icon: <BarChart2 className="w-8 h-8 text-primary" />,
      title: "Insightful Analytics",
      description: "Analyze your results with our powerful reporting and export tools.",
    },
    {
      icon: <CheckCircle className="w-8 h-8 text-primary" />,
      title: "User-Friendly Experience",
      description: "One question at a time format ensures high completion rates.",
    },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <header className="p-4 flex justify-between items-center">
        <Logo />
        <nav className="flex items-center gap-4">
          <Button variant="ghost" asChild>
            <Link href="/editor">Editor</Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/survey">Demo</Link>
          </Button>
          <Button asChild>
            <Link href="/results">Results</Link>
          </Button>
        </nav>
      </header>

      <main className="flex-grow">
        <section className="w-full py-20 md:py-32 lg:py-40 bg-background">
          <div className="container px-4 md:px-6 text-center">
            <div className="max-w-3xl mx-auto">
              <h1 className="text-4xl font-headline font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
                Create forms that people enjoy filling out.
              </h1>
              <p className="mt-4 text-lg text-muted-foreground md:text-xl">
                FormFlow helps you build beautiful, interactive surveys and forms that are a pleasure to use. Boost your response rates with a better user experience.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
                <Button size="lg" asChild>
                  <Link href="/editor">
                    Create a Form <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="secondary" asChild>
                  <Link href="/survey">
                    Take a Demo Survey
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-16 md:py-24 bg-secondary/50">
          <div className="container px-4 md:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-headline font-bold tracking-tighter sm:text-4xl">Why Choose FormFlow?</h2>
              <p className="mt-3 max-w-2xl mx-auto text-muted-foreground md:text-lg">
                We've designed every feature to be both powerful and easy to use.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <Card key={index} className="bg-background/80 backdrop-blur-sm border shadow-sm hover:shadow-lg transition-shadow duration-300">
                  <CardContent className="p-6 flex flex-col items-center text-center">
                    <div className="p-4 bg-primary/10 rounded-full mb-4">
                      {feature.icon}
                    </div>
                    <h3 className="text-xl font-headline font-semibold">{feature.title}</h3>
                    <p className="mt-2 text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="w-full py-6 px-4 md:px-6 border-t">
        <div className="container flex flex-col md:flex-row justify-between items-center text-center md:text-left">
          <Logo />
          <p className="text-sm text-muted-foreground mt-4 md:mt-0">&copy; {new Date().getFullYear()} FormFlow. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
