import { Mail, MapPin, Phone } from "lucide-react";
import EnquiryForm from "@/components/public/EnquiryForm";
import { SectionBadge } from "@/components/public/SectionUi";
import { getGlobalSettings } from "@/lib/publicData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact Us",
  description: "Reach out to Happy Hotelier Club for memberships, vendor partnerships, events, or sponsorships.",
};

export default async function ContactUsPage() {
  const settings = await getGlobalSettings();
  const formattedAddress = settings?.address
    ? String(settings.address)
        .replace(/<br\s*\/?>/gi, ", ")
        .replace(/<[^>]+>/g, "")
        .replace(/\s+,/g, ",")
        .trim()
    : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-[60px] sm:px-6 lg:px-8 space-y-12">
      <div className="max-w-3xl">
        <SectionBadge>Get In Touch</SectionBadge>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight sm:text-5xl">
          Contact Happy Hotelier Club
        </h1>
        <p className="mt-3 text-base text-muted-foreground">
          Questions about membership chapters, masterclasses, vendor onboarding, or partnerships? Our team would love to hear from you.
        </p>
      </div>

      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl border border-border bg-card p-7 shadow-xs space-y-5">
            <h2 className="font-serif text-2xl font-bold">Connect Directly</h2>
            {formattedAddress && (
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-muted-foreground">Office Address</p>
                  <p className="text-sm">{formattedAddress}</p>
                </div>
              </div>
            )}
            {(settings?.phone1 || settings?.phone2) && (
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-muted-foreground">Phone</p>
                  <p className="text-sm">
                    {[settings.phone1, settings.phone2].filter(Boolean).join(" • ")}
                  </p>
                </div>
              </div>
            )}
            {(settings?.email1 || settings?.email2) && (
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold uppercase text-muted-foreground">Email</p>
                  <p className="text-sm">
                    {[settings.email1, settings.email2].filter(Boolean).join(" • ")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <EnquiryForm
            sourceType="contact"
            showSubject
            showDesignation
            submitLabel="Send Message"
          />
        </div>
      </div>
    </div>
  );
}
