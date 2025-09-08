import { expect, test } from "bun:test";
import { splitHtmlToPages } from "./splitHtmlToPages";
import type { HtmlPageSplitterOptions } from "./types";

test("should split simple text into pages", async () => {
	const html =
		"<p>This is a simple paragraph that should be split into multiple pages based on the container height.</p>";
	document.body.innerHTML = html;

	const options: HtmlPageSplitterOptions = {
		container: document.body,
		// classes: ['page'],
	};

	console.log("Document height:", document.body.clientHeight);

	const pages = await Array.fromAsync(splitHtmlToPages(html, options));

	console.log("pages", pages);

	expect(pages.length).toBeGreaterThan(0);
	expect(pages[0]).toContain("<p>");
});
