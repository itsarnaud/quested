import { describe, expect, it } from "vitest";
import { publicUrl } from "@/server/storage";

describe("publicUrl", () => {
  const base = "https://s3.gra.io.cloud.ovh.net/quested-media";

  it("joins the bucket URL and the object key", () => {
    expect(publicUrl("avatars/u1.webp", base)).toBe(
      "https://s3.gra.io.cloud.ovh.net/quested-media/avatars/u1.webp",
    );
  });

  it("does not double slashes", () => {
    expect(publicUrl("/avatars/u1.webp", `${base}/`)).toBe(
      "https://s3.gra.io.cloud.ovh.net/quested-media/avatars/u1.webp",
    );
  });
});
