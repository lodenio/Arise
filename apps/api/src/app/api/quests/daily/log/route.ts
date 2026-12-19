import { LogExerciseProgressSchema } from "@arise/shared";
import { apiSuccess } from "@/lib/apiResponse";
import { requireAuth } from "@/lib/auth";
import { corsPreflightResponse, executeApiRoute, parseJsonBody } from "@/lib/http";
import { logDailyExercise } from "@/services/progressionService";

export const dynamic = "force-dynamic";

export function OPTIONS(request: Request) {
  return corsPreflightResponse(request);
}

/** Logs exercise, nutrition, or recovery progress toward today's Daily Quest. */
export async function POST(request: Request) {
  return executeApiRoute(request, async () => {
    const { userId } = await requireAuth(request);
    const input = await parseJsonBody(request, LogExerciseProgressSchema);
    const result = await logDailyExercise(userId, input);
    return apiSuccess(result, 200);
  });
}
