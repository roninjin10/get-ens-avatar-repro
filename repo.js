import { createPublicClient, http } from "viem";
import { mainnet } from "viem/chains";

const client = createPublicClient({ chain: mainnet, transport: http() });
const name = "vitalik.eth";

try {
  console.log(await client.getEnsAvatar({ name }));
} catch (error) {
  const reason = error?.shortMessage || error?.message || String(error);
  console.error(`ENS avatar lookup for ${name} failed. ${reason.split("\n")[0]}`);
  process.exitCode = 1;
}
