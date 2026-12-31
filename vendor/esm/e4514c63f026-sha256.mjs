/* esm.sh - viem@2.58.18/_esm/utils/hash/sha256 */
import{sha256 as e}from"./60d6b0d7b48a-sha256.mjs";import{isHex as i}from"./6dd40459467c-isHex.mjs";import{toBytes as m}from"./fc2eabc8f205-toBytes.mjs";import{toHex as f}from"./0824605dcd18-toHex.mjs";function x(t,r){let s=r||"hex",o=e(i(t,{strict:!1})?m(t):t);return s==="bytes"?o:f(o)}export{x as sha256};
//# sourceMappingURL=sha256.mjs.map