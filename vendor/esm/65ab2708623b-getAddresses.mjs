/* esm.sh - viem@2.58.18/_esm/actions/wallet/getAddresses */
import{checksumAddress as r}from"./6962e895962d-getAddress.mjs";async function a(e){return e.account?.type==="local"?[e.account.address]:(await e.request({method:"eth_accounts"},{dedupe:!0})).map(s=>r(s))}export{a as getAddresses};
//# sourceMappingURL=getAddresses.mjs.map