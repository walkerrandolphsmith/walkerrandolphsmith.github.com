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

// Synthetic mouse events do not set :hover, so the browser moves its own pointer.
// Its coordinates are for the whole Cypress window, where the site sits in a scaled frame.
const movePointerTo = (element: HTMLElement) => {
  element.scrollIntoView({ block: "center", behavior: "instant" });
  const frame =
    window.top.document.querySelector<HTMLIFrameElement>("iframe.aut-iframe");
  const frameBox = frame.getBoundingClientRect();
  const frameScale = frameBox.width / frame.offsetWidth;
  const box = element.getBoundingClientRect();
  return Cypress.automation("remote:debugger:protocol", {
    command: "Input.dispatchMouseEvent",
    params: {
      type: "mouseMoved",
      x: frameBox.left + (box.left + 12) * frameScale,
      y: frameBox.top + (box.top + 12) * frameScale,
    },
  });
};

// A page the site's service worker answers never passes through Cypress, so
// Cypress cannot run onBeforeLoad on it.
const removeServiceWorkers = () =>
  Cypress.automation("remote:debugger:protocol", {
    command: "Storage.clearDataForOrigin",
    params: {
      origin: new URL(Cypress.config("baseUrl")).origin,
      storageTypes: "service_workers",
    },
  });

// Blue Line Solutions has no image, and its tile must zoom like the image tiles.
it("zooms the content of every workplace tile on hover", () => {
  cy.viewport(1280, 900);
  cy.wrap(null).then(removeServiceWorkers);
  cy.visit("/", {
    onBeforeLoad: (win) => cy.spy(win, "scrollTo").as("scrollReset"),
  });
  // The page scrolls itself to the top once it loads, which would move a tile
  // from under the pointer.
  cy.get("@scrollReset").should("have.been.called");
  cy.get('[data-test="company-tile"]').each(($tile) => {
    cy.wrap($tile).children().should("have.css", "scale", "none");
    cy.wrap($tile).then(([tile]) => movePointerTo(tile));
    cy.wrap($tile).children().should("have.css", "scale", "1.05");
  });
});
