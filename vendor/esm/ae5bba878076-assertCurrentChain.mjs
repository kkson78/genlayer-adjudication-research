/* esm.sh - viem@2.58.18/_esm/utils/chain/assertCurrentChain */
import{ChainMismatchError as t,ChainNotFoundError as i}from"./34c7c39671e3-chain.mjs";function e({chain:r,currentChainId:o}){if(!r)throw new i;if(o!==r.id)throw new t({chain:r,currentChainId:o})}export{e as assertCurrentChain};
//# sourceMappingURL=assertCurrentChain.mjs.map