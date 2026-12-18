import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Icon from "../../components/react/Icon";

function render(props: Record<string, unknown>): string {
  const html = renderToStaticMarkup(createElement(Icon as never, props));
  return html.match(/<svg[^>]*>/)![0];
}

// ─── aria-hidden on decorative icons ───

describe("React <Icon> — aria-hidden", () => {
  it.each([
    ["a name icon", { name: "test:circle" }],
    ["an imported icon", { icon: { body: "<circle r='1'/>", width: 24, height: 24 } }],
    ["an empty aria-label", { name: "test:circle", "aria-label": "" }],
  ])("hides %s with no accessible name", (_, props) => {
    expect(render(props)).toContain('aria-hidden="true"');
  });

  it.each([
    ["a title", { title: "Home" }],
    ["a desc", { desc: "A house" }],
    ["an aria-label", { "aria-label": "Home" }],
    ["an aria-labelledby", { "aria-labelledby": "lbl" }],
  ])("does not hide an icon with %s", (_, props) => {
    expect(render({ name: "test:circle", ...props })).not.toContain("aria-hidden");
  });

  it("keeps the caller's aria-label on the svg", () => {
    expect(render({ name: "test:circle", "aria-label": "Home" })).toContain('aria-label="Home"');
  });

  it.each([
    ["false", "false"],
    ["boolean false", false],
  ])("lets the caller's aria-hidden=%s win on a decorative icon", (_, value) => {
    const svg = render({ name: "test:circle", "aria-hidden": value });
    expect(svg).toContain('aria-hidden="false"');
    expect(svg.match(/aria-hidden/g)).toHaveLength(1);
  });
});
