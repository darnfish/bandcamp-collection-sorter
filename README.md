# Bandcamp Collection Sorter
Sort your Bandcamp collection based on your top Last.fm albums.

Run this once, or as a regular job to keep your Bandcamp collection in sync with your Last.fm 😎

Your Bandcamp collection will first be sorted by your most listened to albums, and then for albums in your Bandcamp collection that could not be found in your Last.fm listening history, alphabetically based on the artists name.

For an example of how this looks, see [bc/darnfish](https://bandcamp.com/darnfish) and [lfm/darnfish/top_albums](https://www.last.fm/user/darnfish/library/albums?date_preset=ALL)

## Usage
Clone the repository down and enter it:
```
git clone git@github.com:darnfish/bandcamp-collection-sorter.git
cd bandcamp-collection-sorter
```

Populate your `.env` file with the following values:
```
BANDCAMP_COOKIE=

LAST_FM_USERNAME=
LAST_FM_API_KEY=
```

### BANDCAMP_COOKIE
1. On a logged in tab of [bandcamp.com](https://bandcamp.com), open Developer Tools (F12) / Inspect Element.
2. Open the Network tab.
3. Filter by Fetch/XHR, at the top of the DevTools window.
4. Refresh the page via F5 or CMD+R.
5. Look for any request that shows up in the table, such as `collection_summary`.
6. Under the Headers tab, scroll down to Request Headers and copy the value for Cookie. It should begin with `client_id=`.
7. Append it to the end of `BANDCAMP_COOKIE=` inside the `.env` file.

### LAST_FM_USERNAME & LAST_FM_API_KEY
1. Set `LAST_FM_USERNAME` to the Last.fm profile whose top albums you want to use.
2. Get an API key from your [Last.fm API accounts](https://www.last.fm/api/accounts) or [create an API account](https://www.last.fm/api/account/create), if your account permits it.
3. Set `LAST_FM_API_KEY` to that key. The public `user.getTopAlbums` method does not use a shared secret, session key, or browser authorization token.

---

Once all these fields are filled out in `.env`, run `node .` inside the Terminal window with that you used to run `git clone` and `cd`. Your Bandcamp collection and Last.fm top albums will be pulled, albums in both lists will be matched, and your Bandcamp collection will automatically be updated.

```
[BANDCAMP] Authenticated as darnfish (id=5486543,url=https://bandcamp.com/darnfish)
[BANDCAMP] Got 20 items, 20 new
[BANDCAMP] Got 40 items, 20 new
...
[LAST.FM] Got 1000 items, 1000 new
[LAST.FM] Got 2000 items, 1000 new
...
[MATCHENGINE] Matched 216 albums, 32 albums could not be matched, saved to unmatched.txt
[SORTENGINE] Matched items sorted by play count, unmatched items sorted by alphabetical order of artist name
[BANDCAMP] Sorted 248 albums in your collection
```

> **NOTE**: Your previous Bandcamp collection order will be automatically overwritten upon running `node .`. The last scraped Bandcamp collection status will be written to `collection_items.json`, but running the script for a second time will overwrite this once and for all. If you want to have a copy of your previous collection, make sure to back up this file once it is first created.

For albums that could not be matched, they will be inserted after your sorted albums in alphabetical order based on the artists' name

## License
MIT
