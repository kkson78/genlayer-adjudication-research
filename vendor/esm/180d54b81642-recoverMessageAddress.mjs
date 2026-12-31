/* esm.sh - viem@2.58.18/_esm/utils/signature/recoverMessageAddress */
import{hashMessage as s}from"./5aa393e551fc-hashMessage.mjs";import{recoverAddress as o}from"./db96ed11c698-recoverAddress.mjs";async function c({message:r,signature:e}){return o({hash:s(r),signature:e})}export{c as recoverMessageAddress};
//# sourceMappingURL=recoverMessageAddress.mjs.map