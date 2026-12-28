# ENS avatar reproduction

Run these commands from the repository root with Node.js 18 or later and npm.

```sh
npm install --package-lock=false --no-save viem@2.12.0
npm start
```

The checked-in lockfile refers to a local pnpm layout. The install command
uses the recorded viem version without relying on those links.

`npm start` runs `node .`, which loads [repo.js](./repo.js). Viem looks up
`vitalik.eth` on Ethereum mainnet using its default HTTP transport. The lookup
needs network access and uses no wallet. It prints the avatar URL or `null`
if no avatar resolves. A rejected lookup prints a short error to stderr and
exits with status 1.

Run `npm test` for the offline checks. They use a simulated client.
