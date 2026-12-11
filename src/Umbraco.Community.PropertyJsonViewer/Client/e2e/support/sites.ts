import { fileURLToPath } from "node:url";

/** The Umbraco majors with a sample site (ADR 0001, ADR 0006). */
const MAJORS = [17, 18, 19] as const;

/** An Umbraco major with a sample site. */
export type Major = (typeof MAJORS)[number];

/** One sample site the e2e suite runs against. */
export interface E2eSite {
  /** Playwright project name. */
  name: `site${Major}`;
  /** Umbraco major the site is built for (`-p:UmbracoMajor`, ADR 0001). */
  major: Major;
  /** HTTPS port; the backoffice login refuses plain HTTP (OpenIddict ID2083). */
  port: number;
  baseURL: string;
  /** The site's project folder; `dotnet run` uses it as the content root. */
  projectDir: string;
}

const repoRoot = fileURLToPath(new URL("../../../../../", import.meta.url));

/**
 * Default e2e ports, clear of the sample sites' own launch ports (44470, 44480, 44490), so a site
 * left running for manual work is never reused by accident. `E2E_SITE17_PORT`, `E2E_SITE18_PORT`
 * or `E2E_SITE19_PORT` overrides one.
 */
const DEFAULT_PORTS: Readonly<Record<Major, number>> = { 17: 44474, 18: 44484, 19: 44494 };

function port(major: Major): number {
  const value = process.env[`E2E_SITE${major}_PORT`];
  return value ? Number(value) : DEFAULT_PORTS[major];
}

function site(major: Major): E2eSite {
  const sitePort = port(major);
  return {
    name: `site${major}`,
    major,
    port: sitePort,
    baseURL: `https://localhost:${sitePort}`,
    projectDir: `${repoRoot}samples/PropertyJsonViewer.Site${major}`,
  };
}

/**
 * The sites this run covers. `E2E_SITES` is a comma list of majors (`19`, `17,18`; every major by
 * default); CI runs one major per matrix job.
 */
export const sites: ReadonlyArray<E2eSite> = (process.env.E2E_SITES ?? MAJORS.join(","))
  .split(",")
  .map((value) => Number(value.trim()))
  .filter((major): major is Major => (MAJORS as ReadonlyArray<number>).includes(major))
  .map(site);

/** The repository root, with a trailing separator. */
export { repoRoot };
