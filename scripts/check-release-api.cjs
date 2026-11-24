const { isIP } = require("node:net");

function parseApiUrl(value) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

if (process.env.EAS_BUILD_PLATFORM === "android" && process.env.EAS_BUILD_PROFILE === "production") {
  const url = parseApiUrl(process.env.EXPO_PUBLIC_API_BASE_URL);
  const hostname = url?.hostname.replace(/\.$/, "").replace(/^\[|\]$/g, "");
  const hostedDomain = hostname && hostname.includes(".") && !isIP(hostname) &&
    !hostname.endsWith(".localhost") && !hostname.endsWith(".local") && !hostname.endsWith(".internal");

  const valid = url?.protocol === "https:" && hostedDomain
    && ["/api", "/api/"].includes(url.pathname)
    && !url.username && !url.password && !url.search && !url.hash;

  if (!valid) {
    console.error(
      "Set EXPO_PUBLIC_API_BASE_URL in EAS production to the hosted HTTPS API URL, " +
      "for example https://your-service.onrender.com/api.",
    );
    process.exitCode = 1;
  }
}
