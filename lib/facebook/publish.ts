import type { FacebookGraphError } from "@/lib/facebook/types";

const FACEBOOK_GRAPH_VERSION = "v21.0";

type GraphOk<T> = T & { error?: never };

async function parseGraphResponse<T extends object>(response: Response): Promise<GraphOk<T>> {
  const data: unknown = await response.json();

  if (
    !response.ok ||
    (typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof (data as FacebookGraphError).error?.message === "string")
  ) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "error" in data &&
      typeof (data as FacebookGraphError).error?.message === "string"
        ? (data as FacebookGraphError).error.message
        : `Facebook API error (${response.status})`;
    throw new Error(message);
  }

  return data as GraphOk<T>;
}

type PublishTextPostInput = {
  pageId: string;
  accessToken: string;
  message: string;
};

type PublishPostResult = {
  id: string;
};

export async function publishTextPostToFacebook({
  pageId,
  accessToken,
  message,
}: PublishTextPostInput): Promise<PublishPostResult> {
  const body = new URLSearchParams({
    message,
    access_token: accessToken,
  });

  const response = await fetch(
    `https://graph.facebook.com/${FACEBOOK_GRAPH_VERSION}/${pageId}/feed`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    },
  );

  return parseGraphResponse<PublishPostResult>(response);
}

type PublishPhotosPostInput = {
  pageId: string;
  accessToken: string;
  message: string;
  imageUrls: string[];
};

type UploadPhotoResult = { id: string };

async function uploadPhotoUnpublished(input: {
  pageId: string;
  accessToken: string;
  imageUrl: string;
}) {
  const body = new URLSearchParams({
    url: input.imageUrl,
    published: "false",
    access_token: input.accessToken,
  });

  const response = await fetch(
    `https://graph.facebook.com/${FACEBOOK_GRAPH_VERSION}/${input.pageId}/photos`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    },
  );

  return parseGraphResponse<UploadPhotoResult>(response);
}

export async function publishPhotosPostToFacebook({
  pageId,
  accessToken,
  message,
  imageUrls,
}: PublishPhotosPostInput): Promise<PublishPostResult> {
  const urls = imageUrls.map((u) => u.trim()).filter(Boolean);
  if (urls.length === 0) {
    return publishTextPostToFacebook({ pageId, accessToken, message });
  }

  // Upload all photos as unpublished to obtain media_fbid.
  const uploaded = [];
  for (const url of urls.slice(0, 10)) {
    // Facebook feed supports up to 10 attached media items.
    uploaded.push(await uploadPhotoUnpublished({ pageId, accessToken, imageUrl: url }));
  }

  const body = new URLSearchParams({
    message,
    access_token: accessToken,
  });

  uploaded.forEach((item, index) => {
    body.set(`attached_media[${index}]`, JSON.stringify({ media_fbid: item.id }));
  });

  const response = await fetch(
    `https://graph.facebook.com/${FACEBOOK_GRAPH_VERSION}/${pageId}/feed`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    },
  );

  return parseGraphResponse<PublishPostResult>(response);
}

type PublishVideoPostInput = {
  pageId: string;
  accessToken: string;
  description: string;
  videoUrl: string;
};

type PublishVideoResult = { id: string };

export async function publishVideoPostToFacebook({
  pageId,
  accessToken,
  description,
  videoUrl,
}: PublishVideoPostInput): Promise<PublishVideoResult> {
  const body = new URLSearchParams({
    file_url: videoUrl,
    description,
    access_token: accessToken,
  });

  const response = await fetch(
    `https://graph.facebook.com/${FACEBOOK_GRAPH_VERSION}/${pageId}/videos`,
    {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
    },
  );

  return parseGraphResponse<PublishVideoResult>(response);
}
