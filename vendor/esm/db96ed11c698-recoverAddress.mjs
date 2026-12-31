/* esm.sh - viem@2.58.18/_esm/utils/signature/recoverAddress */
import{publicKeyToAddress as o}from"./8f037ff02dc0-publicKeyToAddress.mjs";import{recoverPublicKey as c}from"./173ba4350040-recoverPublicKey.mjs";async function s({hash:r,signature:e}){return o(await c({hash:r,signature:e}))}export{s as recoverAddress};
//# sourceMappingURL=recoverAddress.mjs.map