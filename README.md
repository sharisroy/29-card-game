# ♠ 29 Card Game

A browser version of **29**, the popular South Asian trick-taking card game. You can play against the computer, offline, or with friends on the same Wi-Fi. There's nothing to install.

**▶ Play now:** https://sharisroy.github.io/29-card-game/

## Features

- **Play vs computer**: you and your partner against two opponents.
- **3 difficulty levels**
  - **Easy**: relaxed AI that plays mostly random cards.
  - **Medium**: sensible AI that wins tricks cheaply and gives points to its partner.
  - **Hard**: remembers played cards, tracks who is out of which suit and draws out trumps.
- **Wi-Fi multiplayer**: up to 4 people on the same network. Empty seats are played by the AI.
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
2. **Bidding:** players bid from 16 to 28 on how many points their team will win, or pass.
3. **Secret trump:** the highest bidder chooses a trump suit in secret. Everyone then gets 4 more cards.
4. **Play:** you have to follow the suit that was led if you can. If you can't, you can **ask for trump**: it is revealed, and you then have to play a trump if you hold one.
5. **Scoring:** if the bidding team reaches its bid it gains 1 point, otherwise it loses 1. The first team to reach the target wins.

## Play with friends on the same Wi-Fi

1. Install [Node.js](https://nodejs.org) on one computer.
2. Download this repo and run in its folder:
   ```bash
   node server.js
   ```
3. Everyone on the same Wi-Fi opens the address it prints (for example `http://192.168.1.5:2929`) on a phone or computer.
4. One player clicks **Host game** and the others click **Join game**. The host picks seats and starts the game.

If a player disconnects, the AI takes over their seat until they reconnect.

## Run locally

- **Single player:** just open `index.html` in any browser.
- **Multiplayer:** run `node server.js` (no `npm install` needed).

## Files

| File | Purpose |
|------|---------|
| `index.html` | The whole game: rules, AI, graphics and sound |
| `server.js` | Small Node.js server for Wi-Fi multiplayer (no dependencies) |

## Author

**Haris Chandra Roy**, [@sharisroy](https://github.com/sharisroy)
