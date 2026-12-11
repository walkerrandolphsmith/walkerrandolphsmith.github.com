it("links every workplace tile to the company website", () => {
  cy.viewport(1280, 900);
  cy.visit("/");
  cy.get('[data-test="company-tile"]')
    .should("have.length.greaterThan", 0)
    .each(($tile) => {
      expect($tile.prop("tagName")).to.equal("A");
      expect($tile.attr("href")).to.match(/^https:\/\//);
      expect($tile.attr("target")).to.equal("_blank");
      expect($tile.attr("rel")).to.contain("noopener");
    });
  cy.get('[aria-label="Blue Line Solutions website"]').should(
    "have.attr",
    "href",
    "https://www.bluelinesolutions.com/",
  );
});
