import { strictEqual } from "node:assert";
import { test } from "node:test";

import Eleventy from "@11ty/eleventy";
import JsxPlugin from "../jsxConfig.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const dirname = path.dirname(import.meta.url);
const input = fileURLToPath(path.join(dirname, "stubs"));

export async function getTestResults(configCallback) {
	let elev = new Eleventy(input, undefined, {
		config: (eleventyConfig) => {
			eleventyConfig.addPlugin(JsxPlugin);

			configCallback(eleventyConfig);
		},
	});

	return await elev.toJSON();
}

test("JSX standard template", async function () {
	const md = `---
layout: MainLayout.jsx
---
The body goes here.
`;
	let results = await getTestResults((eleventyConfig) => {
		eleventyConfig.addTemplate("hello.md", md, {
			name: "Zach",
		});
	});
	let result = results.find((entry) => entry.url === "/hello/");

	const expected = `<body><h1>Zach</h1><div><p>The body goes here.</p>\n</div></body>`

	strictEqual(result.content, expected);
});

test("JSX template that returns a string", async function () {
	let results = await getTestResults(() => {});
	let result = results.find((entry) => entry.url === "/string/");

	strictEqual(result.content, "<p>Plain string</p>");
});

test("JSX template that returns an array", async function () {
	let results = await getTestResults(() => {});
	let result = results.find((entry) => entry.url === "/array/");

	strictEqual(result.content, "<li>a</li><li>b</li>");
});
