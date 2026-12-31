/* esm.sh - viem@2.58.18/_esm/errors/block */
import{BaseError as n}from"./67ffdb6fc7f3-base.mjs";var t=class extends n{constructor({blockHash:o,blockNumber:r}){let e="Block";o&&(e=`Block at hash "${o}"`),r&&(e=`Block at number "${r}"`),super(`${e} could not be found.`,{name:"BlockNotFoundError"})}};export{t as BlockNotFoundError};
//# sourceMappingURL=block.mjs.map