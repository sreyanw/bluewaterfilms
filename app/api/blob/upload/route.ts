import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getAdminSession } from "@/lib/auth";
import { DOCUMENT_TYPES, IMAGE_TYPES, MAX_SITE_IMAGE_SIZE, MAX_TALENT_FILE_SIZE, SITE_MEDIA_SLOTS } from "@/lib/constants";

type Payload = { kind?: "site-media" | "talent-resume" | "talent-profile"; slot?: string };

export async function POST(request: Request) {
  const body = await request.json() as HandleUploadBody;
  try {
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (_pathname, clientPayload) => {
        let payload: Payload = {};
        try { payload = JSON.parse(clientPayload || "{}") as Payload; } catch { /* validated below */ }
        if (payload.kind === "site-media") {
          if (!(await getAdminSession())) throw new Error("Administrator access is required.");
          if (!payload.slot || !SITE_MEDIA_SLOTS.has(payload.slot)) throw new Error("Unknown image location.");
          return { allowedContentTypes: [...IMAGE_TYPES], maximumSizeInBytes: MAX_SITE_IMAGE_SIZE, addRandomSuffix: true, tokenPayload: clientPayload };
        }
        if (payload.kind === "talent-resume") {
          return { allowedContentTypes: [...DOCUMENT_TYPES], maximumSizeInBytes: MAX_TALENT_FILE_SIZE, addRandomSuffix: true, tokenPayload: clientPayload };
        }
        if (payload.kind === "talent-profile") {
          return { allowedContentTypes: [...IMAGE_TYPES], maximumSizeInBytes: MAX_TALENT_FILE_SIZE, addRandomSuffix: true, tokenPayload: clientPayload };
        }
        throw new Error("Unsupported upload request.");
      },
      onUploadCompleted: async () => undefined,
    });
    return Response.json(response);
  } catch (error) {
    return Response.json({ error: error instanceof Error ? error.message : "Upload could not be authorized." }, { status: 400 });
  }
}
