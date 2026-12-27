const COMMON_POLICY = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https://aquanepal-demo.runasp.net http://127.0.0.1:5080",
  "connect-src 'self' https://aquanepal-demo.runasp.net http://127.0.0.1:5080",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
];

// Hashes of the two inline scripts in dist/index.html:
// the JSON-LD block and the small "add js class" script.
// If either script in index.html changes, recompute its sha256 (base64) hash.
const SITE_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'sha256-+B3RfYrbqgrPuZnQyrjvyQT8Y1EMn0YYfFElK1VsxLk=' 'sha256-sa2BD07tH4oO53uT1B5vNSLM2+gcrREM4WTXttKp6oU='",
  ...COMMON_POLICY.slice(1),
].join("; ");

const ADMIN_POLICY = ["default-src 'self'", "script-src 'self'", ...COMMON_POLICY.slice(1)].join("; ");

function isAdminPath(pathname) {
  return pathname === "/admin" || pathname.startsWith("/admin/") || pathname === "/admin.html";
}

export default {
  async fetch(request, env) {
    let response = await env.ASSETS.fetch(request);
    const { pathname } = new URL(request.url);
    const status = response.status;
    const statusText = response.statusText;

    // Browser visits to unknown pages get the friendly 404 page (still status 404).
    if (status === 404 && (request.headers.get("Accept") || "").includes("text/html")) {
      const notFound = await env.ASSETS.fetch(new Request(new URL("/404.html", request.url)));
      if (notFound.ok) response = notFound;
    }

    const headers = new Headers(response.headers);
    headers.set("Content-Security-Policy", isAdminPath(pathname) ? ADMIN_POLICY : SITE_POLICY);
    headers.set("X-Frame-Options", "DENY");
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    return new Response(response.body, {
      status,
      statusText,
      headers,
    });
  },
};
