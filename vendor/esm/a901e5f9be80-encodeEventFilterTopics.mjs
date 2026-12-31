/* esm.sh - viem@2.58.18/_esm/actions/public/internal/encodeEventFilterTopics */
import{encodeEventTopics as r}from"./5e92b395a146-encodeEventTopics.mjs";function d(n){let{args:i,event:e}=n,t=n.events??(e?[e]:void 0);if(!t)return[];let o=t.flatMap(c=>r({abi:[c],eventName:c.name,args:i}));return e?o:[o]}export{d as encodeEventFilterTopics};
//# sourceMappingURL=encodeEventFilterTopics.mjs.map