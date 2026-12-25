import { NextRequest } from "next/server";
import { deleteReview, updateReview } from "@/server/services/review.service";
import { handle, readJson, requireUser } from "@/server/http";

type Context = { params: Promise<{ id: string; reviewId: string }> };

export async function PATCH(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id, reviewId } = await params;
    return updateReview(id, reviewId, user.$id, await readJson(request));
  });
}

export async function DELETE(request: NextRequest, { params }: Context) {
  return handle(async () => {
    const user = await requireUser(request);
    const { id, reviewId } = await params;
    await deleteReview(id, reviewId, user.$id);
    return { ok: true };
  });
}
