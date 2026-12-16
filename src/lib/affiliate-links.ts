// Docs Markdown writes affiliate links as `affiliate:<id>`, so each referral URL
// lives only here. HTML pages get the URL with rel="sponsored"; Markdown twins
// and llms files get the same URL. Every such link needs a disclosure next to it.
export const AFFILIATE_LINKS: Record<string, string> = {
  // TODO: replace with Joey's PartnerStack referral link once DataForSEO approves him.
  dataforseo: "https://dataforseo.com/?ref=REPLACE_WITH_PARTNERSTACK_LINK",
};

function affiliateUrl(id: string): string {
  const url = AFFILIATE_LINKS[id];
  if (!url) throw new Error(`Unknown affiliate link "affiliate:${id}"`);
  return url;
}

export function resolveAffiliateLinks(markdown: string): string {
  return markdown.replace(/\]\(affiliate:([a-z0-9-]+)\)/g, (_, id: string) => `](${affiliateUrl(id)})`);
}

// Sätteri hast plugin for `markdown.processor`: resolves `affiliate:<id>` hrefs and marks them sponsored.
export const affiliateLinksPlugin = {
  name: "affiliate-links",
  element: {
    filter: ["a"],
    visit(node: { properties?: Record<string, unknown> }, ctx: { setProperty(node: unknown, key: string, value: unknown): void }) {
      const href = node.properties?.href;
      if (typeof href !== "string" || !href.startsWith("affiliate:")) return;
      ctx.setProperty(node, "href", affiliateUrl(href.slice("affiliate:".length)));
      ctx.setProperty(node, "rel", ["sponsored", "noopener"]);
    },
  },
};
