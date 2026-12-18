const ANCHORED_HEADINGS = ["h2", "h3", "h4", "h5", "h6"];
const WRAPPER_CLASS = "heading-anchor-group";

function buildAnchorNode(id, headingText) {
    return {
        type: "element",
        tagName: "a",
        properties: {
            className: ["heading-anchor"],
            href: `#${id}`,
            ariaLabel: headingText ? `رابط قسم: ${headingText}` : "رابط القسم",
        },
        children: [
            {
                type: "element",
                tagName: "svg",
                properties: {
                    ariaHidden: "true",
                    className: ["heading-anchor-icon"],
                    viewBox: "0 0 24 24",
                    width: 16,
                    height: 16,
                    fill: "none",
                    stroke: "currentColor",
                    strokeWidth: 2,
                    strokeLinecap: "round",
                    strokeLinejoin: "round",
                },
                children: [
                    {
                        type: "element",
                        tagName: "path",
                        properties: {
                            d: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71",
                        },
                        children: [],
                    },
                    {
                        type: "element",
                        tagName: "path",
                        properties: {
                            d: "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71",
                        },
                        children: [],
                    },
                ],
            },
        ],
    };
}

// Runs after satteriHeadingIdsPlugin so every heading already has its final
// slugged id. Wrapping in a sibling container avoids nested <a> elements when
// a heading contains a Markdown link and keeps the heading's accessible name
// free of anchor label text.
export const headingAnchors = {
    name: "heading-anchors",
    element: {
        filter: ANCHORED_HEADINGS,
        visit(node, ctx) {
            const id = node.properties?.id;
            if (typeof id !== "string" || id.length === 0) return;

            const parent = ctx.parent(node);
            if (
                parent?.type === "element" &&
                Array.isArray(parent.properties?.className) &&
                parent.properties.className.includes(WRAPPER_CLASS)
            ) {
                return;
            }

            const headingText = ctx.textContent(node).replace(/\s+/g, " ").trim();

            ctx.wrapNode(node, {
                type: "element",
                tagName: "div",
                properties: {
                    className: [WRAPPER_CLASS, `heading-anchor-${node.tagName}`],
                },
                children: [buildAnchorNode(id, headingText)],
            });
        },
    },
};
