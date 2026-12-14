"use client";

import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation";
import { PageHeader, Spinner } from "@/components/shared/ui";
import { ProjectForm } from "@/components/projects/project-form";
import { useProject, useUpdateProject } from "@/hooks/use-projects";
import { useAuth } from "@/providers/auth-provider";

export default function EditProject() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const { data: project, isLoading } = useProject(projectId);
  const update = useUpdateProject(projectId);
  const back = `/projects/${projectId}`;

  return (
    <main className="min-h-screen px-6 py-12" style={{ background: "var(--paper)" }}>
      <div className="max-w-2xl mx-auto">
        <PageHeader title="Edit project" backTo={back} backLabel="Project" />
        {isLoading ? (
          <Spinner label="Loading project" />
        ) : !project || project.owner !== profile?.id ? (
          <p className="text-sm">Only the project owner can edit this project.</p>
        ) : (
          <ProjectForm
            project={project}
            submitLabel="Save changes"
            cancelHref={back}
            pending={update.isPending}
            onSubmit={(values) =>
              update.mutate(values, {
                onSuccess: () => router.push(back),
                onError: (error) => toast.error(error.message),
              })
            }
          />
        )}
      </div>
    </main>
  );
}
