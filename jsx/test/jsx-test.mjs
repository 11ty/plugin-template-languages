import { strictEqual } from "node:assert";
import { test } from "node:test";

import Eleventy from "@11ty/eleventy";
import JsxPlugin from "../jsxConfig.js";
import { fileURLToPath } from "node:url";

const input = fileURLToPath(new URL("./stubs/", import.meta.url));

export async function getTestResults(configCallback, pluginOptions) {
	let elev = new Eleventy(input, undefined, {
		quietMode: true,
		config: (eleventyConfig) => {
			eleventyConfig.addPlugin(JsxPlugin, pluginOptions);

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

test("TSX standard template", async function () {
	const md = `---
layout: MainLayout.tsx
---
The body goes here.
`;
	let results = await getTestResults((eleventyConfig) => {
		eleventyConfig.addTemplate("hello.md", md, {
			name: "<Zach>",
		});
	});
	let result = results.find((entry) => entry.url === "/hello/");

	const expected = `<body><h1>&lt;Zach&gt;</h1><div><p>The body goes here.</p>\n</div></body>`

	strictEqual(result.content, expected);
});

test("TSX template escapes text", async function () {
	let results = await getTestResults(() => {});
	let result = results.find((entry) => entry.url === "/escaped/");

	strictEqual(result.content, "<p>&lt;script&gt;alert(1)&lt;/script&gt;</p>");
});

test("Custom render option", async function () {
	let results = await getTestResults(() => {}, {
		render: (content) => `custom:${content.tag}`,
	});
	let result = results.find((entry) => entry.url === "/escaped/");

	strictEqual(result.content, "custom:p");
});

test("render export gets functions as this", async function () {
	let results = await getTestResults(() => {});
	let result = results.find((entry) => entry.url === "/filter/");

	strictEqual(result.content, "<p>possums-rule</p>");
});
