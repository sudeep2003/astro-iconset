import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
// @ts-expect-error - .astro modules are compiled by the Astro vite plugin
import Icon from "../../components/Icon.astro";
// @ts-expect-error - .astro modules are compiled by the Astro vite plugin
import TwoGradientIcons from "../fixtures/astro/TwoGradientIcons.astro";

function idsIn(html: string): string[] {
  return [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]!);
}

// ─── internal ID deduplication ───

describe("Icon.astro — internal SVG IDs", () => {
  it("gives each inline instance of a multi-color icon its own internal IDs", async () => {
    const container = await AstroContainer.create();

    const first = await container.renderToString(Icon, {
      props: { name: "test:gradient", "is:inline": true },
    });
    const second = await container.renderToString(Icon, {
      props: { name: "test:gradient", "is:inline": true },
    });

    const firstIds = idsIn(first);
    const secondIds = idsIn(second);

    expect(firstIds.length).toBeGreaterThan(0);
    expect(secondIds.length).toBeGreaterThan(0);
    expect(firstIds).not.toEqual(secondIds);
    for (const id of firstIds) {
      expect(secondIds).not.toContain(id);
    }
  });

  it("keeps each instance's fill reference pointing at its own gradient", async () => {
    const container = await AstroContainer.create();

    const html = await container.renderToString(Icon, {
      props: { name: "test:gradient", "is:inline": true },
    });

    const [definedId] = idsIn(html);
    expect(definedId).toBeDefined();
    expect(html).toContain(`url(#${definedId})`);
    expect(definedId).not.toBe("paint0");
  });

  it("rewrites internal IDs for an imported icon passed via the icon prop", async () => {
    const container = await AstroContainer.create();
    const icon = {
      body:
        '<defs><linearGradient id="paint0"><stop offset="0" stop-color="#f00"/></linearGradient></defs>' +
        '<path d="M0 0h24v24H0z" fill="url(#paint0)"/>',
      width: 24,
      height: 24,
    };

    const html = await container.renderToString(Icon, { props: { icon } });

    expect(html).not.toContain('id="paint0"');
    expect(html).not.toContain("url(#paint0)");
  });

  it("rewrites internal IDs in sprite mode, where the body lives in a <symbol>", async () => {
    const container = await AstroContainer.create();

    const html = await container.renderToString(Icon, { props: { name: "test:gradient" } });

    expect(html).toContain("<symbol");
    expect(html).not.toContain('id="paint0"');
  });

  it("keeps two different icons on one page from sharing a gradient ID", async () => {
    const container = await AstroContainer.create();

    const html = await container.renderToString(TwoGradientIcons);

    const gradientIds = [...html.matchAll(/<linearGradient id="([^"]+)"/g)].map((m) => m[1]);
    expect(gradientIds).toHaveLength(2);
    expect(new Set(gradientIds).size).toBe(2);
  });
});

// ─── aria-hidden on decorative icons ───

const SIMPLE_ICON = { body: '<circle cx="12" cy="12" r="10"/>', width: 24, height: 24 };

function outerSvg(html: string): string {
  return html.match(/<svg[^>]*>/)![0];
}

describe.each([
  ["sprite", {}],
  ["inline", { "is:inline": true }],
])("Icon.astro — aria-hidden (%s mode)", (_, mode) => {
  async function render(props: Record<string, unknown>) {
    const container = await AstroContainer.create();
    return outerSvg(await container.renderToString(Icon, { props: { ...props, ...mode } }));
  }

  it.each([
    ["a name icon", { name: "test:circle" }],
    ["an imported icon", { icon: SIMPLE_ICON }],
    ["an empty title", { name: "test:circle", title: "" }],
    ["an empty aria-label", { name: "test:circle", "aria-label": "" }],
  ])("hides %s with no accessible name", async (_, props) => {
    expect(await render(props)).toContain('aria-hidden="true"');
  });

  it.each([
    ["a title", { title: "Home" }],
    ["a desc", { desc: "A house" }],
    ["an aria-label", { "aria-label": "Home" }],
    ["an aria-labelledby", { "aria-labelledby": "lbl" }],
  ])("does not hide an icon with %s", async (_, props) => {
    expect(await render({ name: "test:circle", ...props })).not.toContain("aria-hidden");
  });

  it("keeps the caller's aria-label on the svg", async () => {
    expect(await render({ name: "test:circle", "aria-label": "Home" })).toContain('aria-label="Home"');
  });

  it.each([
    ["false", "false", 'aria-hidden="false"'],
    ["boolean false", false, 'aria-hidden="false"'],
    ["true on a titled icon", "true", 'aria-hidden="true"'],
  ])("keeps the caller's aria-hidden when set to %s", async (_, value, expected) => {
    const svg = await render({ name: "test:circle", title: "Home", "aria-hidden": value });
    expect(svg).toContain(expected);
    expect(svg.match(/aria-hidden/g)).toHaveLength(1);
  });

  it("does not let a caller's aria-hidden=false be overridden on a decorative icon", async () => {
    const svg = await render({ name: "test:circle", "aria-hidden": "false" });
    expect(svg).toContain('aria-hidden="false"');
    expect(svg.match(/aria-hidden/g)).toHaveLength(1);
  });
});
