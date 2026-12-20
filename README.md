# Pals - Guess The Comic

A comic cover guessing game.

https://palsguesthecomic.vercel.app/

## Games

* **Guess the cover:** a DC or Marvel cover from a year or year range you choose, revealed piece by piece. You get 6 guesses.
* **Ranked:** 10 random DC or Marvel covers, with more points for guessing sooner. Your score goes to the leaderboard.
* **Play with friends:** a room for up to 8 players, with 5 or 10 rounds.
* **Custom hints:** upload your own cropped images and pick the secret comic.

## Framework

* [ultra-light-js](https://www.npmjs.com/package/ultra-light-js)

## Dependencies

* [@upstash/redis](https://www.npmjs.com/package/@upstash/redis)
* [better-wiki](https://www.npmjs.com/package/better-wiki)
* [drift-zoom](https://www.npmjs.com/package/drift-zoom)
* [express](https://www.npmjs.com/package/express)

## Run locally

```bash
pnpm install
pnpm dev
```
