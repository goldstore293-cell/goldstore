import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gold Store | متجر جولد للمحلات",
    short_name: "Gold Store",
    description:
      "تطبيق Gold Store للتسوق مباشرة من أفضل محلات الملابس والأحذية والحقائب والعطور.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0A0A0A",
    theme_color: "#171717",
    dir: "rtl",
    lang: "ar",
    icons: [
      {
        src: "/images/gold-store-logo.jpg",
        sizes: "192x192",
        type: "image/jpeg",
        purpose: "any",
      },
      {
        src: "/images/gold-store-logo.jpg",
        sizes: "512x512",
        type: "image/jpeg",
        purpose: "maskable",
      },
    ],
  };
}
