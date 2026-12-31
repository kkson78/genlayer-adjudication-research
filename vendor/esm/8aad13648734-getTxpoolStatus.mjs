/* esm.sh - viem@2.58.18/_esm/actions/test/getTxpoolStatus */
import{hexToNumber as e}from"./c4c366cb0da1-fromHex.mjs";async function r(t){let{pending:o,queued:u}=await t.request({method:"txpool_status"});return{pending:e(o),queued:e(u)}}export{r as getTxpoolStatus};
//# sourceMappingURL=getTxpoolStatus.mjs.map