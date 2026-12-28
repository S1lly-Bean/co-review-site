// Round to nearest, breaking ties toward the even significand.
function even(x){
 const i=Math.floor(x)
 return x-i===0.5?i+(i%2):Math.round(x)
}
export function encode(x,e,m){
 const max=2**e-1,bias=(max-1)/2,a=Math.abs(x),sign=+(x<0||Object.is(x,-0))
 let E=0,F=0
 if(!Number.isFinite(a)){E=max;F=Number.isNaN(x)?1:0}
 else if(a){
  let p=Math.floor(Math.log2(a))
  if(a<2**p)p--
  E=Math.max(0,p+bias)
  if(E>=max)E=max
  else{
   F=even((a/2**((E||1)-bias)-(E?1:0))*2**m)
   if(F===2**m){E++;F=0}
  }
 }
 return sign+E.toString(2).padStart(e,'0')+F.toString(2).padStart(m,'0')
}
export function decode(bits,e,m){
 const E=parseInt(bits.slice(1,1+e),2),F=parseInt(bits.slice(1+e),2),s=bits[0]==='1'?-1:1,bias=2**(e-1)-1
 if(E===2**e-1)return F?'NaN':s<0?'−∞':'+∞'
 if(!E&&!F)return s<0?'−0':'+0'
 const p=(E||1)-bias,lead=E?1:0
 return (E?'规格化':'非规格化')+'，实际指数 = '+(E||1)+' − '+bias+' = '+p+'。真值 = '+s+' × ('+lead+' + '+F+'/'+2**m+') × 2^('+p+') = '+s*(lead+F/2**m)*2**p
}
