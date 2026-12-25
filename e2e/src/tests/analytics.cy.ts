// The site counts visits with Vercel Web Analytics. Pages opened at localhost,
// as the preview gate does, must send no page view.
//
// Vercel serves the real script only on its own hosts, and the real script
// also ignores automated browsers, so Cypress could never see it send a view.
// This stand-in follows the same contract: it reads the calls the SDK queues
// in window.vaq, runs the registered beforeSend on each page view, and posts
// the event only when beforeSend returns one.
//
// On Vercel the script and view paths carry a build hash, and locally they sit
// under /_vercel/insights, so the spec matches on the file and endpoint names
// and sends the view where the SDK's data attributes say.
const scriptStandIn = `
  var data = (document.currentScript && document.currentScript.dataset) || {};
  var viewUrl = data.viewEndpoint ||
    (data.endpoint ? data.endpoint + '/view' : '/_vercel/insights/view');
  var beforeSend = null;
  function send(type) {
    var event = { type: type, url: location.href };
    if (beforeSend) event = beforeSend(event);
    if (event) fetch(viewUrl, { method: 'POST', body: JSON.stringify(event) });
  }
  function handle(name, data) {
    if (name === 'beforeSend') beforeSend = data;
    if (name === 'pageview') send('pageview');
  }
  var queued = window.vaq || [];
  window.va = function (name, data) { handle(name, data); };
  queued.forEach(function (call) { handle(call[0], call[1]); });
  send('pageview');
`;

describe("web analytics", () => {
  beforeEach(() => {
    cy.intercept("GET", "**/script.js", {
      headers: { "content-type": "application/javascript" },
      body: scriptStandIn,
    });
    cy.intercept("POST", "**/view", { statusCode: 200, body: "" }).as(
      "view",
    );
  });

  it("loads the analytics script and sends no page view from localhost", () => {
    cy.visit("/blog/");
    cy.get('script[src$="/script.js"]').should("exist");
    cy.get('a[href^="/blog/"]:not([href="/blog/"])').first().click();
    cy.location("pathname").should("match", /^\/blog\/.+/);
    cy.wait(1000);
    cy.get("@view.all").should("have.length", 0);
  });

  it("links to the privacy page from the footer", () => {
    cy.visit("/");
    cy.get("footer").contains("a", "Privacy").click();
    cy.location("pathname").should("eq", "/privacy/");
    cy.contains("h1", "Privacy");
  });
});
