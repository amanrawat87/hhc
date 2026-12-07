import SiteHeader from "@/components/public/SiteHeader";
import SiteFooter from "@/components/public/SiteFooter";
import PageViewTracker from "@/components/public/PageViewTracker";
import { getGlobalSettings } from "@/lib/publicData";

export default async function PublicLayout({ children }) {
  const settings = await getGlobalSettings();
  const baseUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://happyhotelierclub.com"
  ).replace(/\/$/, "");

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: settings?.siteTitle || "Happy Hotelier Club",
    url: baseUrl,
    email: settings?.email1 || undefined,
    telephone: settings?.phone1 || undefined,
    sameAs: [
      settings?.social?.facebook,
      settings?.social?.instagram,
      settings?.social?.linkedin,
      settings?.social?.youtube,
    ].filter(Boolean),
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
      />
      <SiteHeader settings={settings} />
      <PageViewTracker />
      <div className="flex-1">{children}</div>
      <SiteFooter settings={settings} />
    </div>
  );
}
