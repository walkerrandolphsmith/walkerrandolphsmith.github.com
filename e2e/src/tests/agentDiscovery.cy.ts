// Files and markup that let search engines and AI agents describe the site.

const jsonLdNodes = (doc: Document) =>
  Array.from(doc.querySelectorAll('script[type="application/ld+json"]'))
    .map((script) => JSON.parse(script.textContent || "{}"))
    .flatMap((data) => data["@graph"] || [data]);

const jsonLdTypes = (doc: Document) =>
  jsonLdNodes(doc).map((node) => node["@type"]);

it("should serve llms.txt with the site name and articles", () => {
  cy.request("/llms.txt").then(({ body }) => {
    expect(body).to.match(/^# Walker Smith\n/);
    expect(body).to.contain("## Articles");
    expect(body).to.contain("/blog/");
  });
});

// A sentence from Ian Culling's recommendation on /recommendations. The agent
// files name each recommender but leave the quote text on that page.
const ianQuote = "force-multiplying addition to any team";

it("should serve llms-full.txt with the resume and recommenders", () => {
  cy.request("/llms-full.txt").then(({ body }) => {
    expect(body).to.contain("## Resume");
    expect(body).to.contain("## Recommendations");
    expect(body).to.contain("Ian Culling, CTO, Digital.ai");
    expect(body).not.to.contain(ianQuote);
    expect(body).to.contain("## Article: ");
  });
});

it("should list recommenders in the site data without their quotes", () => {
  cy.request("/site-data.json").then(({ body }) => {
    const ian = body.recommendations
      .flatMap((group) => group.recommendations)
      .find((recommendation) => recommendation.name === "Ian Culling");
    expect(ian).to.include({
      role: "CTO",
      company: "Digital.ai",
      linkedin: "https://www.linkedin.com/in/ian-culling/",
    });
    expect(JSON.stringify(body)).not.to.contain(ianQuote);
  });
});

it("should serve agents.txt at the root and the well-known path", () => {
  ["/agents.txt", "/.well-known/agents.txt"].forEach((path) => {
    cy.request(path).then(({ body }) => {
      expect(body).to.contain("Spec-Version: 1.0");
      expect(body).to.contain("Capability: site-data");
    });
  });
});

it("should let every agent read the site in agents.txt", () => {
  cy.request("/agents.txt").then(({ body }) => {
    const lines = body.split("\n").map((line) => line.trim());
    // A top-level "Disallow: /" would block every agent from the site.
    expect(lines).not.to.include("Disallow: /");
    expect(lines).to.include("Allow: /");
    expect(lines.filter((line) => line.startsWith("Agent:"))).to.be.empty;
    // robots.txt holds the rules for AI training crawlers.
    expect(body).to.contain("/robots.txt");
  });
});

it("should serve an RSS feed", () => {
  cy.request("/feed.xml").then(({ body }) => {
    expect(body).to.contain("<rss");
    expect(body).to.contain("<item>");
  });
});

it("should serve the site data that the WebMCP tools read", () => {
  cy.request("/site-data.json").then(({ body }) => {
    expect(body.posts).to.have.length.greaterThan(0);
    expect(body.recommendations).to.have.length(4);
    expect(body.experience.jobs).to.have.length.greaterThan(0);
    // Contact details stay off the agent files: no phone number or email.
    const text = JSON.stringify(body);
    expect(text).not.to.match(/\d{3}[-. ]\d{3}[-. ]\d{4}/);
    expect(text).not.to.match(/[\w.+-]+@[\w-]+\.[\w.]+/);
  });
});

it("should give each platform write-up its canonical URL", () => {
  cy.request("/site-data.json").then(({ body }) => {
    const writeUps = body.platformResults
      .map((result) => result.writeUp)
      .filter(Boolean);
    expect(writeUps).to.have.length.greaterThan(0);
    writeUps.forEach((url) => {
      expect(url).to.match(/^https:\/\/walkersmith\.me\/blog\/[a-z0-9-]+\/$/);
    });
  });
});

it("should describe the person and the site on the homepage", () => {
  cy.visit("/");
  cy.get('link[rel="canonical"]').should("have.length", 1);
  cy.document().then((doc) => {
    expect(jsonLdTypes(doc)).to.include.members(["Person", "WebSite"]);
  });
});

it("should export distinct search titles and descriptions within the requested lengths", () => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const [path, topic] of [
    ["/", "Staff Engineer"],
    ["/resume/", "Resume"],
    ["/recommendations/", "Recommendations"],
  ]) {
    cy.request(path).then(({ body }) => {
      const { head } = new DOMParser().parseFromString(body, "text/html");
      const titleTags = head.querySelectorAll("title");
      const metaTags = head.querySelectorAll<HTMLMetaElement>('meta[name="description"]');
      expect(titleTags, path).to.have.length(1);
      expect(metaTags, path).to.have.length(1);
      const title = titleTags[0].text.trim();
      const description = metaTags[0].content.trim();
      expect(title.length, path).to.be.within(50, 60);
      expect(description.length, path).to.be.within(150, 160);
      expect(title, path).to.include(topic);
      expect(description.toLowerCase(), path).to.include(topic.toLowerCase());
      expect(titles.has(title), path).to.equal(false);
      expect(descriptions.has(description), path).to.equal(false);
      titles.add(title);
      descriptions.add(description);
    });
  }
});

