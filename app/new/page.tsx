"use client";

import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { PageHeader } from "@/components/shared/ui";
import { ProjectForm } from "@/components/projects/project-form";
import { useCreateProject } from "@/hooks/use-projects";

export default function NewProject() {
  const router = useRouter();
  const createProject = useCreateProject();

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-2xl mx-auto">
        <PageHeader
          title="What are you building?"
          sub="You'll be set as the project owner automatically. Add skill needs to start recruiting teammates."
        />
        <ProjectForm
          submitLabel="Post project"
          cancelHref="/browse"
          pending={createProject.isPending}
          onSubmit={(values) => {
            if (createProject.isPending) return;
            createProject.mutate(values, {
              onSuccess: (project) => router.push(`/projects/${project.id}`),
              onError: (error) => toast.error(error.message),
            });
          }}
        />
      </div>
    </main>
  );
}
