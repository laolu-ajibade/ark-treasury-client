import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ark Treasury",
    short_name: "Ark Treasury",
    description:
      "Treasury transaction ingestion, liquidity monitoring, and financial intelligence.",
    start_url: "/",
    display: "standalone",
    background_color: "#F9F9FF",
    theme_color: "#003FB1",
  };
}
