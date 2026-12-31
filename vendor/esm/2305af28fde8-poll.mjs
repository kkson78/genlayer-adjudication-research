/* esm.sh - viem@2.58.18/_esm/utils/poll */
import{wait as l}from"./97e54dc7cc3b-wait.mjs";function p(a,{emitOnBegin:w,initialWaitTime:e,interval:i}){let n=!0,t=()=>n=!1;return(async()=>{let o;w&&(o=await a({unpoll:t}));let r=await e?.(o)??i;await l(r);let c=async()=>{n&&(await a({unpoll:t}),await l(i),c())};c()})(),t}export{p as poll};
//# sourceMappingURL=poll.mjs.map