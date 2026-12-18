// A reader who scrolls while a page is still starting keeps their place, and a
// link to a section still lands on it.

// A page the site's service worker answers never passes through Cypress, so
// Cypress can neither run onBeforeLoad on it nor hold its scripts.
const removeServiceWorkers = () =>
  Cypress.automation("remote:debugger:protocol", {
    command: "Storage.clearDataForOrigin",
    params: {
      origin: new URL(Cypress.config("baseUrl")).origin,
      storageTypes: "service_workers",
    },
  });

// The full menu replaces its placeholder in a later render than the one that
// starts React, so by then every effect of the first render has run.
const waitForPageStart = () => cy.get("#overlay-nav");

const expectAtSection = ($section: JQuery<HTMLElement>) => {
  const section = $section[0];
  const margin = parseFloat(
    section.ownerDocument.defaultView.getComputedStyle(section).scrollMarginTop,
  );
  expect(section.getBoundingClientRect().top).to.be.closeTo(margin, 2);
};

it("keeps a scroll made before the page has started", () => {
  cy.viewport(1000, 660);
  cy.wrap(null).then(removeServiceWorkers);
  let releaseScripts: () => void;
  const readerHasScrolled = new Promise<void>((resolve) => {
    releaseScripts = resolve;
  });
  // On a slow phone the reader can scroll before the scripts run. Holding the
  // scripts until the reader scrolls makes that order certain.
  cy.intercept(
    { pathname: /^\/_next\/static\/chunks\// },
    () => readerHasScrolled,
  );
  cy.request("/search.json").then(({ body }) => {
    cy.visit(`/blog/${body[0].slug}/`, {
      onBeforeLoad(win) {
        win.document.addEventListener("DOMContentLoaded", () => {
          win.document
            .querySelector('aside[aria-label^="About"]')
            .scrollIntoView({ block: "center" });
          releaseScripts();
        });
      },
    });
  });
  waitForPageStart();
  cy.get('aside[aria-label^="About"]').should(($card) => {
    const { top, bottom } = $card[0].getBoundingClientRect();
    expect(top, "author card top").to.be.greaterThan(0);
    expect(bottom, "author card bottom").to.be.lessThan(660);
  });
});

it("opens a link to a section at that section", () => {
  cy.viewport(1280, 800);
  cy.visit("/#recommendations");
  waitForPageStart();
  cy.get("#recommendations").should(expectAtSection);
});

it("opens a section link on another page at that section", () => {
  cy.viewport(1280, 800);
  cy.request("/search.json").then(({ body }) => {
    cy.visit(`/blog/${body[0].slug}/`);
  });
  waitForPageStart();
  cy.get('nav[aria-label="Primary"] a[href="/#recommendations"]').click();
  cy.location("pathname").should("equal", "/");
  cy.get("#recommendations").should(expectAtSection);
});
