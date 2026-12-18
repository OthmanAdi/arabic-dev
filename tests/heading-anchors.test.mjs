import assert from "node:assert/strict";
import test from "node:test";

import { satteriHeadingIdsPlugin } from "@astrojs/markdown-satteri";
import { markdownToHtml, mdxToJs } from "satteri";

import { headingAnchors } from "../src/heading-anchors.mjs";

function renderMarkdown(source) {
    const astro = { frontmatter: {}, headings: [] };
    const result = markdownToHtml(source, {
        hastPlugins: [satteriHeadingIdsPlugin(), headingAnchors, satteriHeadingIdsPlugin()],
        data: { astro },
    });
    return { html: result.html, headings: result.data.astro.headings };
}

test("wraps h2 through h6 with sibling anchor links matching Arabic and mixed slugs", () => {
    const { html, headings } = renderMarkdown(
        [
            "# عنوان رئيسي",
            "",
            "## خطوات المساهمة",
            "",
            "### النص البرمجي ووسوم HTML",
            "",
            "#### تفصيل إضافي",
        ].join("\n"),
    );

    // h1 stays unwrapped.
    assert.match(html, /^<h1 id="عنوان-رئيسي">عنوان رئيسي<\/h1>/);
    assert.doesNotMatch(html, /heading-anchor-h1/);

    assert.match(
        html,
        /<div class="heading-anchor-group heading-anchor-h2"><h2 id="خطوات-المساهمة">خطوات المساهمة<\/h2><a class="heading-anchor" href="#خطوات-المساهمة" aria-label="رابط قسم: خطوات المساهمة"><svg[^>]*aria-hidden="true"/,
    );
    assert.match(
        html,
        /<div class="heading-anchor-group heading-anchor-h3"><h3 id="النص-البرمجي-ووسوم-html">النص البرمجي ووسوم HTML<\/h3><a class="heading-anchor" href="#النص-البرمجي-ووسوم-html" aria-label="رابط قسم: النص البرمجي ووسوم HTML">/,
    );
    assert.match(
        html,
        /<div class="heading-anchor-group heading-anchor-h4"><h4 id="تفصيل-إضافي">تفصيل إضافي<\/h4><a class="heading-anchor" href="#تفصيل-إضافي"/,
    );

    assert.deepEqual(headings, [
        { depth: 1, slug: "عنوان-رئيسي", text: "عنوان رئيسي" },
        { depth: 2, slug: "خطوات-المساهمة", text: "خطوات المساهمة" },
        { depth: 3, slug: "النص-البرمجي-ووسوم-html", text: "النص البرمجي ووسوم HTML" },
        { depth: 4, slug: "تفصيل-إضافي", text: "تفصيل إضافي" },
    ]);
});

test("deduplicates repeated heading slugs and links each anchor to its own id", () => {
    const { html, headings } = renderMarkdown("## مثال عملي\n\n## مثال عملي\n");

    assert.match(
        html,
        /<h2 id="مثال-عملي">مثال عملي<\/h2><a class="heading-anchor" href="#مثال-عملي"/,
    );
    assert.match(
        html,
        /<h2 id="مثال-عملي-1">مثال عملي<\/h2><a class="heading-anchor" href="#مثال-عملي-1"/,
    );
    assert.deepEqual(
        headings.map((h) => h.slug),
        ["مثال-عملي", "مثال-عملي-1"],
    );
});

test("avoids nested anchor elements when a heading already contains a Markdown link", () => {
    const { html } = renderMarkdown(
        "### التضمينات المتجهية ([Embeddings](https://example.com)) ومخزن المتجهات\n",
    );

    assert.match(
        html,
        /<div class="heading-anchor-group heading-anchor-h3"><h3 id="[^"]+">التضمينات المتجهية \(<a href="https:\/\/example\.com">Embeddings<\/a>\) ومخزن المتجهات<\/h3><a class="heading-anchor" href="#[^"]+" aria-label="رابط قسم: التضمينات المتجهية \(Embeddings\) ومخزن المتجهات">/,
    );
});

test("does not double-wrap headings if the plugin runs more than once", () => {
    const result = markdownToHtml("## أسلوب الكتابة\n", {
        hastPlugins: [satteriHeadingIdsPlugin(), headingAnchors, headingAnchors],
    });

    const wrapperCount = (result.html.match(/heading-anchor-group/g) ?? []).length;
    assert.equal(wrapperCount, 1);
});

test("compiles cleanly through the MDX pipeline with HTML attribute names", () => {
    const astro = { frontmatter: {}, headings: [] };
    const { code, data } = mdxToJs("## ملفات MDX\n\nفقرة تجريبية.\n", {
        hastPlugins: [satteriHeadingIdsPlugin(), headingAnchors, satteriHeadingIdsPlugin()],
        jsxImportSource: "astro",
        elementAttributeNameCase: "html",
        data: { astro },
    });

    assert.match(code, /heading-anchor-group heading-anchor-h2/);
    assert.match(code, /href:\s*"#ملفات-mdx"/);
    assert.match(code, /"aria-label":\s*"رابط قسم: ملفات MDX"/);
    assert.match(code, /"aria-hidden":\s*"true"/);
    assert.match(code, /"stroke-width":\s*"2"/);
    assert.deepEqual(data.astro.headings, [{ depth: 2, slug: "ملفات-mdx", text: "ملفات MDX" }]);
});
