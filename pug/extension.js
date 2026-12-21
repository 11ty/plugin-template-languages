import debugUtil from 'debug'
import pug	from 'pug'

import DEFAULT_PUG_OPTIONS from './defaults.js'


const debug 	= debugUtil('Eleventy:Plugins:Pug')

/**
 *	@param {Object} eleventyConfig
 *	@param {Object} [options = {}] - Pug options
 */
export default function createPugExtension(eleventyConfig, options = {}) {
	const pugOptions = Object.assign({}, DEFAULT_PUG_OPTIONS, options)

	// Read on first render so filters added after the plugin are included; Pug is synchronous.
	let filters

	// Exposes filters on `this`, bound to `page` and `eleventy` like in JavaScript templates.
	function render(compiled, data) {
		const context = { page: data.page, eleventy: data.eleventy }
		filters ??= eleventyConfig.getFilters({ type: 'sync' })
		for (const [name, filter] of Object.entries(filters)) {
			context[name] = (...args) => filter.call(context, ...args)
		}
		return compiled.call(context, data)
	}

	// Path → source → compiled function, since a template’s permalink and content compile separately.
	let cache = new Map()

	return {
		outputFileExtension: 'html',

		compileOptions: {
			// Renders as Pug plain text, so `#{}` interpolation works and `404.html` does not become a tag.
			permalink(permalink, inputPath) {
				// Eleventy replaces the permalink with this return value, so non-strings pass through.
				if (typeof permalink !== 'string') {
					return permalink
				}

				const compiled = pug.compile(`| ${permalink}`, { filename: inputPath })
				return function(data) {
					return render(compiled, data)
				}
			},
		},

		// Runs once per build, so the cache never outlives a watch rebuild.
		init() {
			cache = new Map()
		},

		/**
		 *	@param {String} inputSource - Source of the input file
		 *	@param {String} inputPath   - Path of the input file
		 */
		compile(inputSource, inputPath) {
			let sources = cache.get(inputPath)
			if (!sources) {
				sources = new Map()
				cache.set(inputPath, sources)
			}

			let compiled = sources.get(inputSource)
			if (!compiled) {
				debug('Compiling %o', inputPath)
				compiled = pug.compile(inputSource, {
					...pugOptions,
					basedir: pugOptions.basedir ?? this.config.directories.includes,
					filename: inputPath,
				})
				sources.set(inputSource, compiled)
			}

			this.addDependencies(inputPath, compiled.dependencies)

			return function(data) {
				return render(compiled, data)
			}
		},
	}
}
