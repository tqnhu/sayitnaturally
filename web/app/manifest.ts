import type { MetadataRoute } from "next";

// Lets a phone add SayIt to the home screen with its own icon and colours.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SayIt: speak English naturally",
    short_name: "SayIt",
    description: "Practise speaking English and get clear, private feedback on pace, pauses and intonation.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf9f6",
    theme_color: "#28558f",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
