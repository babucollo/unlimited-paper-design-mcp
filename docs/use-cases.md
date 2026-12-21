# Best use cases

What this MCP is best at, ranked, with prompts you can paste. Paper is a real design canvas, so the agent writes layers you can edit by hand afterward.

## 1. Landing page from a brief

Best overall: fast to judge, easy to iterate.

> Design a landing page for a coffee subscription startup. Warm paper palette, Swiss editorial type, one hero, one feature row, one pricing block. Write it into Paper and screenshot after each section.

Tools used: `create_artboard`, `write_jsx`, `get_screenshot`, `update_styles`.

Tip: ask for one section per write so you can steer early.

## 2. Design system extraction

Turn a site or screenshot into tokens you actually use.

> Extract the palette, type scale, spacing and radii from this screenshot into Paper tokens, then build a swatch board and a specimen card for each font style.

Tools used: `create_tokens`, `set_tokens`, `get_font_family_info`, `write_jsx`.

## 3. Blog and editorial layouts

Long-form layouts with real hierarchy.

> Lay out a blog article page: 12-column grid, 680px reading column, pull quote, image with caption, author card. Use Inter Tight for headings and Inter for body.

## 4. Portfolio or case study page

> Build a portfolio page for a motion designer: oversized name, three project cards with hover states shown side by side, footer with contact.

## 5. Component library

Make reusable Paper components, not one-off frames.

> Create Button, Input and Card components in Paper with variants for rest, hover, and disabled, then place a small gallery of instances.

Tools used: `write_jsx_component`, `write_jsx`, `update_props`.

## 6. Visual QA loop

The agent can see its own work.

> Screenshot the artboard, list every spacing or alignment problem you see, fix them, screenshot again.

## 7. Design to code

When the design is approved, export it.

> Export the pricing card as JSX with inline styles, then as Tailwind.

Tools used: `export_jsx`, `get_computed_styles`, `get_fill_image`.

## 8. Mobile screens

> Create a mobile screen for a wallet app at 390x844 with a status bar, balance card, and transaction list.

## When to reach for something else

- Simple diagrams or flowcharts: a text or diagram tool is faster.
- Pixel-perfect clones of an existing site: pair with a scraping/design-system tool first.
- Code review, docs, or anything without a visual output: Paper adds nothing.
