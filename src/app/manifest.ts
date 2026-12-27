import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Turf Privé",
    short_name: "Turf Privé",
    description: "Les pronostics hippiques du PMU Sénégal.",
    lang: "fr",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f6f1",
    theme_color: "#153b2a",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
