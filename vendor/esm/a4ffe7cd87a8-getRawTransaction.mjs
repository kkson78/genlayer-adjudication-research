/* esm.sh - viem@2.58.18/_esm/actions/public/getRawTransaction */
import{TransactionNotFoundError as n}from"./84ed9241d9f3-transaction.mjs";async function e(a,{hash:t}){let r=await a.request({method:"eth_getRawTransactionByHash",params:[t]},{dedupe:!0});if(!r)throw new n({hash:t});return r}export{e as getRawTransaction};
//# sourceMappingURL=getRawTransaction.mjs.map