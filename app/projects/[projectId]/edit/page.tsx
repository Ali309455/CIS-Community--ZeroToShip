"use client";

import { toast } from "sonner";
import { useParams, useRouter } from "next/navigation";
import { PageHeader, Spinner, SpinnerIcon } from "@/components/shared/ui";
import { ConfirmButton } from "@/components/shared/confirm";
import { ProjectForm } from "@/components/projects/project-form";
import { AddCollaborator } from "@/components/projects/add-collaborator";
import { useProject, useUpdateProject } from "@/hooks/use-projects";
import { useDeleteProject, useRemoveMember } from "@/hooks/use-team";
import { useAuth } from "@/providers/auth-provider";

export default function EditProject() {
  const { projectId } = useParams<{ projectId: string }>();
  const router = useRouter();
  const { profile } = useAuth();
  const { data: project, isLoading } = useProject(projectId);
  const update = useUpdateProject(projectId);
  const remove = useRemoveMember(projectId);
  const deletion = useDeleteProject(projectId);
  const back = `/projects/${projectId}`;

  return (
    <main className="min-h-screen">
      <div className="pb-wrap">
        <PageHeader title={project ? `Edit ${project.title}` : "Edit project"} backTo={back} backLabel="Project" />
        {isLoading ? (
          <Spinner label="Loading project" />
        ) : !project || project.owner !== profile?.id ? (
          <p>Only the project owner can edit this project.</p>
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
            team={
              <section className="pb-panel">
                <h2 className="pb-h2 mb-3">Team</h2>
                <ul className="divide-y">
                  {project.team.map((m) => (
                    <li key={m.userId} className="flex items-center gap-3 py-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-bold">{m.name}</p>
                        <p className="text-sm text-muted-text">{m.role}</p>
                      </div>
                      {m.userId !== project.owner && (
                        <ConfirmButton
                          title={`Remove ${m.name}?`}
                          description="Their spot opens up for someone else."
                          action="Remove"
                          disabled={remove.isPending}
                          // Reload so the role rows above pick up the reopened spot before the next save.
                          onConfirm={() => remove.mutate(m.userId, { onSuccess: () => window.location.reload() })}
                          className="pb-btn pb-btn-line pb-btn-danger"
                        >
                          {remove.isPending ? "Removing…" : "Remove"}
                        </ConfirmButton>
                      )}
                    </li>
                  ))}
                </ul>
                <AddCollaborator projectId={project.id} />
              </section>
            }
            danger={
              <ConfirmButton
                title="Delete this project?"
                description={`"${project.title}", its team and its applications will be removed. This cannot be undone.`}
                action="Delete project"
                disabled={deletion.isPending}
                onConfirm={() => deletion.mutate(undefined, { onSuccess: () => router.push("/dashboard") })}
                className="pb-btn pb-btn-line pb-btn-danger"
              >
                {deletion.isPending ? (
                  <>
                    <SpinnerIcon size={14} /> Deleting…
                  </>
                ) : (
                  "Delete project"
                )}
              </ConfirmButton>
            }
          />
        )}
      </div>
    </main>
  );
}
