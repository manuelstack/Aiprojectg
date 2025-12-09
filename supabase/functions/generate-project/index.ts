import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import JSZip from "https://esm.sh/jszip@3.10.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Initialize Supabase client early for error handling
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    const { projectId, title, description, techStack, customRequirements } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");

    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are an expert software architect. Generate a complete project structure based on the user's requirements.

Return ONLY valid JSON in this exact format:
{
  "files": [
    {"path": "src/index.js", "content": "// file content here"},
    {"path": "package.json", "content": "{}"}
  ],
  "readme": "# Project Name\\n\\nDescription and setup instructions"
}

Include appropriate files for the tech stack: components, pages, API routes, database schemas, and configuration files.
Make the code production-ready with proper error handling and best practices.`;

    const userPrompt = `Create a ${techStack || "React + Node.js"} project with:
Title: ${title}
Description: ${description}
${customRequirements ? `Additional Requirements: ${customRequirements}` : ""}

Generate a complete starter project with frontend, backend, database schema, and configuration files.`;

    console.log("Generating project:", title);

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        stream: false, // Changed to false to get complete response
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        // Update project status to failed
        await supabase.from("projects").update({ status: "failed" }).eq("id", projectId);
        return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      console.error("AI gateway error:", response.status);
      await supabase.from("projects").update({ status: "failed" }).eq("id", projectId);
      throw new Error("AI generation failed");
    }

    const aiResponse = await response.json();
    const generatedContent = aiResponse.choices?.[0]?.message?.content;

    if (!generatedContent) {
      await supabase.from("projects").update({ status: "failed" }).eq("id", projectId);
      throw new Error("No content generated");
    }

    // Parse the generated structure
    const cleanedContent = generatedContent.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const structure = JSON.parse(cleanedContent);

    // Create ZIP file
    const zip = new JSZip();

    // Add all generated files
    structure.files.forEach((file: { path: string; content: string }) => {
      zip.file(file.path, file.content);
    });

    // Add README
    zip.file("README.md", structure.readme);

    // Generate ZIP blob
    const zipBlob = await zip.generateAsync({ type: "blob" });

    // Upload to Supabase Storage
    const fileName = `${projectId}.zip`;
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from("project-files")
      .upload(fileName, zipBlob, {
        contentType: "application/zip",
        upsert: true,
      });

    if (uploadError) {
      console.error("Upload error:", uploadError);
      await supabase.from("projects").update({ status: "failed" }).eq("id", projectId);
      throw new Error("Failed to upload project file");
    }

    // Update project with generated structure and file URL
    const { error: updateError } = await supabase
      .from("projects")
      .update({
        generated_structure: structure,
        file_url: fileName,
        status: "completed",
      })
      .eq("id", projectId);

    if (updateError) {
      console.error("Update error:", updateError);
      throw new Error("Failed to update project");
    }

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Generate project error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
