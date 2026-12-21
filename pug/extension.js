import debugUtil from 'debug'
import pug	from 'pug'

import DEFAULT_PUG_OPTIONS from './defaults.js'


const debug 	= debugUtil('Eleventy:Plugins:Pug')

/**
 *	@param {Object} [options = {}] - Pug options
 */
export default function createPugExtension(options = {}) {
	const pugOptions = Object.assign({}, DEFAULT_PUG_OPTIONS, options)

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

				const render = pug.compile(`| ${permalink}`, { filename: inputPath })
				return function(data) {
					return render(data)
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
				return compiled(data)
			}
		},
	}
}
