// Every page prerenders to static HTML, matching the Axiom-verity.com sitewide
// default. Real content must never wait for hydration (DESIGN.md section 1.2).
export const prerender = true;
// No trailing slash, as on the site, so local URLs have the same shape as the
// published ones (docs/PORTING.md section 4).
export const trailingSlash = 'never';
