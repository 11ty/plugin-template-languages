# `@11ty/eleventy-plugin-pug`

Adds support for `.pug` files in Eleventy v3.0 and newer. Support for [`pug` was moved out of core as part of Project Slipstream](https://github.com/11ty/eleventy/pull/3074).

- 11ty Docs https://www.11ty.dev/docs/languages/pug/
- `pug` package: https://pugjs.org/

## Installation

```sh
npm install @11ty/eleventy-plugin-pug
```

Add to your configuration file (ESM version shown):

```js
import pugPlugin from "@11ty/eleventy-plugin-pug";

export default function (eleventyConfig) {
	eleventyConfig.addPlugin(pugPlugin);
}
```

CommonJS (Node 20.19+ or 22.12+):

```js
const pugPlugin = require("@11ty/eleventy-plugin-pug");

module.exports = function ($config) {
	$config.addPlugin(pugPlugin);
};
```

## Options

Plugin options are passed to [Pug](https://pugjs.org/api/reference.html#options). `basedir` defaults to the Eleventy includes directory.

```js
export default function ($config) {
	$config.addPlugin(pugPlugin, {
		doctype: "html",
		// Pug filters, here using Eleventy’s synchronous filters.
		filters: $config.getFilters({ type: "sync" }),
	});
}
```

Template data is not used as Pug options.

## Universal filters

Synchronous Eleventy filters are available on `this`, as in JavaScript templates.

```pug
a(href=this.url("/about/"))= this.slugify(title)
```

## Permalinks

Permalink strings render as Pug [plain text](https://pugjs.org/language/plain-text.html), so use [`#{}` (escaped) or `!{}` (unescaped)](https://pugjs.org/language/interpolation.html) for data.

```yaml
---
permalink: "/blog/#{blogpost.slug}/"
---
```
