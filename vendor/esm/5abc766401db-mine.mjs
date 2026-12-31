/* esm.sh - viem@2.58.18/_esm/actions/test/mine */
import{numberToHex as m}from"./0824605dcd18-toHex.mjs";async function s(e,{blocks:a,interval:o}){e.mode==="ganache"?await e.request({method:"evm_mine",params:[{blocks:m(a)}]}):await e.request({method:`${e.mode}_mine`,params:[m(a),m(o||0)]})}export{s as mine};
//# sourceMappingURL=mine.mjs.map