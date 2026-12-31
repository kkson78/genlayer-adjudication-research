/* esm.sh - viem@2.58.18/_esm/actions/public/createBlockFilter */
import{createFilterRequestScope as r}from"./4cd1a8ae568c-createFilterRequestScope.mjs";async function i(e){let o=r(e,{method:"eth_newBlockFilter"}),t=await e.request({method:"eth_newBlockFilter"});return{id:t,request:o(t),type:"block"}}export{i as createBlockFilter};
//# sourceMappingURL=createBlockFilter.mjs.map