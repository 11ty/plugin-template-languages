const { strictEqual: equal } = require('node:assert')
const { describe, it } = require('node:test')

describe('Pug: CommonJS', { skip: !process.features.require_module }, function() {
	it('require() returns the plugin function', function() {
		equal(typeof require('../index.js'), 'function')
	})
})
