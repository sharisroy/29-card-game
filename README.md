# ♠ 29 Card Game

A browser version of **29**, the popular South Asian trick-taking card game. You can play against the computer, offline, or with friends on the same Wi-Fi. There's nothing to install.

**▶ Play now:** https://sharisroy.github.io/29-card-game/

## Features

- **Play vs computer**: you and your partner against two opponents.
- **3 difficulty levels**
  - **Easy**: relaxed AI that plays mostly random cards.
  - **Medium**: sensible AI that wins tricks cheaply and gives points to its partner.
  - **Hard**: remembers played cards, tracks who is out of which suit and draws out trumps.
- **Online multiplayer**: create a room, share the link, and play with up to 3 friends anywhere. Empty seats are played by the AI. Many rooms can run at once.
- **Mobile friendly**: works in phone browsers, in portrait and landscape.
- **Double / redouble** and proper bidding order (dealer bids last).
- **Card styles**: Classic, Four-Color, Royal Gold, Midnight.
- **Card labels**: Standard, With Names (JACK, NINE…), Big Index (easy to read on phones), plus optional point badges.
- **Table colours**: Green Felt, Ocean Blue, Royal Maroon, Walnut, Night.
- **Extras**: hint button, last-trick viewer, AI demo mode, adjustable speed and match target. Win/loss stats are saved for each level.
- **Works offline**: a single HTML file with no internet, images or libraries needed.

## How to play

| Card | J | 9 | A | 10 | K | Q | 8 | 7 |
|------|---|---|---|----|---|---|---|---|
| Points | 3 | 2 | 1 | 1 | 0 | 0 | 0 | 0 |

Cards rank from high to low as in the table, and the whole deck is worth 28 points.

1. **Deal:** 32 cards, 4 players in 2 teams (partners sit opposite each other). Each player first gets 4 cards.
2. **Bidding:** the player after the dealer opens (16+) against the next player, who must bid at least 1 more or pass. The first player can then call the **same** number to keep it, or pass. Whoever passes is out and the next player (the dealer last) takes on the one still in. If nobody bids, the dealer must bid 16.
3. **Secret trump:** the bidder picks a trump suit in secret, or chooses **7th card** (the suit of their 7th card becomes trump). Everyone then gets 4 more cards.
4. **Double / redouble:** once everyone has 8 cards, the bidder's opponents may **double**. If they do, the bidder may **redouble**.
5. **Play:** you have to follow the suit that was led if you can. If you can't, you can **ask for trump**: it is revealed, and you then have to play a trump if you hold one.
6. **Quick end:** once the defenders have enough points that the bid can't be made (for example 12 against a bid of 17), they can end the round straight away.
7. **Scoring:** if the bidding team reaches its bid it gains 1 point, otherwise it loses 1 (2 if doubled, 4 if redoubled). The first team to reach the target wins.

## Play online with friends

Up to 4 players from anywhere, on phones or computers. Empty seats are played by the AI.

1. Open the online site (see **Deploy online** below).
2. Tap **Create room**. You get a link and a 5-letter room code.
3. Send the link (Copy / Share / WhatsApp). Friends open it and tap **Join room**, or type the code on the main menu.
4. The host picks the seats and taps **Start game**. You can also start alone, against the AI.

Each room is a separate game, so many groups can play at the same time. If a player disconnects, the AI takes over their seat until they reconnect. The game runs in the host's browser, so if the host closes the page, the room ends.

### On the same Wi-Fi (no internet)

Run `node server.js` on one computer. Everyone opens the address it prints (for example `http://192.168.1.5:2929`), then uses **Create room** and **Join room** as above.

## Deploy online (Render)

Host the multiplayer server on [Render](https://render.com) so friends can join from anywhere, not just your Wi-Fi.

1. Push this repo to GitHub.
2. In Render, choose **New → Blueprint** and pick this repo. `render.yaml` sets everything up (free Node web service, start command `node server.js`).
   - Or choose **New → Web Service**, with build command `true` and start command `node server.js`.
3. Open the `https://….onrender.com` address Render gives you. The host lobby shows that link to share.

Notes:
- Render's free plan sleeps after 15 minutes without traffic, so the first visit afterwards can take up to a minute.

## Run locally

- **Single player:** just open `index.html` in any browser.
- **Multiplayer:** run `node server.js` (no `npm install` needed).

## Files

| File | Purpose |
|------|---------|
| `index.html` | The whole game: rules, AI, graphics and sound |
| `server.js` | Small Node.js server for Wi-Fi or online multiplayer (no dependencies) |
| `render.yaml` | Render deployment blueprint |

## Author

**Haris Chandra Roy**, [@sharisroy](https://github.com/sharisroy)
