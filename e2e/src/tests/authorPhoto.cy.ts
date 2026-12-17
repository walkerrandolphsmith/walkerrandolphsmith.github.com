// The author photo on a post loads a resized copy that the build wrote, and
// no request for it answers 404.
it("loads a resized author photo without a missing file", () => {
  const missing: string[] = [];
  cy.intercept(/headshot/i, (request) => {
    request.continue((response) => {
      if (response.statusCode === 404) missing.push(request.url);
    });
  });
  cy.request("/search.json").then(({ body }) => {
    cy.visit(`/blog/${body[0].slug}/`);
  });
  cy.get('aside[aria-label^="About"] img')
    .should(($photo) => {
      const photo = $photo[0] as HTMLImageElement;
      // The photo loads only near the screen, and the site scrolls to the top
      // of a page when React starts. One scroll made before that is lost, so
      // each try scrolls again.
      photo.scrollIntoView();
      expect(photo.complete && photo.naturalWidth > 0, "loaded").to.equal(true);
      // When a resized copy is missing, the image component shows the
      // original file. Only the address tells the two apart.
      expect(new URL(photo.currentSrc).pathname).to.match(
        /^\/nextImageExportOptimizer\/headshot\..+-opt-\d+\.WEBP$/,
      );
    })
    .then(() => {
      expect(missing, "photo requests that answer 404").to.deep.equal([]);
    });
});
