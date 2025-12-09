import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { ArrowRight, Code, Download, Zap, Shield, FolderCode } from "lucide-react";

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <section className="container py-24 md:py-32">
        <div className="mx-auto max-w-3xl text-center animate-slide-up">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-border bg-soft-gray px-4 py-1.5 text-sm text-muted-foreground">
            <Zap className="h-4 w-4 text-primary" />
            AI-Powered Project Generation
          </div>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl md:text-6xl">
            Generate full-stack projects in seconds
          </h1>
          <p className="mb-10 text-lg text-muted-foreground md:text-xl">
            Describe your project idea and let AI create a complete starter codebase with 
            frontend, backend, database schemas, and configuration files.
          </p>
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            {user ? (
              <Link to="/dashboard">
                <Button variant="hero" size="xl">
                  Go to Dashboard
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/auth?mode=signup">
                  <Button variant="hero" size="xl">
                    Start generating
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </Link>
                <Link to="/auth">
                  <Button variant="hero-outline" size="xl">
                    Sign in
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="border-t border-border bg-soft-gray py-24">
        <div className="container">
          <div className="mx-auto mb-16 max-w-2xl text-center">
            <h2 className="mb-4 text-3xl font-bold text-foreground">
              Everything you need to start fast
            </h2>
            <p className="text-muted-foreground">
              Our AI understands your requirements and generates production-ready code structures.
            </p>
          </div>
          <div className="grid gap-8 md:grid-cols-3">
            <FeatureCard
              icon={<Code className="h-6 w-6" />}
              title="Full-Stack Structure"
              description="Complete project with frontend pages, backend routes, components, and database schemas."
            />
            <FeatureCard
              icon={<Download className="h-6 w-6" />}
              title="Instant Download"
              description="Download your generated project as a ZIP file, ready to run locally or deploy."
            />
            <FeatureCard
              icon={<Shield className="h-6 w-6" />}
              title="Best Practices"
              description="Generated code follows industry standards with proper folder structure and configurations."
            />
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="container py-24">
        <div className="mx-auto mb-16 max-w-2xl text-center">
          <h2 className="mb-4 text-3xl font-bold text-foreground">
            How it works
          </h2>
          <p className="text-muted-foreground">
            Three simple steps to go from idea to code.
          </p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          <StepCard
            number="1"
            title="Describe your project"
            description="Enter your project title, description, and choose your preferred tech stack."
          />
          <StepCard
            number="2"
            title="AI generates code"
            description="Our AI analyzes your requirements and creates a complete project structure."
          />
          <StepCard
            number="3"
            title="Download and build"
            description="Get your ZIP file, extract it, and start developing your application."
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="border-t border-border bg-soft-gray py-24">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <FolderCode className="mx-auto mb-6 h-12 w-12 text-primary" />
            <h2 className="mb-4 text-3xl font-bold text-foreground">
              Ready to build faster?
            </h2>
            <p className="mb-8 text-muted-foreground">
              Join developers who are accelerating their project kickoff with AI.
            </p>
            <Link to={user ? "/generate" : "/auth?mode=signup"}>
              <Button variant="hero" size="lg">
                {user ? "Generate a project" : "Get started for free"}
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} ProjectGen. Built with AI.</p>
        </div>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6 transition-all duration-200 hover:shadow-md hover:border-muted-foreground/20">
      <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}

function StepCard({ number, title, description }: { number: string; title: string; description: string }) {
  return (
    <div className="text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-foreground text-background font-bold text-lg">
        {number}
      </div>
      <h3 className="mb-2 text-lg font-semibold text-foreground">{title}</h3>
      <p className="text-muted-foreground">{description}</p>
    </div>
  );
}
