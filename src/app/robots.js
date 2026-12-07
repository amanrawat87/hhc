export default function robots() {
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://happyhotelierclub.com"
  ).replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/dashboard/", "/login", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
