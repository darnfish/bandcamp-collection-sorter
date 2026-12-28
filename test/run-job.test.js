const assert = require('node:assert/strict')
const test = require('node:test')
const { runJob } = require('../run-job')

test('a successful job does not log an error', async () => {
	const lines = []
	const succeeded = await runJob(async () => {}, line => lines.push(line))
	assert.equal(succeeded, true)
	assert.deepEqual(lines, [])
})

test('an Axios-like failure logs only a fixed message and validated HTTP status', async () => {
	const secrets = ['synthetic-api-key', 'synthetic-session-key', 'synthetic-cookie']
	const error = new Error(`request to https://example.test/?api_key=${secrets[0]} failed`)
	error.config = {
		url: `https://example.test/?sk=${secrets[1]}`,
		headers: { Cookie: secrets[2] },
		params: { api_key: secrets[0], sk: secrets[1] },
		data: secrets.join(':')
	}
	error.response = { status: 401, data: { token: secrets[1] } }
	const lines = []

	const succeeded = await runJob(async () => { throw error }, line => lines.push(line))

	assert.equal(succeeded, false)
	assert.deepEqual(lines, ['[BANDCAMP] Collection sort failed (HTTP 401)'])
	for (const secret of secrets)
		assert.equal(lines.join('\n').includes(secret), false)
})

test('unknown errors and malicious status fields cannot enter the log', async () => {
	const lines = []
	const error = new Error('synthetic-secret-in-message')
	error.response = { status: 'synthetic-secret-in-status' }
	assert.equal(await runJob(async () => { throw error }, line => lines.push(line)), false)
	assert.deepEqual(lines, ['[BANDCAMP] Collection sort failed'])

	const other = { response: { get status() { throw new Error('synthetic-secret-in-getter') } } }
	assert.equal(await runJob(async () => { throw other }, line => lines.push(line)), false)
	assert.deepEqual(lines, [
		'[BANDCAMP] Collection sort failed',
		'[BANDCAMP] Collection sort failed'
	])
})
