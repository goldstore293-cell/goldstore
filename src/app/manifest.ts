import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Gold Store | المتجر الذهبي",
    short_name: "Gold Store",
    description:
      "تطبيق Gold Store (المتجر الذهبي) للتسوق مباشرة من أفضل محلات الملابس والأحذية والحقائب والعطور.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#09090B",
    theme_color: "#09090B",
    dir: "rtl",
    lang: "ar",
    icons: [
      {
        src: "/images/gold-store-emblem-dark.jpg",
        sizes: "192x192",
        type: "image/jpeg",
        purpose: "any",
      },
      {
        src: "/images/gold-store-emblem-dark.jpg",
        sizes: "512x512",
        type: "image/jpeg",
        purpose: "maskable",
      },
    ],
  };
}
