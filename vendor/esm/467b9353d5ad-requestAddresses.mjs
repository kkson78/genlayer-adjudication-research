/* esm.sh - viem@2.58.18/_esm/actions/wallet/requestAddresses */
import{getAddress as t}from"./6962e895962d-getAddress.mjs";async function u(e){return(await e.request({method:"eth_requestAccounts"},{dedupe:!0,retryCount:0})).map(s=>t(s))}export{u as requestAddresses};
//# sourceMappingURL=requestAddresses.mjs.map