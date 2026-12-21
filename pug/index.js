/**
 *	@fileoverview Plugin for Eleventy 3. Provides support for Pug templates.
 */
import createPugExtension from './extension.js'




/**
 *	@typedef {import('@11ty/eleventy').UserConfig} UserConfig
 */

//	TODO: 	Group Pug-only options under `pugOptions`, and
//			add `eleventyOptions` with options to customize
//			Eleventy’s behavior (e.g., fine-grained control of caching,
//			for instance).

/**
 *	@param {UserConfig} eleventyConfig
 *	@param {Object} [options = {}]
 */
export default function EleventyPluginPug(eleventyConfig, options = {}) {
	eleventyConfig.versionCheck(">=3.0.0-alpha.1");

	// Tell Eleventy to process `*.pug` files
	eleventyConfig.addTemplateFormats('pug')

	eleventyConfig.addExtension('pug', createPugExtension(eleventyConfig, options))
}

// Makes `require()` return the plugin function instead of the module namespace.
export { EleventyPluginPug as "module.exports" }
