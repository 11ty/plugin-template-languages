import {strictEqual as equal} from 'node:assert'

import {
    describe,
    describe as context,
    it
}   from 'node:test'

//	test subjects
import plugin from '../index.js'
import Eleventy from '@11ty/eleventy'

async function getResults(input, filename, content, data, pugOptions = {}) {
	let eleventyInstance = new Eleventy(input, undefined, {
		config: function(eleventyConfig) {
			// notable: these tests use .eleventyignore to filter out some include files
			eleventyConfig.addPlugin(plugin, pugOptions);
			eleventyConfig.addTemplate(filename, content, data);
		}
	})

	return eleventyInstance.toJSON();
}

describe('Pug: Tests ported from core', function() {

	context('Virtual template', function() {
		const input = './pug/test-stubs/virtual'

		it('Render file', async function() {
			let results = await getResults(input, "index.pug", "p= name", { name: "Zach" });
			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p>Zach</p>`);
		})

		it('Render file with function in data', async function() {
			let results = await getResults(input, "index.pug", "p= name()", { name: () => "Zach2" });
			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p>Zach2</p>`);
		})
	});

	context('Includes and extends', function() {
		const input = './pug/test-stubs/virtual'

		it('With include (absolute path)', async function() {
			let results = await getResults(input, "index.pug", `p
	include /included.pug`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p><span>This is an include.</span></p>`);
		})

		it('With include (relative path with dot slash)', async function() {
			let results = await getResults(input, "index.pug", `p
	include ./_includes/included.pug`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p><span>This is an include.</span></p>`);
		})

		it('With include (relative path no leading dot slash)', async function() {
			let results = await getResults(input, "index.pug", `p
	include _includes/included.pug`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p><span>This is an include.</span></p>`);
		})

		it('With include (relative path double dot slash)', async function() {
			let results = await getResults(input, "index.pug", `p
	include ../included-relative.pug`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p><span>This is a relative include.</span></p>`);
		})

		it('With include (absolute path) and data', async function() {
			let results = await getResults(input, "index.pug", `p
	include /includedvar.pug`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p><span>This is Zach.</span></p>`);
		})

		it('With include (absolute path) and data, inline var overrides data', async function() {
			let results = await getResults(input, "index.pug", `
- var name = "Bill";
p
	include /includedvar.pug`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p><span>This is Bill.</span></p>`);
		})

		it('With extends (absolute path)', async function() {
			let results = await getResults(input, "index.pug", `extends /layout.pug
block content
  h1= name`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<html><body><h1>Zach</h1></body></html>`);
		})

		it('With extends (relative path)', async function() {
			let results = await getResults(input, "index.pug", `extends ./_includes/layout.pug
block content
  h1= name`, { name: "Zach" });

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<html><body><h1>Zach</h1></body></html>`);
		})
	})

	context('Filters', function() {
		const input = './pug/test-stubs/virtual'

		it('Add one filter', async function() {
			let pugOptions = {
				filters: {
					makeUppercase: function (text, options) {
						return text.toUpperCase();
					},
				}
			};

			let results = await getResults(input, "index.pug", `p
  :makeUppercase()
    Zach
`, {}, pugOptions);

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p>ZACH</p>`);
		})
	})

	context('Options', function() {
		const input = './pug/test-stubs/virtual'

		it('Applies plugin options', async function() {
			let results = await getResults(input, "index.pug", "input(checked=true)", {}, { doctype: "html" });
			equal(results[0].content, `<input checked>`);
		})

		it('Does not leak options into other plugin instances', async function() {
			await getResults(input, "index.pug", "input(checked=true)", {}, { doctype: "html" });
			let results = await getResults(input, "index.pug", "input(checked=true)", {});
			equal(results[0].content, `<input checked="checked"/>`);
		})

		it('Does not treat data as options', async function() {
			let results = await getResults(input, "index.pug", "p= name", { name: "Zach", self: true });
			equal(results[0].content, `<p>Zach</p>`);
		})
	})

	context('Permalinks', function() {
		const input = './pug/test-stubs/virtual'

		it('Leaves a plain permalink alone', async function() {
			let results = await getResults(input, "index.pug", "p hi", { permalink: "404.html" });
			equal(results[0].outputPath, "./_site/404.html");
		})

		it('Interpolates data', async function() {
			let results = await getResults(input, "index.pug", "p hi", { permalink: "/posts/#{slug}/", slug: "hello" });
			equal(results[0].outputPath, "./_site/posts/hello/index.html");
		})

		it('Skips interpolation with dynamicPermalink: false', async function() {
			let results = await getResults(input, "index.pug", "p hi", { permalink: "/#{slug}.html", slug: "hello", dynamicPermalink: false });
			equal(results[0].outputPath, "./_site/#{slug}.html");
		})

		it('Supports permalink functions', async function() {
			let results = await getResults(input, "index.pug", "p hi", { permalink: data => `/${data.slug}/`, slug: "hello" });
			equal(results[0].outputPath, "./_site/hello/index.html");
		})
	})

	context('Dependencies', function() {
		it('Registers includes as dependencies', async function() {
			let eleventyInstance = new Eleventy('./pug/test-stubs/virtual', undefined, {
				config: function(eleventyConfig) {
					eleventyConfig.addPlugin(plugin);
					eleventyConfig.addTemplate("index.pug", `p
	include /included.pug
	include ../included-relative.pug`, {});
				}
			})

			await eleventyInstance.toJSON();

			let uses = eleventyInstance.eleventyConfig.usesGraph;
			equal(uses.isFileRelevantTo("./pug/test-stubs/virtual/index.pug", "./pug/test-stubs/virtual/_includes/included.pug"), true);
			equal(uses.isFileRelevantTo("./pug/test-stubs/virtual/index.pug", "./pug/test-stubs/included-relative.pug"), true);
		})
	})

	context('Universal filters on `this`', function() {
		const input = './pug/test-stubs/virtual'

		async function getFilterResults(content, data, configCallback) {
			let eleventyInstance = new Eleventy(input, undefined, {
				config: function(eleventyConfig) {
					eleventyConfig.addPlugin(plugin);
					configCallback?.(eleventyConfig);
					eleventyConfig.addTemplate("index.pug", content, data);
				}
			})
			return eleventyInstance.toJSON();
		}

		it('Calls a filter added after the plugin', async function() {
			let results = await getFilterResults("p= this.toUpper(name)", { name: "Zach" }, eleventyConfig => {
				eleventyConfig.addFilter("toUpper", (str) => str.toUpperCase());
			});
			equal(results[0].content, `<p>ZACH</p>`);
		})

		it('Calls a built-in filter in an attribute', async function() {
			let results = await getFilterResults(`a(href=this.slugify("Hello World"))`, {});
			equal(results[0].content, `<a href="hello-world"></a>`);
		})

		it('Binds page to the filter', async function() {
			let results = await getFilterResults("p= this.myUrl()", {}, eleventyConfig => {
				eleventyConfig.addFilter("myUrl", function() { return this.page.url; });
			});
			equal(results[0].content, `<p>/</p>`);
		})

		it('Calls a filter in a permalink', async function() {
			let results = await getFilterResults("p hi", { title: "Hello World", permalink: "/#{this.slugify(title)}/" });
			equal(results[0].outputPath, "./_site/hello-world/index.html");
		})

		it('Leaves out async filters', async function() {
			let results = await getFilterResults("p= typeof this.later", {}, eleventyConfig => {
				eleventyConfig.addFilter("later", async (str) => str);
			});
			equal(results[0].content, `<p>undefined</p>`);
		})
	})

	context('Universal filters', function() {
		const input = './pug/test-stubs/virtual'

		it('Add all universal filters', async function() {
			let eleventyInstance = new Eleventy(input, undefined, {
				config: function(eleventyConfig) {
					// notable: these tests use .eleventyignore to filter out some include files
					eleventyConfig.addFilter("toUpper", (name) => name.toUpperCase());

					eleventyConfig.addPlugin(plugin, {
						// synchronous only
						filters: eleventyConfig.getFilters({ type: "sync" }),
					});

					eleventyConfig.addTemplate("index.pug", `p
  :toUpper()
    Zach
`, {});
				}
			})

			let results = await eleventyInstance.toJSON();

			equal(results.length, 1);
			equal(results[0].outputPath, "./_site/index.html");
			equal(results[0].url, "/");
			equal(results[0].content, `<p>ZACH</p>`);
		})
	})
})
