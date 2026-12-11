// The site exports with trailingSlash: true, so every canonical page URL ends
// in "/". An internal link without the slash points at a URL that redirects
// or does not match the canonical one. This test reads the links the pages
// actually render, however their hrefs are built.
const fixedPages = ["/", "/blog/", "/tags/", "/recommendations/", "/resume/"];

const hasFileExtension = (path: string) => {
  const lastSegment = path.split("/").pop() ?? "";
  return /\.[A-Za-z0-9]+$/.test(lastSegment);
};

const checkInternalLinks = (page: string) => {
  cy.visit(page);
  cy.get("a[href]").then(($links) => {
    const offending = $links
      .toArray()
      .map((link) => link.getAttribute("href") ?? "")
      .filter((href) => href.startsWith("/") && !href.startsWith("//"))
      .filter((href) => {
        const path = href.split(/[?#]/)[0];
        return !path.endsWith("/") && !hasFileExtension(path);
      });
    expect(
      offending,
      `internal links without a trailing slash on ${page}`,
    ).to.deep.equal([]);
  });
};

it("renders every internal page link with a trailing slash", () => {
  cy.request("/search.json").then(({ body }) => {
    const posts: { path: string }[] = body;
    const postPages = posts.map(
      ({ path }) => `/${path.replace(/^\/+/, "").replace(/\/?$/, "/")}`,
    );
    [...fixedPages, ...postPages].forEach(checkInternalLinks);
  });
});
