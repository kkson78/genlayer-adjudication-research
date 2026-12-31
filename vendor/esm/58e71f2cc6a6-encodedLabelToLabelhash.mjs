/* esm.sh - viem@2.58.18/_esm/utils/ens/encodedLabelToLabelhash */
import{isHex as e}from"./6dd40459467c-isHex.mjs";function t(n){if(n.length!==66||n.indexOf("[")!==0||n.indexOf("]")!==65)return null;let r=`0x${n.slice(1,65)}`;return e(r)?r:null}export{t as encodedLabelToLabelhash};
//# sourceMappingURL=encodedLabelToLabelhash.mjs.map