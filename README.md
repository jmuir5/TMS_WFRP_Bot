# WOM Discord Bot

A Discord bot that integrates with the [Wise Old Man](https://wiseoldman.net) API for Old School RuneScape, built with [discord.js](https://discord.js.org) and [@wise-old-man/utils](https://www.npmjs.com/package/@wise-old-man/utils).

## Commands

| Command | Description |
| --- | --- |
| `/stats <username>` | Show a player's total level |
| `/setgroup <group_id> <verification_code>` | Link a WOM group to this server (requires Manage Server) |
| `/createcompetition <title> <skill> <start in hours> <duration in days>` | Create an event |

(Update this table as you add commands.)

## Setup

Requires Node.js 20.6 or newer.

1. Clone the repo and install dependencies:
   ```bash
   git clone https://github.com/<your-username>/<repo-name>.git
   cd <repo-name>
   npm install
   ```
2. Create an application and bot at the [Discord Developer Portal](https://discord.com/developers/applications), copy the bot token and Application ID, and invite the bot with the `bot` and `applications.commands` scopes.
3. Copy `.env.example` to `.env` and fill in the values:
   ```
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_application_id
   GUILD_ID=your_test_server_id
   ```
4. Start the bot:
   ```bash
   node --env-file=.env index.js
   ```

## Notes

- Group verification codes are stored in plaintext in `groups.json`, which is gitignored. Never commit it.
- Never commit your `.env` or share your bot token. If it leaks, reset it in the Developer Portal.
- The bot only makes outbound connections, so no port forwarding is needed, but it is only online while the process is running.