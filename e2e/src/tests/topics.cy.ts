// Tag catalog, tag pages, reading time, related posts, and social cards.
// search.json is the generated search index. Each test checks the pages
// against it, so the tests follow the posts as they change.

type IndexedPost = {
  slug: string;
  title: string;
  date: string;
  tags: string[];
};

// The same slug that github-slugger gives the tags in tag-data.json.
const tagSlug = (tag: string) =>
  tag
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");

const postIndex = () =>
  cy.request("/search.json").its("body") as Cypress.Chainable<IndexedPost[]>;

it("lists every tag with its post count on the topics page", () => {
  postIndex().then((posts) => {
    const counts = new Map<string, number>();
    posts.forEach((post) =>
      new Set(post.tags.map(tagSlug)).forEach((slug) =>
        counts.set(slug, (counts.get(slug) ?? 0) + 1),
      ),
    );
    cy.visit("/tags/");
    cy.get('[data-test="tag-catalog-link"]').should("have.length", counts.size);
    counts.forEach((count, slug) => {
      cy.get(`[data-test="tag-catalog-link"][href="/tags/${slug}/"]`).should(
        "contain.text",
        `${count} ${count === 1 ? "post" : "posts"}`,
      );
    });
  });
});

it("links to the topics from the blog index", () => {
  cy.visit("/blog/");
  cy.get('[data-test="all-topics"]').click();
  cy.location("pathname").should("eq", "/tags/");
});

it("lists only the posts with the tag on a tag page", () => {
  postIndex().then((posts) => {
    const tag = posts[0].tags[0];
    const tagged = posts.filter((post) =>
      post.tags.some((other) => tagSlug(other) === tagSlug(tag)),
    );
    cy.visit(`/tags/${tagSlug(tag)}/`);
    cy.get("h1").should("contain.text", "Posts about");
    cy.get('[data-test="tag-posts"] article').should(
      "have.length",
      tagged.length,
    );
    tagged.forEach((post) => {
      cy.get(`[data-test="tag-posts"] a[href^="/blog/${post.slug}"]`).should(
        "exist",
      );
    });
  });
});

it("shows the reader label, not the slug, on a tag page", () => {
  cy.visit("/tags/ci-cd/");
  cy.get("h1").should("have.text", "Posts about CI/CD");
  cy.title().should("contain", "Posts about CI/CD");
});

it("links each tag in a post header to its tag page", () => {
  postIndex().then((posts) => {
    const post = posts[0];
    cy.visit(`/blog/${post.slug}/`);
    cy.get('header [data-test="tag-link"]')
      .first()
      .should("have.attr", "href", `/tags/${tagSlug(post.tags[0])}/`)
      .click();
    cy.location("pathname").should("eq", `/tags/${tagSlug(post.tags[0])}/`);
  });
});

// The homepage names its featured posts by hand. Their tags must come from the
// posts, because a tag that the post lost leads to a topic page without it.
it("shows the tags of the post on each homepage article card", () => {
  postIndex().then((posts) => {
    cy.visit("/");
    cy.get('article:has([data-test="read-article"])').each(($card) => {
      const href = $card.find('[data-test="read-article"]').attr("href");
      const post = posts.find(({ slug }) => href === `/blog/${slug}/`);
      const shown = $card
        .find('[data-test="tag-link"]')
        .toArray()
        .map((tag) => tag.getAttribute("href"));
      expect(shown, `tags on the card for ${href}`).to.deep.equal(
        post?.tags.map((tag) => `/tags/${tagSlug(tag)}/`),
      );
    });
  });
});

it("shows the reading time on post cards and post headers", () => {
  cy.visit("/blog/");
  cy.get('article [data-test="reading-time"]')
    .first()
    .invoke("text")
    .should("match", /^\d+ min read$/);
  postIndex().then((posts) => {
    cy.visit(`/blog/${posts[0].slug}/`);
    cy.get('header [data-test="reading-time"]')
      .invoke("text")
      .should("match", /^\d+ min read$/);
  });
});

