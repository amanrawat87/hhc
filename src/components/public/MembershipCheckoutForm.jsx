"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, CreditCard, ShieldCheck, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  FloatingInput,
  FloatingTextarea,
  LabeledInput,
  LabeledSelect,
  LabeledTextarea,
} from "@/components/ui/floating-input";
import { formatCurrency } from "@/lib/utils";

const ORGANIZATION_TYPE_OPTIONS = [
  "Restaurant",
  "Company",
  "Hospitality School",
];

const BUSINESS_SHARE_OPTIONS = [
  "Up to 30%",
  "Up to 50%",
  "Up to 75%",
  "Up to 100%",
];

const MEMBERSHIP_CATEGORY_OPTIONS = [
  {
    label: "Star - ₹25,000 (Annually)",
    value: "Star - ₹25,000 (Annually)",
    planSlug: "hhc-vendor-star",
  },
  {
    label: "Preferred - ₹10,000 (Annually)",
    value: "Preferred - ₹10,000 (Annually)",
    planSlug: "hhc-vendor-preferred",
  },
];

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window !== "undefined" && window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export default function MembershipCheckoutForm({
  category = "hotelier",
  initialPlans = [],
  heading = "Register & Complete Application",
}) {
  const [plans, setPlans] = useState(initialPlans);
  const [razorpayReady, setRazorpayReady] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(
    initialPlans[0]?.slug || ""
  );
  const [customer, setCustomer] = useState({
    name: "",
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dob: "",
    anniversary: "",
    companyType: "",
    company: "",
    designation: "",
    businessDescription: "",
    businessShare: "",
    membershipCategory: "",
    readyAsMember: false,
    city: "",
    notes: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [receiptResult, setReceiptResult] = useState(null);
  const [enquirySuccess, setEnquirySuccess] = useState("");

  const isStudent = category === "student";
  const isVendor = category === "vendor";
  const isHotelier = category === "hotelier";
  const isMembership = isHotelier || isVendor || isStudent;
  const showsHospitalityExtras = isHotelier || isVendor;

  const setField = (field) => (e) => {
    const val = e.target.value;
    setCustomer((p) => ({ ...p, [field]: val }));
  };

  const handlePlanSelect = (slug) => {
    setSelectedSlug(slug);
    if (isVendor) {
      const matchedCategory = MEMBERSHIP_CATEGORY_OPTIONS.find(
        (opt) => opt.planSlug === slug
      );
      if (matchedCategory) {
        setCustomer((p) => ({ ...p, membershipCategory: matchedCategory.value }));
      }
    }
  };

  const handleCategoryChange = (e) => {
    const val = e.target.value;
    setCustomer((p) => ({ ...p, membershipCategory: val }));
    if (isVendor) {
      const matched = MEMBERSHIP_CATEGORY_OPTIONS.find((opt) => opt.value === val);
      if (matched && plans.some((pl) => pl.slug === matched.planSlug)) {
        setSelectedSlug(matched.planSlug);
      }
    }
  };

  const buildCustomerPayload = () => {
    const resolvedName = isStudent
      ? `${customer.firstName} ${customer.lastName}`.trim() || customer.name.trim()
      : customer.name.trim();
    const resolvedDesignation = isVendor
      ? (customer.businessDescription || customer.designation).trim().slice(0, 120)
      : customer.designation.trim();
    const trimmedNotes = customer.notes.trim();
    const combinedMessage =
      isVendor &&
      customer.businessDescription.trim() &&
      trimmedNotes !== customer.businessDescription.trim()
        ? [
            customer.businessDescription.trim(),
            trimmedNotes ? `Notes: ${trimmedNotes}` : "",
          ]
            .filter(Boolean)
            .join("\n\n")
        : trimmedNotes;

    const meta = {
      planSlug: activePlan?.slug || "",
      ...(customer.dob ? { dob: customer.dob } : {}),
      ...(customer.anniversary ? { anniversary: customer.anniversary } : {}),
      ...(customer.companyType ? { companyType: customer.companyType } : {}),
      ...(isStudent
        ? {
            firstName: customer.firstName.trim(),
            lastName: customer.lastName.trim(),
          }
        : {}),
      ...(isVendor && customer.businessDescription.trim()
        ? { businessDescription: customer.businessDescription.trim() }
        : {}),
      ...(showsHospitalityExtras && customer.businessShare
        ? { businessShare: customer.businessShare }
        : {}),
      ...(showsHospitalityExtras && customer.membershipCategory
        ? { membershipCategory: customer.membershipCategory }
        : {}),
      ...(showsHospitalityExtras
        ? { readyAsMember: Boolean(customer.readyAsMember) }
        : {}),
    };

    const resolvedCompany = isMembership
      ? customer.companyType.trim()
      : customer.company.trim();

    return {
      resolvedName,
      resolvedCompany,
      resolvedDesignation,
      combinedMessage,
      orderCustomer: {
        ...customer,
        name: resolvedName,
        company: resolvedCompany,
        designation: resolvedDesignation,
        notes: combinedMessage,
      },
      meta,
    };
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(
        `/api/public/plans?category=${encodeURIComponent(category)}`,
        { cache: "no-store" }
      ).catch(() => null);
      if (!cancelled && res?.ok) {
        const data = await res.json();
        setPlans(data.items || initialPlans);
        setRazorpayReady(Boolean(data.razorpayReady));
        if (!selectedSlug && data.items?.[0]?.slug) {
          setSelectedSlug(data.items[0].slug);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  const activePlan = plans.find((p) => p.slug === selectedSlug) || plans[0];

  const handleEnquiryFallback = async () => {
    const sourceMap = {
      hotelier: "member_registration",
      vendor: "vendor_registration",
      student: "student_membership",
      masterclass: "digital_marketing_masterclass",
      hhcrun: "hhcrun",
      sponsorship: "hhcrun",
    };

    const {
      resolvedName,
      resolvedCompany,
      resolvedDesignation,
      combinedMessage,
      meta,
    } = buildCustomerPayload();

    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        sourceType: sourceMap[category] || "member_registration",
        name: resolvedName,
        email: customer.email,
        phone: customer.phone,
        company: resolvedCompany,
        designation: resolvedDesignation,
        city: customer.city,
        subject: activePlan ? `Plan Interest: ${activePlan.name}` : category,
        message: combinedMessage,
        meta,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || "Unable to submit registration.");
    }
    setEnquirySuccess(
      data.message ||
        "Registration submitted! Our membership desk will contact you with next steps."
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setEnquirySuccess("");
    setReceiptResult(null);
    setLoading(true);

    try {
      if (!activePlan || !activePlan.razorpayEnabled || !razorpayReady) {
        await handleEnquiryFallback();
        return;
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded) {
        throw new Error("Could not load Razorpay checkout. Please try again.");
      }

      const { resolvedName, orderCustomer } = buildCustomerPayload();

      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planSlug: activePlan.slug,
          customer: orderCustomer,
        }),
      });
      const orderData = await orderRes.json().catch(() => ({}));
      if (orderRes.status === 503 && orderData.razorpayNotConfigured) {
        await handleEnquiryFallback();
        return;
      }
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Could not start Razorpay checkout.");
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountInPaise,
        currency: orderData.currency || "INR",
        name: "Happy Hotelier Club",
        description: orderData.planName,
        order_id: orderData.orderId,
        prefill: {
          name: resolvedName,
          email: customer.email,
          contact: customer.phone,
        },
        theme: { color: "#2491e4" },
        handler: async (response) => {
          try {
            const verifyRes = await fetch("/api/payments/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json().catch(() => ({}));
            if (verifyRes.ok && verifyData.ok) {
              setReceiptResult(verifyData);
            } else {
              setError(verifyData.error || "Payment verification failed.");
            }
          } finally {
            setLoading(false);
          }
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      });
      rzp.open();
      return;
    } catch (err) {
      setError(err.message || "Submission failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {plans.length > 0 && (
        <div
          className={`grid gap-4 ${plans.length > 1 ? "sm:grid-cols-2" : "grid-cols-1"}`}
        >
          {plans.map((plan) => {
            const selected = activePlan?.slug === plan.slug;
            return (
              <button
                type="button"
                key={plan.slug}
                onClick={() => handlePlanSelect(plan.slug)}
                className={`rounded-2xl border p-5 text-left transition-all cursor-pointer ${
                  selected
                    ? "border-primary bg-secondary/70 shadow-md ring-2 ring-primary/20"
                    : "border-border bg-card hover:border-primary/40"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge variant={selected ? "default" : "secondary"}>
                      {plan.billingCycle?.replace("_", " ")}
                    </Badge>
                    <h3 className="mt-2 font-serif text-xl font-bold text-foreground">
                      {plan.name}
                    </h3>
                  </div>
                  <p className="font-serif text-2xl font-bold text-primary">
                    {formatCurrency((plan.amountInPaise || 0) / 100, plan.currency)}
                  </p>
                </div>
                {plan.description && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {plan.description}
                  </p>
                )}
                {plan.features?.length > 0 && (
                  <ul className="mt-3 space-y-1 text-xs text-foreground/85">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-1.5">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </button>
            );
          })}
        </div>
      )}

      <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-bold text-foreground">
              {heading}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {razorpayReady && activePlan?.razorpayEnabled
                ? "Complete your details below to proceed to secure Razorpay checkout."
                : "Submit your details below and our membership desk will finalize your onboarding."}
            </p>
          </div>
          {razorpayReady && activePlan?.razorpayEnabled && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-700">
              <ShieldCheck className="h-3.5 w-3.5" /> Razorpay Verified
            </span>
          )}
        </div>

        {receiptResult ? (
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <h3 className="font-serif text-2xl font-bold">
              Payment Verified Successfully!
            </h3>
            <p className="text-sm text-muted-foreground">
              Plan: <strong>{receiptResult.planName}</strong> • Receipt:{" "}
              <code>{receiptResult.receipt}</code> • Payment ID:{" "}
              <code>{receiptResult.paymentId}</code>
            </p>
          </div>
        ) : enquirySuccess ? (
          <div className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-2">
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
            <p className="font-semibold text-foreground">{enquirySuccess}</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {isMembership ? (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  {isStudent ? (
                    <>
                      <LabeledInput
                        name="first_name"
                        label="First Name"
                        placeholder="First Name *"
                        required
                        value={customer.firstName}
                        onChange={setField("firstName")}
                      />
                      <LabeledInput
                        name="last_name"
                        label="Last Name"
                        placeholder="Last Name *"
                        required
                        value={customer.lastName}
                        onChange={setField("lastName")}
                      />
                    </>
                  ) : (
                    <LabeledInput
                      name="name"
                      label="Full Name"
                      placeholder="Full Name *"
                      required
                      value={customer.name}
                      onChange={setField("name")}
                    />
                  )}

                  <LabeledInput
                    name="phone"
                    label="Mobile No."
                    placeholder="Mobile No. *"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={setField("phone")}
                  />

                  <LabeledInput
                    name="email"
                    label="Email"
                    placeholder="Email *"
                    type="email"
                    required
                    value={customer.email}
                    onChange={setField("email")}
                  />

                  <LabeledInput
                    name="dob"
                    label="Date of Birth"
                    type="date"
                    required={isVendor}
                    value={customer.dob}
                    onChange={setField("dob")}
                  />

                  {!isStudent && (
                    <LabeledInput
                      name="anniversary"
                      label="Marriage Anniversary (if applicable)"
                      type="date"
                      value={customer.anniversary}
                      onChange={setField("anniversary")}
                    />
                  )}

                  <LabeledSelect
                    name="company_type"
                    label="Company"
                    placeholder="Select Company"
                    options={ORGANIZATION_TYPE_OPTIONS}
                    value={customer.companyType}
                    onChange={setField("companyType")}
                  />

                  {!isVendor && (
                    <LabeledInput
                      name="designation"
                      label="Designation"
                      placeholder={isStudent ? "Designation *" : "Designation"}
                      required={isStudent}
                      value={customer.designation}
                      onChange={setField("designation")}
                    />
                  )}

                  <div className={isVendor ? "sm:col-span-2" : ""}>
                    <LabeledInput
                      name="city"
                      label="City"
                      placeholder="City"
                      value={customer.city}
                      onChange={setField("city")}
                    />
                  </div>
                </div>

                {showsHospitalityExtras && (
                  <>
                    <LabeledSelect
                      name="businessShare"
                      label="What percentage of your business comes to hospitality industry?"
                      placeholder="Select Percentage"
                      options={BUSINESS_SHARE_OPTIONS}
                      value={customer.businessShare}
                      onChange={setField("businessShare")}
                    />

                    <LabeledSelect
                      name="membershipCategory"
                      label="Select your Category"
                      placeholder="Select Category"
                      options={MEMBERSHIP_CATEGORY_OPTIONS}
                      value={customer.membershipCategory}
                      onChange={handleCategoryChange}
                    />
                  </>
                )}

                {isVendor && (
                  <LabeledTextarea
                    name="businessDescription"
                    label="Explain your business / how do you serve the hospitality industry?"
                    placeholder="Describe your hospitality services *"
                    required
                    rows={2}
                    value={customer.businessDescription}
                    onChange={setField("businessDescription")}
                  />
                )}

                <LabeledTextarea
                  name="notes"
                  label="Additional Notes"
                  placeholder="Additional Notes"
                  rows={2}
                  value={customer.notes}
                  onChange={setField("notes")}
                />

                {showsHospitalityExtras && (
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-border bg-secondary/35 px-3.5 py-3 text-sm text-foreground transition-colors hover:border-primary/40">
                    <input
                      type="checkbox"
                      name="readyAsMember"
                      required
                      checked={customer.readyAsMember}
                      onChange={(e) =>
                        setCustomer((p) => ({
                          ...p,
                          readyAsMember: e.target.checked,
                        }))
                      }
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-border accent-primary"
                    />
                    <span>
                      Yes, I am ready to get started as a Member.{" "}
                      <span className="text-destructive">*</span>
                    </span>
                  </label>
                )}
              </>
            ) : (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <FloatingInput
                    label="Full Name"
                    required
                    value={customer.name}
                    onChange={setField("name")}
                  />
                  <FloatingInput
                    label="Email Address"
                    type="email"
                    required
                    value={customer.email}
                    onChange={setField("email")}
                  />
                  <FloatingInput
                    label="Mobile / WhatsApp"
                    required
                    value={customer.phone}
                    onChange={setField("phone")}
                  />
                  <FloatingInput
                    label="City"
                    value={customer.city}
                    onChange={setField("city")}
                  />
                  <FloatingInput
                    label="Hotel / Company / Institute"
                    value={customer.company}
                    onChange={setField("company")}
                  />
                  <FloatingInput
                    label="Designation / Role"
                    value={customer.designation}
                    onChange={setField("designation")}
                  />
                </div>

                <FloatingTextarea
                  name="notes"
                  label="Additional Notes"
                  rows={3}
                  value={customer.notes}
                  onChange={setField("notes")}
                />
              </>
            )}

            {error && <p className="text-sm font-medium text-destructive">{error}</p>}

            <Button type="submit" disabled={loading} size="lg" className="w-full sm:w-auto">
              {razorpayReady && activePlan?.razorpayEnabled ? (
                <>
                  <CreditCard className="h-4 w-4" />
                  {loading
                    ? "Opening Razorpay..."
                    : `Pay ${formatCurrency((activePlan.amountInPaise || 0) / 100)} & Register`}
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  {loading ? "Submitting..." : "Submit Application"}
                </>
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
