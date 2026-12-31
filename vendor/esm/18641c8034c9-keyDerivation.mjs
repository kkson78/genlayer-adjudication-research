/* esm.sh - ox@0.16.9/_esm/core/internal/keyDerivation */
import*as t from"./776d0a7741e7-Bytes.mjs";import*as s from"./a1e3f751e092-Hash.mjs";function f(a,i,c={}){let{validate:o}=c;for(let r=0;;r++){let e=s.hmac256(a,t.concat(i,t.fromNumber(r,{size:4})),{as:"Bytes"});if(!o||o(e))return e;e.fill(0)}}export{f as derive};
//# sourceMappingURL=keyDerivation.mjs.map