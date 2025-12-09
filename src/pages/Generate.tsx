import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Sparkles, FolderCode, Download } from "lucide-react";
import { z } from "zod";


const projectSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title must be less than 100 characters"),
  description: z.string().min(10, "Description must be at least 10 characters").max(2000, "Description must be less than 2000 characters"),
  techStack: z.string().optional(),
  customRequirements: z.string().max(1000, "Requirements must be less than 1000 characters").optional(),
});

const techStacks = [
  { value: "react-node", label: "React + Node.js" },
  { value: "react-express", label: "React + Express" },
  { value: "nextjs", label: "Next.js (Full-stack)" },
  { value: "vue-node", label: "Vue.js + Node.js" },
  { value: "react-fastapi", label: "React + FastAPI (Python)" },
  { value: "svelte-node", label: "Svelte + Node.js" },
];

interface GeneratedFile {
  path: string;
  content: string;
}

interface GeneratedStructure {
  files: GeneratedFile[];
  readme: string;
}

export default function Generate() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [customRequirements, setCustomRequirements] = useState("");
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generatedData, setGeneratedData] = useState<GeneratedStructure | null>(null);
  // Removed streamedContent - no longer needed with server-side processing
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    try {
      projectSchema.parse({ title, description, techStack, customRequirements });
      setErrors({});
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        const fieldErrors: Record<string, string> = {};
        error.errors.forEach((err) => {
          if (err.path[0]) {
            fieldErrors[err.path[0] as string] = err.message;
          }
        });
        setErrors(fieldErrors);
      }
      return false;
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    setGenerating(true);
    setGeneratedData(null);

    try {
      // Create project record first
      const { data: project, error: projectError } = await supabase
        .from("projects")
        .insert({
          user_id: user!.id,
          title,
          description,
          tech_stack: techStack || null,
          custom_requirements: customRequirements || null,
          status: "generating",
        })
        .select()
        .single();

      if (projectError) throw projectError;

      // Call the AI generation edge function
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-project`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
          },
          body: JSON.stringify({
            projectId: project.id,
            title,
            description,
            techStack: techStack || "react-node",
            customRequirements,
          }),
        }
      );

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please try again later.");
        }
        throw new Error("Generation failed");
      }

      const result = await response.json();

      if (result.success) {
        // Fetch the updated project with generated structure
        const { data: updatedProject, error: fetchError } = await supabase
          .from("projects")
          .select("generated_structure")
          .eq("id", project.id)
          .single();

        if (fetchError) throw fetchError;

        setGeneratedData(updatedProject.generated_structure as GeneratedStructure);

        toast({
          title: "Project generated!",
          description: "Your project structure is ready for download.",
        });
      } else {
        throw new Error(result.error || "Generation failed");
      }
    } catch (error) {
      toast({
        title: "Generation failed",
        description: error instanceof Error ? error.message : "An error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
      setGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!generatedData) return;

    try {
      // Get the current project to find the file_url
      const { data: projects, error } = await supabase
        .from("projects")
        .select("file_url")
        .eq("user_id", user!.id)
        .eq("title", title)
        .order("created_at", { ascending: false })
        .limit(1);

      if (error || !projects || projects.length === 0 || !projects[0].file_url) {
        throw new Error("Project file not found");
      }

      const { data, error: downloadError } = await supabase.storage
        .from("project-files")
        .download(projects[0].file_url);

      if (downloadError) throw downloadError;

      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${title.replace(/\s+/g, "-").toLowerCase()}.zip`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Download started",
        description: "Your project ZIP is being downloaded.",
      });
    } catch (error) {
      toast({
        title: "Download failed",
        description: "Could not download the project file. Please try again.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-soft-gray">
      <Navbar />

      <main className="container py-8">
        <div className="mx-auto max-w-3xl">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">Generate Project</h1>
            <p className="text-muted-foreground">
              Describe your project and let AI create the starter code for you.
            </p>
          </div>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                Project Details
              </CardTitle>
              <CardDescription>
                Provide information about the project you want to generate.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerate} className="space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Project Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., E-commerce Dashboard"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    disabled={loading}
                  />
                  {errors.title && (
                    <p className="text-sm text-destructive">{errors.title}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description *</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your project in detail. What features should it have? What problem does it solve?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    disabled={loading}
                    className="min-h-[150px]"
                  />
                  {errors.description && (
                    <p className="text-sm text-destructive">{errors.description}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="techStack">Tech Stack</Label>
                  <Select value={techStack} onValueChange={setTechStack} disabled={loading}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a tech stack (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      {techStacks.map((stack) => (
                        <SelectItem key={stack.value} value={stack.value}>
                          {stack.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="requirements">Additional Requirements</Label>
                  <Textarea
                    id="requirements"
                    placeholder="Any specific features, libraries, or patterns you want included?"
                    value={customRequirements}
                    onChange={(e) => setCustomRequirements(e.target.value)}
                    disabled={loading}
                  />
                  {errors.customRequirements && (
                    <p className="text-sm text-destructive">{errors.customRequirements}</p>
                  )}
                </div>

                <div className="flex gap-4">
                  <Button type="submit" variant="hero" className="flex-1" disabled={loading}>
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-2 h-4 w-4" />
                        Generate Project
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Generated Output */}
          {(generating || generatedData) && (
            <Card className="mt-6 shadow-lg animate-fade-in">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FolderCode className="h-5 w-5 text-primary" />
                  Generated Structure
                </CardTitle>
                <CardDescription>
                  {generating ? "AI is generating your project..." : "Your project is ready!"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {generating && !generatedData && (
                  <div className="rounded-lg bg-muted p-4">
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
                      <span className="text-muted-foreground">Generating your project...</span>
                    </div>
                  </div>
                )}

                {generatedData && (
                  <div className="space-y-4">
                    <div className="rounded-lg bg-muted p-4">
                      <h4 className="font-medium mb-2">Files Generated:</h4>
                      <ul className="space-y-1">
                        {generatedData.files.map((file, index) => (
                          <li key={index} className="text-sm text-muted-foreground font-mono">
                            📄 {file.path}
                          </li>
                        ))}
                        <li className="text-sm text-muted-foreground font-mono">📄 README.md</li>
                      </ul>
                    </div>

                    <Button onClick={handleDownload} variant="success" className="w-full">
                      <Download className="mr-2 h-4 w-4" />
                      Download Project ZIP
                    </Button>

                    <Button
                      onClick={() => navigate("/dashboard")}
                      variant="outline"
                      className="w-full"
                    >
                      Go to Dashboard
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
