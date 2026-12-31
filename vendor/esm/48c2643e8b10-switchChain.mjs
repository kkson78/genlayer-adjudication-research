/* esm.sh - viem@2.58.18/_esm/actions/wallet/switchChain */
import{numberToHex as a}from"./0824605dcd18-toHex.mjs";async function i(t,{id:e}){await t.request({method:"wallet_switchEthereumChain",params:[{chainId:a(e)}]},{retryCount:0})}export{i as switchChain};
//# sourceMappingURL=switchChain.mjs.map