it("should name the Staff Engineer role and photo in the homepage Person node", () => {
  cy.visit("/");
  cy.title().should("eq", "Walker Smith | Staff Engineer, Developer Experience");
  cy.document().then((doc) => {
    const person = jsonLdNodes(doc).find((node) => node["@type"] === "Person");
    expect(person.jobTitle).to.equal("Staff Engineer");
    expect(person.alternateName).to.equal("Walker Randolph Smith");
    expect(person).not.to.have.property("worksFor");
    expect(person.alumniOf.url).to.equal("https://www.columbusstate.edu/");
    expect(person.hasCredential).to.have.length(2);
    expect(person.image).to.include({
      url: "https://walkersmith.me/headshot.jpg",
      width: 800,
      height: 800,
    });
    expect(
      person.sameAs.filter((url) => url.includes("linkedin.com"))
    ).to.deep.equal(["https://www.linkedin.com/in/walkerrandolphsmith"]);
  });
  // The hero keeps its tagline.
  cy.get("h1").should(
    "contain.text",
    "Staff Engineer, Developer Experience and Platform"
  );
  cy.request("/headshot.jpg")
    .its("headers.content-type")
    .should("contain", "image/jpeg");
});

// The published record of the paper: Electronics 2024, 13(23), 4725.
const paperDoi = "10.3390/electronics13234725";

it("should describe the co-authored paper on the resume", () => {
  cy.visit("/resume/");
  cy.document().then((doc) => {
    const nodes = jsonLdNodes(doc);
    const person = nodes.find((node) => node["@type"] === "Person");
    const paper = nodes.find((node) => node["@type"] === "ScholarlyArticle");
    expect(person.sameAs).to.include.members([
      "https://orcid.org/0009-0009-0357-2198",
      "https://sciprofiles.com/profile/walkerrandolphsmith",
      "https://www.npmjs.com/~walkerrandolphsmith",
    ]);
    expect(paper.identifier.value).to.equal(paperDoi);
    expect(paper.url).to.equal(`https://doi.org/${paperDoi}`);
    expect(paper.isPartOf.name).to.equal("Electronics");
    expect(paper.author).to.have.length(5);
    expect(paper.author[3]).to.deep.equal({ "@id": person["@id"] });
  });
  cy.contains("a", `doi:${paperDoi}`).should(
    "have.attr",
    "href",
    `https://doi.org/${paperDoi}`
  );
});

it("should describe each article as a BlogPosting", () => {
  cy.request("/site-data.json").then(({ body }) => {
    const post = body.posts[0];
    cy.visit(`/blog/${post.slug}/`);
    cy.get('link[rel="canonical"]')
      .should("have.length", 1)
      .and("have.attr", "href", post.url);
    cy.document().then((doc) => {
      expect(jsonLdTypes(doc)).to.include.members([
        "BlogPosting",
        "BreadcrumbList",
      ]);
    });
  });
});

it("should not fetch tool data until an agent calls a tool", () => {
  cy.visit("/");
  cy.window().then((win) => {
    const requests = win.performance
      .getEntriesByType("resource")
      .map((entry) => entry.name);
    expect(requests.some((name) => name.includes("site-data.json"))).to.equal(
      false
    );
  });
});
