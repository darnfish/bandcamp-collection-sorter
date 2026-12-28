const FAILURE = '[BANDCAMP] Collection sort failed'

function safeHttpStatus(error) {
	try {
		const status = error?.response?.status
		return Number.isInteger(status) && status >= 100 && status <= 599 ? status : null
	} catch {
		return null
	}
}

async function runJob(job, logError = console.error) {
	try {
		await job()
		return true
	} catch (error) {
		// Axios errors carry request URLs, headers, bodies and credential params.
		// Never log the error object or its message.
		const status = safeHttpStatus(error)
		logError(status === null ? FAILURE : `${FAILURE} (HTTP ${status})`)
		return false
	}
}

module.exports = { runJob }
