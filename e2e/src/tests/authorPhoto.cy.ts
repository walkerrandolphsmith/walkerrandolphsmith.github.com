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
  const authorPhoto = 'aside[aria-label^="About"] img';
  // The photo loads only when it is near the window.
  cy.get(authorPhoto).scrollIntoView();
  cy.get(authorPhoto)
    .should(($photo) => {
      const photo = $photo[0] as HTMLImageElement;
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
