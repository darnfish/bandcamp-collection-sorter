const assert = require('node:assert/strict')
const test = require('node:test')
const { fetchTopAlbums } = require('../last-fm')
const { runJob } = require('../run-job')

test('top albums uses the required public user and API key without auth secrets', async () => {
	const requests = []
	const client = {
		async get(path, options) {
			requests.push({ path, options })
			return { data: { topalbums: { album: requests.length === 1
				? Array.from({ length: 1000 }, (_, index) => ({ name: `album-${index}` }))
				: [{ name: 'last-album' }] } } }
		}
	}
	const albums = await fetchTopAlbums(client, {
		username: 'synthetic-user',
		apiKey: 'synthetic-api-key',
		sharedSecret: 'synthetic-shared-secret',
		sessionKey: 'synthetic-session-key'
	}, () => {})

	assert.equal(albums.length, 1001)
	assert.equal(requests.length, 2)
	for (const [index, request] of requests.entries()) {
		assert.equal(request.path, '/')
		assert.deepEqual(request.options.params, {
			method: 'user.getTopAlbums',
			format: 'json',
			user: 'synthetic-user',
			api_key: 'synthetic-api-key',
			limit: 1000,
			page: index + 1
		})
		assert.equal(JSON.stringify(request).includes('synthetic-shared-secret'), false)
		assert.equal(JSON.stringify(request).includes('synthetic-session-key'), false)
	}
})

test('missing Last.fm username or API key fails before any request', async () => {
	let calls = 0
	const client = { async get() { calls += 1 } }
	await assert.rejects(fetchTopAlbums(client, { username: '', apiKey: 'synthetic-api-key' }))
	await assert.rejects(fetchTopAlbums(client, { username: 'synthetic-user', apiKey: '' }))
	assert.equal(calls, 0)
})

test('a failed Last.fm request remains redacted by the job wrapper', async () => {
	const lines = []
	const client = {
		async get() {
			const error = new Error('synthetic-api-key synthetic-cookie')
			error.response = { status: 403 }
			throw error
		}
	}
	const succeeded = await runJob(
		() => fetchTopAlbums(client, { username: 'synthetic-user', apiKey: 'synthetic-api-key' }),
		line => lines.push(line)
	)
	assert.equal(succeeded, false)
	assert.deepEqual(lines, ['[BANDCAMP] Collection sort failed (HTTP 403)'])
})
