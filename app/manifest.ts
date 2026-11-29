
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "CastellStats",
    short_name: "CastellStats",
    description: "La comunitat castellera",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#ffffff",
    theme_color: "#174b35",
    icons: [
      {
        src: "/icons/logo-castellstats.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any"
      }
    ]
  };
}