it("shows two or three related posts that share a tag", () => {
  postIndex().then((posts) => {
    const post = posts.find((candidate) =>
      posts.some(
        (other) =>
          other.slug !== candidate.slug &&
          other.tags.some((tag) => candidate.tags.includes(tag)),
      ),
    )!;
    cy.visit(`/blog/${post.slug}/`);
    cy.get('[data-test="related-post-link"]')
      .should("have.length.within", 2, 3)
      .each(($link) => {
        const href = $link.attr("href") ?? "";
        expect(href).not.to.contain(`/blog/${post.slug}`);
      })
      .first()
      .then(($link) => {
        const related = posts.find((other) =>
          ($link.attr("href") ?? "").includes(`/blog/${other.slug}`),
        )!;
        const shared = related.tags.filter((tag) =>
          post.tags.map(tagSlug).includes(tagSlug(tag)),
        );
        expect(shared, "tags shared with the first related post").not.to.be
          .empty;
      });
  });
});

it("gives each post its own social card", () => {
  postIndex().then((posts) => {
    [posts[0].slug, "plausible-in-aks-with-fully-automated-tls"].forEach(
      (slug) => {
        const url = `https://walkersmith.me/social/${slug}.png`;
        cy.visit(`/blog/${slug}/`);
        cy.get('meta[property="og:image"]').should("have.attr", "content", url);
        cy.get('meta[property="og:image:width"]').should(
          "have.attr",
          "content",
          "1200",
        );
        cy.get('meta[name="twitter:image"]').should(
          "have.attr",
          "content",
          url,
        );
        cy.get('script[type="application/ld+json"]')
          .first()
          .invoke("text")
          .then((text) => {
            const posting = JSON.parse(text)["@graph"].find(
              (node: { "@type": string }) => node["@type"] === "BlogPosting",
            );
            expect(posting.image.url).to.equal(url);
          });
        cy.request(`/social/${slug}.png`)
          .its("headers")
          .its("content-type")
          .should("contain", "image/png");
      },
    );
  });
});

["/", "/blog/", "/recommendations/", "/tags/"].forEach((route) => {
  it(`uses the homepage card as the social image of ${route}`, () => {
    const url = "https://walkersmith.me/social/home.png";
    const tags: Record<string, string> = {
      'meta[property="og:image"]': url,
      'meta[property="og:image:width"]': "1200",
      'meta[property="og:image:height"]': "630",
      'meta[name="twitter:card"]': "summary_large_image",
      'meta[name="twitter:image"]': url,
    };
    cy.visit(route);
    Object.entries(tags).forEach(([selector, content]) => {
      cy.get(selector).should("have.attr", "content", content);
    });
    cy.get('meta[property="og:image:alt"]')
      .should("have.attr", "content")
      .and("not.be.empty");
    cy.request("/social/home.png")
      .its("headers")
      .its("content-type")
      .should("contain", "image/png");
  });
});

it("gives the resume its own social card", () => {
  const url = "https://walkersmith.me/social/resume.png";
  cy.visit("/resume/");
  cy.get('meta[property="og:image"]').should("have.attr", "content", url);
  cy.get('meta[name="twitter:image"]').should("have.attr", "content", url);
  cy.get('meta[name="twitter:card"]').should(
    "have.attr",
    "content",
    "summary_large_image",
  );
  cy.request("/social/resume.png")
    .its("headers")
    .its("content-type")
    .should("contain", "image/png");
});

// The nine agreed brand areas. The generated search index, which feeds the
// palette and the social cards, must use no other tag.
const brandTags = [
  "platform-engineering",
  "developer-experience",
  "ci-cd",
  "security-compliance",
  "distributed-systems",
  "system-design",
  "performance-reliability",
  "ai-engineering",
  "engineering-leadership",
];

it("uses only the brand tags in the generated search index", () => {
  postIndex().then((posts) => {
    posts.forEach((post) => {
      expect(post.tags, post.slug).to.have.length.within(1, 3);
      post.tags.forEach((tag) =>
        expect(brandTags, `${post.slug} tag ${tag}`).to.include(tag),
      );
    });
  });
  cy.visit("/tags/");
  cy.get('[data-test="tag-catalog-link"]').should(
    "have.length.at.most",
    brandTags.length,
  );
});
