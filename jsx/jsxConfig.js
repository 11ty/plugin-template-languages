import "tsx/esm";
import { renderToStaticMarkup } from "react-dom/server";

export default function (eleventyConfig) {
	eleventyConfig.addTemplateFormats("jsx");

	eleventyConfig.addExtension("jsx", {
		key: "11ty.js",
		read: false,
		compile: function () {
			return async function (data) {
				let content = await this.defaultRenderer(data);
				// Plain strings pass through so their HTML is not escaped.
				if (typeof content === "string") {
					return content;
				}
				return renderToStaticMarkup(content);
			};
		},
	});
}
