async function fetchTopAlbums(client, { username, apiKey }, log = console.log) {
	if (typeof username !== 'string' || !username.trim())
		throw new Error('LAST_FM_USERNAME is required')
	if (typeof apiKey !== 'string' || !apiKey.trim())
		throw new Error('LAST_FM_API_KEY is required')

	let albums = []
	let page = 1

	for (;;) {
		// user.getTopAlbums is a public read method. It requires a user and API key,
		// not a session key, authentication token or shared secret.
		const { data: { topalbums: { album: currentAlbums } } } = await client.get('/', {
			params: {
				method: 'user.getTopAlbums',
				format: 'json',
				user: username,
				api_key: apiKey,
				limit: 1000,
				page
			}
		})

		albums.push(...currentAlbums)
		page += 1
		log(`[LAST.FM] Got ${albums.length} items, ${currentAlbums.length} new`)

		if (currentAlbums.length < 1000)
			break
	}

	return albums
}

module.exports = { fetchTopAlbums }
