/** @type {import('next').NextConfig} */
const isDev = process.env.NODE_ENV !== "production";

const cspDirectives = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://checkout.razorpay.com https://www.googletagmanager.com`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://res.cloudinary.com https://i.ytimg.com https://*.razorpay.com https://www.google-analytics.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https://api.razorpay.com https://lumberjack.razorpay.com https://*.google-analytics.com",
  "frame-src 'self' https://api.razorpay.com https://checkout.razorpay.com https://www.youtube.com https://www.youtube-nocookie.com https://www.google.com https://www.instagram.com https://instagram.com https://*.instagram.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
].join("; ");

const nextConfig = {
  poweredByHeader: false,
  outputFileTracingExcludes: {
    "/**": ["./public/uploads/**"],
  },
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          { key: "Content-Security-Policy", value: cspDirectives },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/index.php", destination: "/", permanent: true },
      { source: "/about-us.php", destination: "/about-us", permanent: true },
      { source: "/contact-us.php", destination: "/contact-us", permanent: true },
      { source: "/faq.php", destination: "/faq", permanent: true },
      { source: "/blog.php", destination: "/blog", permanent: true },
      { source: "/team.php", destination: "/team", permanent: true },
      { source: "/Awards.php", destination: "/awards", permanent: true },
      { source: "/awards.php", destination: "/awards", permanent: true },
      {
        source: "/our-proud-members.php",
        destination: "/our-proud-members",
        permanent: true,
      },
      {
        source: "/our-elite-members.php",
        destination: "/our-elite-members",
        permanent: true,
      },
      {
        source: "/photo-gallery.php",
        destination: "/photo-gallery",
        permanent: true,
      },
      {
        source: "/video-gallery.php",
        destination: "/video-gallery",
        permanent: true,
      },
      {
        source: "/become-a-hhc-member.php",
        destination: "/become-a-hhc-member",
        permanent: true,
      },
      {
        source: "/become-a-hhc-vendor-member.php",
        destination: "/become-a-hhc-vendor-member",
        permanent: true,
      },
      {
        source: "/benefits-of-membership",
        destination: "/become-a-hhc-member",
        permanent: false,
      },
      {
        source: "/benefits-of-membership.php",
        destination: "/become-a-hhc-member",
        permanent: true,
      },
      {
        source: "/how-it-works.php",
        destination: "/how-it-works",
        permanent: true,
      },
      {
        source: "/master-classes.php",
        destination: "/master-classes",
        permanent: true,
      },
      {
        source: "/membership-for-students.php",
        destination: "/membership-for-students",
        permanent: true,
      },
      {
        source: "/testimonials.php",
        destination: "/testimonials",
        permanent: true,
      },
      { source: "/vendors.php", destination: "/vendors", permanent: true },
      {
        source: "/vendor/vendors-list",
        destination: "/vendors",
        permanent: true,
      },
      {
        source: "/vendor/vendor-login",
        destination: "/become-a-hhc-vendor-member",
        permanent: true,
      },
      {
        source: "/vendor-login",
        destination: "/become-a-hhc-vendor-member",
        permanent: true,
      },
      {
        source: "/vendor-login.php",
        destination: "/become-a-hhc-vendor-member",
        permanent: true,
      },
      {
        source: "/privacy-policy.php",
        destination: "/privacy-policy",
        permanent: true,
      },
      {
        source: "/return-policy.php",
        destination: "/return-policy",
        permanent: true,
      },
      {
        source: "/shipping-policy.php",
        destination: "/shipping-policy",
        permanent: true,
      },
      {
        source: "/cancellation-policy.php",
        destination: "/cancellation-policy",
        permanent: true,
      },
      { source: "/career.php", destination: "/career", permanent: true },
      { source: "/feedback.php", destination: "/feedback", permanent: true },
      { source: "/l-style.php", destination: "/l-style", permanent: true },
      { source: "/hhcrun/index.php", destination: "/hhcrun", permanent: true },
      {
        source: "/digitalmarketingmasterclass/index.php",
        destination: "/digitalmarketingmasterclass",
        permanent: true,
      },
      { source: "/users/:path*", destination: "/", permanent: true },
      { source: "/collaborator/:path*", destination: "/", permanent: true },
    ];
  },
};

export default nextConfig;
