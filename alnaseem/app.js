'use strict';
(()=>{
/*!
Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2015-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2010-2026 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

Copyright 2021 Mike Bostock

Permission to use, copy, modify, and/or distribute this software for any purpose
with or without fee is hereby granted, provided that the above copyright notice
and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY AND
FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM LOSS
OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR OTHER
TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF
THIS SOFTWARE.

ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
var GardenGraphics=(()=>{var ft=Object.defineProperty;var Ia=Object.getOwnPropertyDescriptor;var $a=Object.getOwnPropertyNames;var za=Object.prototype.hasOwnProperty;var Ga=(e,t)=>{for(var r in t)ft(e,r,{get:t[r],enumerable:!0})},Xa=(e,t,r,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of $a(t))!za.call(e,o)&&o!==r&&ft(e,o,{get:()=>t[o],enumerable:!(a=Ia(t,o))||a.enumerable});return e};var Wa=e=>Xa(ft({},"__esModule",{value:!0}),e);var Af={};Ga(Af,{d3:()=>vf,glyph:()=>bf});var he=Math.PI,nt=2*he,j=1e-6,Ka=nt-j;function Mr(e){this._+=e[0];for(let t=1,r=e.length;t<r;++t)this._+=arguments[t]+e[t]}function Za(e){let t=Math.floor(e);if(!(t>=0))throw new Error(`invalid digits: ${e}`);if(t>15)return Mr;let r=10**t;return function(a){this._+=a[0];for(let o=1,f=a.length;o<f;++o)this._+=Math.round(arguments[o]*r)/r+a[o]}}function kr(e,t,r,a){return e===r&&t===a}function Ya(e){let t=Math.floor(e);if(!(t<=15))return kr;let r=10**t,a=function(o){return Math.round(o*r)};return function(o,f,l,n){return a(o)===a(l)&&a(f)===a(n)}}var fe=class{constructor(t){this._x0=this._y0=this._x1=this._y1=null,this._="",this._append=t==null?Mr:Za(t),this._equal=t==null?kr:Ya(t)}moveTo(t,r){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+r}`}closePath(){this._x1!==null&&(this._x1=this._x0,this._y1=this._y0,this._append`Z`)}lineTo(t,r){this._append`L${this._x1=+t},${this._y1=+r}`}quadraticCurveTo(t,r,a,o){this._append`Q${+t},${+r},${this._x1=+a},${this._y1=+o}`}bezierCurveTo(t,r,a,o,f,l){this._append`C${+t},${+r},${+a},${+o},${this._x1=+f},${this._y1=+l}`}arcTo(t,r,a,o,f){if(t=+t,r=+r,a=+a,o=+o,f=+f,f<0)throw new Error(`negative radius: ${f}`);let l=this._x1,n=this._y1,u=a-t,s=o-r,d=l-t,i=n-r,p=d*d+i*i;if(this._x1===null)this._append`M${this._x1=t},${this._y1=r}`;else if(p>j)if(!(Math.abs(i*u-s*d)>j)||!f)this._append`L${this._x1=t},${this._y1=r}`;else{let m=a-l,c=o-n,x=u*u+s*s,w=m*m+c*c,C=Math.sqrt(x),k=Math.sqrt(p),M=f*Math.tan((he-Math.acos((x+p-w)/(2*C*k)))/2),y=M/k,v=M/C;Math.abs(y-1)>j&&this._append`L${t+y*d},${r+y*i}`,this._append`A${f},${f},0,0,${+(i*m>d*c)},${this._x1=t+v*u},${this._y1=r+v*s}`}}arc(t,r,a,o,f,l){if(t=+t,r=+r,a=+a,l=!!l,a<0)throw new Error(`negative radius: ${a}`);let n=a*Math.cos(o),u=a*Math.sin(o),s=t+n,d=r+u,i=1^l,p=l?o-f:f-o;if(this._x1===null?this._append`M${s},${d}`:(Math.abs(this._x1-s)>j||Math.abs(this._y1-d)>j)&&this._append`L${s},${d}`,!!a){if(p<0&&(p=p%nt+nt),p>Ka)this._append`A${a},${a},0,1,${i},${t-n},${r-u}A${a},${a},0,1,${i},${this._x1=s},${this._y1=d}`;else if(p>j){let m=t+a*Math.cos(f),c=r+a*Math.sin(f);if(p>=he&&this._equal(s,d,m,c)){p/=2;let x=o+p;this._append`A${a},${a},0,${+(p>=he)},${i},${t+a*Math.cos(x)},${r+a*Math.sin(x)}`}this._append`A${a},${a},0,${+(p>=he)},${i},${this._x1=m},${this._y1=c}`}}}rect(t,r,a,o){this._append`M${this._x0=this._x1=+t},${this._y0=this._y1=+r}h${a=+a}v${+o}h${-a}Z`}toString(){return this._}};function Qa(){return new fe}Qa.prototype=fe.prototype;function S(e){return function(){return e}}var br=Math.abs,L=Math.atan2,Z=Math.cos,Ja=Math.max,lt=Math.min,O=Math.sin,H=Math.sqrt,T=1e-12,ee=Math.PI,Ae=ee/2,ne=2*ee;function ja(e){return e>1?0:e<-1?ee:Math.acos(e)}function vr(e){return e>=1?Ae:e<=-1?-Ae:Math.asin(e)}function ut(e){let t=3;return e.digits=function(r){if(!arguments.length)return t;if(r==null)t=null;else{let a=Math.floor(r);if(!(a>=0))throw new RangeError(`invalid digits: ${r}`);t=a}return e},()=>new fe(t)}function eo(e){return e.innerRadius}function to(e){return e.outerRadius}function ro(e){return e.startAngle}function ao(e){return e.endAngle}function oo(e){return e&&e.padAngle}function fo(e,t,r,a,o,f,l,n){var u=r-e,s=a-t,d=l-o,i=n-f,p=i*u-d*s;if(!(p*p<T))return p=(d*(t-f)-i*(e-o))/p,[e+p*u,t+p*s]}function ve(e,t,r,a,o,f,l){var n=e-r,u=t-a,s=(l?f:-f)/H(n*n+u*u),d=s*u,i=-s*n,p=e+d,m=t+i,c=r+d,x=a+i,w=(p+c)/2,C=(m+x)/2,k=c-p,M=x-m,y=k*k+M*M,v=o-f,b=p*x-c*m,P=(M<0?-1:1)*H(Ja(0,v*v*y-b*b)),E=(b*M-k*P)/y,B=(-b*k-M*P)/y,R=(b*M+k*P)/y,q=(-b*k+M*P)/y,g=E-w,h=B-C,_=R-w,D=q-C;return g*g+h*h>_*_+D*D&&(E=R,B=q),{cx:E,cy:B,x01:-d,y01:-i,x11:E*(o/v-1),y11:B*(o/v-1)}}function Rr(){var e=eo,t=to,r=S(0),a=null,o=ro,f=ao,l=oo,n=null,u=ut(s);function s(){var d,i,p=+e.apply(this,arguments),m=+t.apply(this,arguments),c=o.apply(this,arguments)-Ae,x=f.apply(this,arguments)-Ae,w=br(x-c),C=x>c;if(n||(n=d=u()),m<p&&(i=m,m=p,p=i),!(m>T))n.moveTo(0,0);else if(w>ne-T)n.moveTo(m*Z(c),m*O(c)),n.arc(0,0,m,c,x,!C),p>T&&(n.moveTo(p*Z(x),p*O(x)),n.arc(0,0,p,x,c,C));else{var k=c,M=x,y=c,v=x,b=w,P=w,E=l.apply(this,arguments)/2,B=E>T&&(a?+a.apply(this,arguments):H(p*p+m*m)),R=lt(br(m-p)/2,+r.apply(this,arguments)),q=R,g=R,h,_;if(B>T){var D=vr(B/p*O(E)),J=vr(B/m*O(E));(b-=D*2)>T?(D*=C?1:-1,y+=D,v-=D):(b=0,y=v=(c+x)/2),(P-=J*2)>T?(J*=C?1:-1,k+=J,M-=J):(P=0,k=M=(c+x)/2)}var U=m*Z(k),V=m*O(k),X=p*Z(v),F=p*O(v);if(R>T){var ke=m*Z(M),be=m*O(M),je=p*Z(y),et=p*O(y),W;if(w<ee)if(W=fo(U,V,je,et,ke,be,X,F)){var tt=U-W[0],rt=V-W[1],at=ke-W[0],ot=be-W[1],wr=1/O(ja((tt*at+rt*ot)/(H(tt*tt+rt*rt)*H(at*at+ot*ot)))/2),Sr=H(W[0]*W[0]+W[1]*W[1]);q=lt(R,(p-Sr)/(wr-1)),g=lt(R,(m-Sr)/(wr+1))}else q=g=0}P>T?g>T?(h=ve(je,et,U,V,m,g,C),_=ve(ke,be,X,F,m,g,C),n.moveTo(h.cx+h.x01,h.cy+h.y01),g<R?n.arc(h.cx,h.cy,g,L(h.y01,h.x01),L(_.y01,_.x01),!C):(n.arc(h.cx,h.cy,g,L(h.y01,h.x01),L(h.y11,h.x11),!C),n.arc(0,0,m,L(h.cy+h.y11,h.cx+h.x11),L(_.cy+_.y11,_.cx+_.x11),!C),n.arc(_.cx,_.cy,g,L(_.y11,_.x11),L(_.y01,_.x01),!C))):(n.moveTo(U,V),n.arc(0,0,m,k,M,!C)):n.moveTo(U,V),!(p>T)||!(b>T)?n.lineTo(X,F):q>T?(h=ve(X,F,ke,be,p,-q,C),_=ve(U,V,je,et,p,-q,C),n.lineTo(h.cx+h.x01,h.cy+h.y01),q<R?n.arc(h.cx,h.cy,q,L(h.y01,h.x01),L(_.y01,_.x01),!C):(n.arc(h.cx,h.cy,q,L(h.y01,h.x01),L(h.y11,h.x11),!C),n.arc(0,0,p,L(h.cy+h.y11,h.cx+h.x11),L(_.cy+_.y11,_.cx+_.x11),C),n.arc(_.cx,_.cy,q,L(_.y11,_.x11),L(_.y01,_.x01),!C))):n.arc(0,0,p,v,y,C)}if(n.closePath(),d)return n=null,d+""||null}return s.centroid=function(){var d=(+e.apply(this,arguments)+ +t.apply(this,arguments))/2,i=(+o.apply(this,arguments)+ +f.apply(this,arguments))/2-ee/2;return[Z(i)*d,O(i)*d]},s.innerRadius=function(d){return arguments.length?(e=typeof d=="function"?d:S(+d),s):e},s.outerRadius=function(d){return arguments.length?(t=typeof d=="function"?d:S(+d),s):t},s.cornerRadius=function(d){return arguments.length?(r=typeof d=="function"?d:S(+d),s):r},s.padRadius=function(d){return arguments.length?(a=d==null?null:typeof d=="function"?d:S(+d),s):a},s.startAngle=function(d){return arguments.length?(o=typeof d=="function"?d:S(+d),s):o},s.endAngle=function(d){return arguments.length?(f=typeof d=="function"?d:S(+d),s):f},s.padAngle=function(d){return arguments.length?(l=typeof d=="function"?d:S(+d),s):l},s.context=function(d){return arguments.length?(n=d??null,s):n},s}var Rf=Array.prototype.slice;function it(e){return typeof e=="object"&&"length"in e?e:Array.from(e)}function qr(e){this._context=e}qr.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:this._context.lineTo(e,t);break}}};function dt(e){return new qr(e)}function Br(e){return e[0]}function Dr(e){return e[1]}function pt(e,t){var r=S(!0),a=null,o=dt,f=null,l=ut(n);e=typeof e=="function"?e:e===void 0?Br:S(e),t=typeof t=="function"?t:t===void 0?Dr:S(t);function n(u){var s,d=(u=it(u)).length,i,p=!1,m;for(a==null&&(f=o(m=l())),s=0;s<=d;++s)!(s<d&&r(i=u[s],s,u))===p&&((p=!p)?f.lineStart():f.lineEnd()),p&&f.point(+e(i,s,u),+t(i,s,u));if(m)return f=null,m+""||null}return n.x=function(u){return arguments.length?(e=typeof u=="function"?u:S(+u),n):e},n.y=function(u){return arguments.length?(t=typeof u=="function"?u:S(+u),n):t},n.defined=function(u){return arguments.length?(r=typeof u=="function"?u:S(!!u),n):r},n.curve=function(u){return arguments.length?(o=u,a!=null&&(f=o(a)),n):o},n.context=function(u){return arguments.length?(u==null?a=f=null:f=o(a=u),n):a},n}function Fr(e,t,r){var a=null,o=S(!0),f=null,l=dt,n=null,u=ut(s);e=typeof e=="function"?e:e===void 0?Br:S(+e),t=typeof t=="function"?t:S(t===void 0?0:+t),r=typeof r=="function"?r:r===void 0?Dr:S(+r);function s(i){var p,m,c,x=(i=it(i)).length,w,C=!1,k,M=new Array(x),y=new Array(x);for(f==null&&(n=l(k=u())),p=0;p<=x;++p){if(!(p<x&&o(w=i[p],p,i))===C)if(C=!C)m=p,n.areaStart(),n.lineStart();else{for(n.lineEnd(),n.lineStart(),c=p-1;c>=m;--c)n.point(M[c],y[c]);n.lineEnd(),n.areaEnd()}C&&(M[p]=+e(w,p,i),y[p]=+t(w,p,i),n.point(a?+a(w,p,i):M[p],r?+r(w,p,i):y[p]))}if(k)return n=null,k+""||null}function d(){return pt().defined(o).curve(l).context(f)}return s.x=function(i){return arguments.length?(e=typeof i=="function"?i:S(+i),a=null,s):e},s.x0=function(i){return arguments.length?(e=typeof i=="function"?i:S(+i),s):e},s.x1=function(i){return arguments.length?(a=i==null?null:typeof i=="function"?i:S(+i),s):a},s.y=function(i){return arguments.length?(t=typeof i=="function"?i:S(+i),r=null,s):t},s.y0=function(i){return arguments.length?(t=typeof i=="function"?i:S(+i),s):t},s.y1=function(i){return arguments.length?(r=i==null?null:typeof i=="function"?i:S(+i),s):r},s.lineX0=s.lineY0=function(){return d().x(e).y(t)},s.lineY1=function(){return d().x(e).y(r)},s.lineX1=function(){return d().x(a).y(t)},s.defined=function(i){return arguments.length?(o=typeof i=="function"?i:S(!!i),s):o},s.curve=function(i){return arguments.length?(l=i,f!=null&&(n=l(f)),s):l},s.context=function(i){return arguments.length?(i==null?f=n=null:n=l(f=i),s):f},s}function no(e,t){return t<e?-1:t>e?1:t>=e?0:NaN}function lo(e){return e}function Nr(){var e=lo,t=no,r=null,a=S(0),o=S(ne),f=S(0);function l(n){var u,s=(n=it(n)).length,d,i,p=0,m=new Array(s),c=new Array(s),x=+a.apply(this,arguments),w=Math.min(ne,Math.max(-ne,o.apply(this,arguments)-x)),C,k=Math.min(Math.abs(w)/s,f.apply(this,arguments)),M=k*(w<0?-1:1),y;for(u=0;u<s;++u)(y=c[m[u]=u]=+e(n[u],u,n))>0&&(p+=y);for(t!=null?m.sort(function(v,b){return t(c[v],c[b])}):r!=null&&m.sort(function(v,b){return r(n[v],n[b])}),u=0,i=p?(w-s*M)/p:0;u<s;++u,x=C)d=m[u],y=c[d],C=x+(y>0?y*i:0)+M,c[d]={data:n[d],index:u,value:y,startAngle:x,endAngle:C,padAngle:k};return c}return l.value=function(n){return arguments.length?(e=typeof n=="function"?n:S(+n),l):e},l.sortValues=function(n){return arguments.length?(t=n,r=null,l):t},l.sort=function(n){return arguments.length?(r=n,t=null,l):r},l.startAngle=function(n){return arguments.length?(a=typeof n=="function"?n:S(+n),l):a},l.endAngle=function(n){return arguments.length?(o=typeof n=="function"?n:S(+n),l):o},l.padAngle=function(n){return arguments.length?(f=typeof n=="function"?n:S(+n),l):f},l}var qf=so(dt);function Er(e){this._curve=e}Er.prototype={areaStart:function(){this._curve.areaStart()},areaEnd:function(){this._curve.areaEnd()},lineStart:function(){this._curve.lineStart()},lineEnd:function(){this._curve.lineEnd()},point:function(e,t){this._curve.point(t*Math.sin(e),t*-Math.cos(e))}};function so(e){function t(r){return new Er(e(r))}return t._curve=e,t}var Bf=H(3);var uo=H(1/3),Df=uo*2;var Or=O(ee/10)/O(7*ee/10),Ff=O(ne/10)*Or,Nf=-Z(ne/10)*Or;var Ef=H(3);var Of=H(3);var Hf=H(3)/2,io=1/H(12),Uf=(io/2+1)*3;function Y(){}function Pe(e,t,r){e._context.bezierCurveTo((2*e._x0+e._x1)/3,(2*e._y0+e._y1)/3,(e._x0+2*e._x1)/3,(e._y0+2*e._y1)/3,(e._x0+4*e._x1+t)/6,(e._y0+4*e._y1+r)/6)}function mt(e){this._context=e}mt.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){switch(this._point){case 3:Pe(this,this._x1,this._y1);case 2:this._context.lineTo(this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,this._context.lineTo((5*this._x0+this._x1)/6,(5*this._y0+this._y1)/6);default:Pe(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function po(e){this._context=e}po.prototype={areaStart:Y,areaEnd:Y,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._y0=this._y1=this._y2=this._y3=this._y4=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x2,this._y2),this._context.closePath();break}case 2:{this._context.moveTo((this._x2+2*this._x3)/3,(this._y2+2*this._y3)/3),this._context.lineTo((this._x3+2*this._x2)/3,(this._y3+2*this._y2)/3),this._context.closePath();break}case 3:{this.point(this._x2,this._y2),this.point(this._x3,this._y3),this.point(this._x4,this._y4);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x2=e,this._y2=t;break;case 1:this._point=2,this._x3=e,this._y3=t;break;case 2:this._point=3,this._x4=e,this._y4=t,this._context.moveTo((this._x0+4*this._x1+e)/6,(this._y0+4*this._y1+t)/6);break;default:Pe(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function mo(e){this._context=e}mo.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3;var r=(this._x0+4*this._x1+e)/6,a=(this._y0+4*this._y1+t)/6;this._line?this._context.lineTo(r,a):this._context.moveTo(r,a);break;case 3:this._point=4;default:Pe(this,e,t);break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t}};function Hr(e,t){this._basis=new mt(e),this._beta=t}Hr.prototype={lineStart:function(){this._x=[],this._y=[],this._basis.lineStart()},lineEnd:function(){var e=this._x,t=this._y,r=e.length-1;if(r>0)for(var a=e[0],o=t[0],f=e[r]-a,l=t[r]-o,n=-1,u;++n<=r;)u=n/r,this._basis.point(this._beta*e[n]+(1-this._beta)*(a+u*f),this._beta*t[n]+(1-this._beta)*(o+u*l));this._x=this._y=null,this._basis.lineEnd()},point:function(e,t){this._x.push(+e),this._y.push(+t)}};var Vf=(function e(t){function r(a){return t===1?new mt(a):new Hr(a,t)}return r.beta=function(a){return e(+a)},r})(.85);function Le(e,t,r){e._context.bezierCurveTo(e._x1+e._k*(e._x2-e._x0),e._y1+e._k*(e._y2-e._y0),e._x2+e._k*(e._x1-t),e._y2+e._k*(e._y1-r),e._x2,e._y2)}function xt(e,t){this._context=e,this._k=(1-t)/6}xt.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:Le(this,this._x1,this._y1);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2,this._x1=e,this._y1=t;break;case 2:this._point=3;default:Le(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var If=(function e(t){function r(a){return new xt(a,t)}return r.tension=function(a){return e(+a)},r})(0);function ct(e,t){this._context=e,this._k=(1-t)/6}ct.prototype={areaStart:Y,areaEnd:Y,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:Le(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var $f=(function e(t){function r(a){return new ct(a,t)}return r.tension=function(a){return e(+a)},r})(0);function ht(e,t){this._context=e,this._k=(1-t)/6}ht.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:Le(this,e,t);break}this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var zf=(function e(t){function r(a){return new ht(a,t)}return r.tension=function(a){return e(+a)},r})(0);function gt(e,t,r){var a=e._x1,o=e._y1,f=e._x2,l=e._y2;if(e._l01_a>T){var n=2*e._l01_2a+3*e._l01_a*e._l12_a+e._l12_2a,u=3*e._l01_a*(e._l01_a+e._l12_a);a=(a*n-e._x0*e._l12_2a+e._x2*e._l01_2a)/u,o=(o*n-e._y0*e._l12_2a+e._y2*e._l01_2a)/u}if(e._l23_a>T){var s=2*e._l23_2a+3*e._l23_a*e._l12_a+e._l12_2a,d=3*e._l23_a*(e._l23_a+e._l12_a);f=(f*s+e._x1*e._l23_2a-t*e._l12_2a)/d,l=(l*s+e._y1*e._l23_2a-r*e._l12_2a)/d}e._context.bezierCurveTo(a,o,f,l,e._x2,e._y2)}function Ur(e,t){this._context=e,this._alpha=t}Ur.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x2,this._y2);break;case 3:this.point(this._x2,this._y2);break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var r=this._x2-e,a=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(r*r+a*a,this._alpha))}switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3;default:gt(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Gf=(function e(t){function r(a){return t?new Ur(a,t):new xt(a,0)}return r.alpha=function(a){return e(+a)},r})(.5);function Vr(e,t){this._context=e,this._alpha=t}Vr.prototype={areaStart:Y,areaEnd:Y,lineStart:function(){this._x0=this._x1=this._x2=this._x3=this._x4=this._x5=this._y0=this._y1=this._y2=this._y3=this._y4=this._y5=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){switch(this._point){case 1:{this._context.moveTo(this._x3,this._y3),this._context.closePath();break}case 2:{this._context.lineTo(this._x3,this._y3),this._context.closePath();break}case 3:{this.point(this._x3,this._y3),this.point(this._x4,this._y4),this.point(this._x5,this._y5);break}}},point:function(e,t){if(e=+e,t=+t,this._point){var r=this._x2-e,a=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(r*r+a*a,this._alpha))}switch(this._point){case 0:this._point=1,this._x3=e,this._y3=t;break;case 1:this._point=2,this._context.moveTo(this._x4=e,this._y4=t);break;case 2:this._point=3,this._x5=e,this._y5=t;break;default:gt(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Xf=(function e(t){function r(a){return t?new Vr(a,t):new ct(a,0)}return r.alpha=function(a){return e(+a)},r})(.5);function Ir(e,t){this._context=e,this._alpha=t}Ir.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._x2=this._y0=this._y1=this._y2=NaN,this._l01_a=this._l12_a=this._l23_a=this._l01_2a=this._l12_2a=this._l23_2a=this._point=0},lineEnd:function(){(this._line||this._line!==0&&this._point===3)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){if(e=+e,t=+t,this._point){var r=this._x2-e,a=this._y2-t;this._l23_a=Math.sqrt(this._l23_2a=Math.pow(r*r+a*a,this._alpha))}switch(this._point){case 0:this._point=1;break;case 1:this._point=2;break;case 2:this._point=3,this._line?this._context.lineTo(this._x2,this._y2):this._context.moveTo(this._x2,this._y2);break;case 3:this._point=4;default:gt(this,e,t);break}this._l01_a=this._l12_a,this._l12_a=this._l23_a,this._l01_2a=this._l12_2a,this._l12_2a=this._l23_2a,this._x0=this._x1,this._x1=this._x2,this._x2=e,this._y0=this._y1,this._y1=this._y2,this._y2=t}};var Wf=(function e(t){function r(a){return t?new Ir(a,t):new ht(a,0)}return r.alpha=function(a){return e(+a)},r})(.5);function xo(e){this._context=e}xo.prototype={areaStart:Y,areaEnd:Y,lineStart:function(){this._point=0},lineEnd:function(){this._point&&this._context.closePath()},point:function(e,t){e=+e,t=+t,this._point?this._context.lineTo(e,t):(this._point=1,this._context.moveTo(e,t))}};function Ar(e){return e<0?-1:1}function Pr(e,t,r){var a=e._x1-e._x0,o=t-e._x1,f=(e._y1-e._y0)/(a||o<0&&-0),l=(r-e._y1)/(o||a<0&&-0),n=(f*o+l*a)/(a+o);return(Ar(f)+Ar(l))*Math.min(Math.abs(f),Math.abs(l),.5*Math.abs(n))||0}function Lr(e,t){var r=e._x1-e._x0;return r?(3*(e._y1-e._y0)/r-t)/2:t}function st(e,t,r){var a=e._x0,o=e._y0,f=e._x1,l=e._y1,n=(f-a)/3;e._context.bezierCurveTo(a+n,o+n*t,f-n,l-n*r,f,l)}function Te(e){this._context=e}Te.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x0=this._x1=this._y0=this._y1=this._t0=NaN,this._point=0},lineEnd:function(){switch(this._point){case 2:this._context.lineTo(this._x1,this._y1);break;case 3:st(this,this._t0,Lr(this,this._t0));break}(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line=1-this._line},point:function(e,t){var r=NaN;if(e=+e,t=+t,!(e===this._x1&&t===this._y1)){switch(this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;break;case 2:this._point=3,st(this,Lr(this,r=Pr(this,e,t)),r);break;default:st(this,this._t0,r=Pr(this,e,t));break}this._x0=this._x1,this._x1=e,this._y0=this._y1,this._y1=t,this._t0=r}}};function co(e){this._context=new $r(e)}(co.prototype=Object.create(Te.prototype)).point=function(e,t){Te.prototype.point.call(this,t,e)};function $r(e){this._context=e}$r.prototype={moveTo:function(e,t){this._context.moveTo(t,e)},closePath:function(){this._context.closePath()},lineTo:function(e,t){this._context.lineTo(t,e)},bezierCurveTo:function(e,t,r,a,o,f){this._context.bezierCurveTo(t,e,a,r,f,o)}};function zr(e){return new Te(e)}function ho(e){this._context=e}ho.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=[],this._y=[]},lineEnd:function(){var e=this._x,t=this._y,r=e.length;if(r)if(this._line?this._context.lineTo(e[0],t[0]):this._context.moveTo(e[0],t[0]),r===2)this._context.lineTo(e[1],t[1]);else for(var a=Tr(e),o=Tr(t),f=0,l=1;l<r;++f,++l)this._context.bezierCurveTo(a[0][f],o[0][f],a[1][f],o[1][f],e[l],t[l]);(this._line||this._line!==0&&r===1)&&this._context.closePath(),this._line=1-this._line,this._x=this._y=null},point:function(e,t){this._x.push(+e),this._y.push(+t)}};function Tr(e){var t,r=e.length-1,a,o=new Array(r),f=new Array(r),l=new Array(r);for(o[0]=0,f[0]=2,l[0]=e[0]+2*e[1],t=1;t<r-1;++t)o[t]=1,f[t]=4,l[t]=4*e[t]+2*e[t+1];for(o[r-1]=2,f[r-1]=7,l[r-1]=8*e[r-1]+e[r],t=1;t<r;++t)a=o[t]/f[t-1],f[t]-=a,l[t]-=a*l[t-1];for(o[r-1]=l[r-1]/f[r-1],t=r-2;t>=0;--t)o[t]=(l[t]-o[t+1])/f[t];for(f[r-1]=(e[r]+o[r-1])/2,t=0;t<r-1;++t)f[t]=2*e[t+1]-o[t+1];return[o,f]}function go(e,t){this._context=e,this._t=t}go.prototype={areaStart:function(){this._line=0},areaEnd:function(){this._line=NaN},lineStart:function(){this._x=this._y=NaN,this._point=0},lineEnd:function(){0<this._t&&this._t<1&&this._point===2&&this._context.lineTo(this._x,this._y),(this._line||this._line!==0&&this._point===1)&&this._context.closePath(),this._line>=0&&(this._t=1-this._t,this._line=1-this._line)},point:function(e,t){switch(e=+e,t=+t,this._point){case 0:this._point=1,this._line?this._context.lineTo(e,t):this._context.moveTo(e,t);break;case 1:this._point=2;default:{if(this._t<=0)this._context.lineTo(this._x,t),this._context.lineTo(e,t);else{var r=this._x*(1-this._t)+e*this._t;this._context.lineTo(r,this._y),this._context.lineTo(r,t)}break}}this._x=e,this._y=t}};function ge(e,t){return e==null||t==null?NaN:e<t?-1:e>t?1:e>=t?0:NaN}function Co(e,t){return e==null||t==null?NaN:t<e?-1:t>e?1:t>=e?0:NaN}function Gr(e){let t,r,a;e.length!==2?(t=ge,r=(n,u)=>ge(e(n),u),a=(n,u)=>e(n)-u):(t=e===ge||e===Co?e:_o,r=e,a=e);function o(n,u,s=0,d=n.length){if(s<d){if(t(u,u)!==0)return d;do{let i=s+d>>>1;r(n[i],u)<0?s=i+1:d=i}while(s<d)}return s}function f(n,u,s=0,d=n.length){if(s<d){if(t(u,u)!==0)return d;do{let i=s+d>>>1;r(n[i],u)<=0?s=i+1:d=i}while(s<d)}return s}function l(n,u,s=0,d=n.length){let i=o(n,u,s,d-1);return i>s&&a(n[i-1],u)>-a(n[i],u)?i-1:i}return{left:o,center:l,right:f}}function _o(){return 0}function yo(e){return e===null?NaN:+e}var Xr=Gr(ge),Wr=Xr.right,Zf=Xr.left,Yf=Gr(yo).center;var Qf=Kr(Zr),Jf=Kr(wo);function Kr(e){return function(t,r,a=r){if(!((r=+r)>=0))throw new RangeError("invalid rx");if(!((a=+a)>=0))throw new RangeError("invalid ry");let{data:o,width:f,height:l}=t;if(!((f=Math.floor(f))>=0))throw new RangeError("invalid width");if(!((l=Math.floor(l!==void 0?l:o.length/f))>=0))throw new RangeError("invalid height");if(!f||!l||!r&&!a)return t;let n=r&&e(r),u=a&&e(a),s=o.slice();return n&&u?(le(n,s,o,f,l),le(n,o,s,f,l),le(n,s,o,f,l),se(u,o,s,f,l),se(u,s,o,f,l),se(u,o,s,f,l)):n?(le(n,o,s,f,l),le(n,s,o,f,l),le(n,o,s,f,l)):u&&(se(u,o,s,f,l),se(u,s,o,f,l),se(u,o,s,f,l)),t}}function le(e,t,r,a,o){for(let f=0,l=a*o;f<l;)e(t,r,f,f+=a,1)}function se(e,t,r,a,o){for(let f=0,l=a*o;f<a;++f)e(t,r,f,f+l,a)}function wo(e){let t=Zr(e);return(r,a,o,f,l)=>{o<<=2,f<<=2,l<<=2,t(r,a,o+0,f+0,l),t(r,a,o+1,f+1,l),t(r,a,o+2,f+2,l),t(r,a,o+3,f+3,l)}}function Zr(e){let t=Math.floor(e);if(t===e)return So(e);let r=e-t,a=2*e+1;return(o,f,l,n,u)=>{if(!((n-=u)>=l))return;let s=t*f[l],d=u*t,i=d+u;for(let p=l,m=l+d;p<m;p+=u)s+=f[Math.min(n,p)];for(let p=l,m=n;p<=m;p+=u)s+=f[Math.min(n,p+d)],o[p]=(s+r*(f[Math.max(l,p-i)]+f[Math.min(n,p+i)]))/a,s-=f[Math.max(l,p-d)]}}function So(e){let t=2*e+1;return(r,a,o,f,l)=>{if(!((f-=l)>=o))return;let n=e*a[o],u=l*e;for(let s=o,d=o+u;s<d;s+=l)n+=a[Math.min(f,s)];for(let s=o,d=f;s<=d;s+=l)n+=a[Math.min(f,s+u)],r[s]=n/t,n-=a[Math.max(o,s-u)]}}var Mo=Array.prototype,jf=Mo.slice;var ko=Math.sqrt(50),bo=Math.sqrt(10),vo=Math.sqrt(2);function Re(e,t,r){let a=(t-e)/Math.max(0,r),o=Math.floor(Math.log10(a)),f=a/Math.pow(10,o),l=f>=ko?10:f>=bo?5:f>=vo?2:1,n,u,s;return o<0?(s=Math.pow(10,-o)/l,n=Math.round(e*s),u=Math.round(t*s),n/s<e&&++n,u/s>t&&--u,s=-s):(s=Math.pow(10,o)*l,n=Math.round(e/s),u=Math.round(t/s),n*s<e&&++n,u*s>t&&--u),u<n&&.5<=r&&r<2?Re(e,t,r*2):[n,u,s]}function Yr(e,t,r){if(t=+t,e=+e,r=+r,!(r>0))return[];if(e===t)return[e];let a=t<e,[o,f,l]=a?Re(t,e,r):Re(e,t,r);if(!(f>=o))return[];let n=f-o+1,u=new Array(n);if(a)if(l<0)for(let s=0;s<n;++s)u[s]=(f-s)/-l;else for(let s=0;s<n;++s)u[s]=(f-s)*l;else if(l<0)for(let s=0;s<n;++s)u[s]=(o+s)/-l;else for(let s=0;s<n;++s)u[s]=(o+s)*l;return u}function qe(e,t,r){return t=+t,e=+e,r=+r,Re(e,t,r)[2]}function Qr(e,t,r){t=+t,e=+e,r=+r;let a=t<e,o=a?qe(t,e,r):qe(e,t,r);return(a?-1:1)*(o<0?1/-o:o)}var en=Ao(Math.random);function Ao(e){return function(r,a=0,o=r.length){let f=o-(a=+a);for(;f;){let l=e()*f--|0,n=r[f+a];r[f+a]=r[l+a],r[l+a]=n}return r}}function pe(e,t,r){e.prototype=t.prototype=r,r.constructor=e}function ye(e,t){var r=Object.create(e.prototype);for(var a in t)r[a]=t[a];return r}function Q(){}var oe=.7,de=1/oe,ue="\\s*([+-]?\\d+)\\s*",Ce="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)\\s*",z="\\s*([+-]?(?:\\d*\\.)?\\d+(?:[eE][+-]?\\d+)?)%\\s*",Po=/^#([0-9a-f]{3,8})$/,Lo=new RegExp(`^rgb\\(${ue},${ue},${ue}\\)$`),To=new RegExp(`^rgb\\(${z},${z},${z}\\)$`),Ro=new RegExp(`^rgba\\(${ue},${ue},${ue},${Ce}\\)$`),qo=new RegExp(`^rgba\\(${z},${z},${z},${Ce}\\)$`),Bo=new RegExp(`^hsl\\(${Ce},${z},${z}\\)$`),Do=new RegExp(`^hsla\\(${Ce},${z},${z},${Ce}\\)$`),Jr={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074};pe(Q,me,{copy(e){return Object.assign(new this.constructor,this,e)},displayable(){return this.rgb().displayable()},hex:jr,formatHex:jr,formatHex8:Fo,formatHsl:No,formatRgb:ea,toString:ea});function jr(){return this.rgb().formatHex()}function Fo(){return this.rgb().formatHex8()}function No(){return ua(this).formatHsl()}function ea(){return this.rgb().formatRgb()}function me(e){var t,r;return e=(e+"").trim().toLowerCase(),(t=Po.exec(e))?(r=t[1].length,t=parseInt(t[1],16),r===6?ta(t):r===3?new A(t>>8&15|t>>4&240,t>>4&15|t&240,(t&15)<<4|t&15,1):r===8?Be(t>>24&255,t>>16&255,t>>8&255,(t&255)/255):r===4?Be(t>>12&15|t>>8&240,t>>8&15|t>>4&240,t>>4&15|t&240,((t&15)<<4|t&15)/255):null):(t=Lo.exec(e))?new A(t[1],t[2],t[3],1):(t=To.exec(e))?new A(t[1]*255/100,t[2]*255/100,t[3]*255/100,1):(t=Ro.exec(e))?Be(t[1],t[2],t[3],t[4]):(t=qo.exec(e))?Be(t[1]*255/100,t[2]*255/100,t[3]*255/100,t[4]):(t=Bo.exec(e))?oa(t[1],t[2]/100,t[3]/100,1):(t=Do.exec(e))?oa(t[1],t[2]/100,t[3]/100,t[4]):Jr.hasOwnProperty(e)?ta(Jr[e]):e==="transparent"?new A(NaN,NaN,NaN,0):null}function ta(e){return new A(e>>16&255,e>>8&255,e&255,1)}function Be(e,t,r,a){return a<=0&&(e=t=r=NaN),new A(e,t,r,a)}function Mt(e){return e instanceof Q||(e=me(e)),e?(e=e.rgb(),new A(e.r,e.g,e.b,e.opacity)):new A}function we(e,t,r,a){return arguments.length===1?Mt(e):new A(e,t,r,a??1)}function A(e,t,r,a){this.r=+e,this.g=+t,this.b=+r,this.opacity=+a}pe(A,we,ye(Q,{brighter(e){return e=e==null?de:Math.pow(de,e),new A(this.r*e,this.g*e,this.b*e,this.opacity)},darker(e){return e=e==null?oe:Math.pow(oe,e),new A(this.r*e,this.g*e,this.b*e,this.opacity)},rgb(){return this},clamp(){return new A(re(this.r),re(this.g),re(this.b),Fe(this.opacity))},displayable(){return-.5<=this.r&&this.r<255.5&&-.5<=this.g&&this.g<255.5&&-.5<=this.b&&this.b<255.5&&0<=this.opacity&&this.opacity<=1},hex:ra,formatHex:ra,formatHex8:Eo,formatRgb:aa,toString:aa}));function ra(){return`#${te(this.r)}${te(this.g)}${te(this.b)}`}function Eo(){return`#${te(this.r)}${te(this.g)}${te(this.b)}${te((isNaN(this.opacity)?1:this.opacity)*255)}`}function aa(){let e=Fe(this.opacity);return`${e===1?"rgb(":"rgba("}${re(this.r)}, ${re(this.g)}, ${re(this.b)}${e===1?")":`, ${e})`}`}function Fe(e){return isNaN(e)?1:Math.max(0,Math.min(1,e))}function re(e){return Math.max(0,Math.min(255,Math.round(e)||0))}function te(e){return e=re(e),(e<16?"0":"")+e.toString(16)}function oa(e,t,r,a){return a<=0?e=t=r=NaN:r<=0||r>=1?e=t=NaN:t<=0&&(e=NaN),new I(e,t,r,a)}function ua(e){if(e instanceof I)return new I(e.h,e.s,e.l,e.opacity);if(e instanceof Q||(e=me(e)),!e)return new I;if(e instanceof I)return e;e=e.rgb();var t=e.r/255,r=e.g/255,a=e.b/255,o=Math.min(t,r,a),f=Math.max(t,r,a),l=NaN,n=f-o,u=(f+o)/2;return n?(t===f?l=(r-a)/n+(r<a)*6:r===f?l=(a-t)/n+2:l=(t-r)/n+4,n/=u<.5?f+o:2-f-o,l*=60):n=u>0&&u<1?0:l,new I(l,n,u,e.opacity)}function Ee(e,t,r,a){return arguments.length===1?ua(e):new I(e,t,r,a??1)}function I(e,t,r,a){this.h=+e,this.s=+t,this.l=+r,this.opacity=+a}pe(I,Ee,ye(Q,{brighter(e){return e=e==null?de:Math.pow(de,e),new I(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?oe:Math.pow(oe,e),new I(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=this.h%360+(this.h<0)*360,t=isNaN(e)||isNaN(this.s)?0:this.s,r=this.l,a=r+(r<.5?r:1-r)*t,o=2*r-a;return new A(Ct(e>=240?e-240:e+120,o,a),Ct(e,o,a),Ct(e<120?e+240:e-120,o,a),this.opacity)},clamp(){return new I(fa(this.h),De(this.s),De(this.l),Fe(this.opacity))},displayable(){return(0<=this.s&&this.s<=1||isNaN(this.s))&&0<=this.l&&this.l<=1&&0<=this.opacity&&this.opacity<=1},formatHsl(){let e=Fe(this.opacity);return`${e===1?"hsl(":"hsla("}${fa(this.h)}, ${De(this.s)*100}%, ${De(this.l)*100}%${e===1?")":`, ${e})`}`}}));function fa(e){return e=(e||0)%360,e<0?e+360:e}function De(e){return Math.max(0,Math.min(1,e||0))}function Ct(e,t,r){return(e<60?t+(r-t)*e/60:e<180?r:e<240?t+(r-t)*(240-e)/60:t)*255}var ia=Math.PI/180,da=180/Math.PI,Ne=18,pa=.96422,ma=1,xa=.82521,ca=4/29,ie=6/29,ha=3*ie*ie,Oo=ie*ie*ie;function ga(e){if(e instanceof G)return new G(e.l,e.a,e.b,e.opacity);if(e instanceof K)return _a(e);e instanceof A||(e=Mt(e));var t=St(e.r),r=St(e.g),a=St(e.b),o=_t((.2225045*t+.7168786*r+.0606169*a)/ma),f,l;return t===r&&r===a?f=l=o:(f=_t((.4360747*t+.3850649*r+.1430804*a)/pa),l=_t((.0139322*t+.0971045*r+.7141733*a)/xa)),new G(116*o-16,500*(f-o),200*(o-l),e.opacity)}function Ca(e,t,r,a){return arguments.length===1?ga(e):new G(e,t,r,a??1)}function G(e,t,r,a){this.l=+e,this.a=+t,this.b=+r,this.opacity=+a}pe(G,Ca,ye(Q,{brighter(e){return new G(this.l+Ne*(e??1),this.a,this.b,this.opacity)},darker(e){return new G(this.l-Ne*(e??1),this.a,this.b,this.opacity)},rgb(){var e=(this.l+16)/116,t=isNaN(this.a)?e:e+this.a/500,r=isNaN(this.b)?e:e-this.b/200;return t=pa*yt(t),e=ma*yt(e),r=xa*yt(r),new A(wt(3.1338561*t-1.6168667*e-.4906146*r),wt(-.9787684*t+1.9161415*e+.033454*r),wt(.0719453*t-.2289914*e+1.4052427*r),this.opacity)}}));function _t(e){return e>Oo?Math.pow(e,1/3):e/ha+ca}function yt(e){return e>ie?e*e*e:ha*(e-ca)}function wt(e){return 255*(e<=.0031308?12.92*e:1.055*Math.pow(e,1/2.4)-.055)}function St(e){return(e/=255)<=.04045?e/12.92:Math.pow((e+.055)/1.055,2.4)}function Ho(e){if(e instanceof K)return new K(e.h,e.c,e.l,e.opacity);if(e instanceof G||(e=ga(e)),e.a===0&&e.b===0)return new K(NaN,0<e.l&&e.l<100?0:NaN,e.l,e.opacity);var t=Math.atan2(e.b,e.a)*da;return new K(t<0?t+360:t,Math.sqrt(e.a*e.a+e.b*e.b),e.l,e.opacity)}function Oe(e,t,r,a){return arguments.length===1?Ho(e):new K(e,t,r,a??1)}function K(e,t,r,a){this.h=+e,this.c=+t,this.l=+r,this.opacity=+a}function _a(e){if(isNaN(e.h))return new G(e.l,0,0,e.opacity);var t=e.h*ia;return new G(e.l,Math.cos(t)*e.c,Math.sin(t)*e.c,e.opacity)}pe(K,Oe,ye(Q,{brighter(e){return new K(this.h,this.c,this.l+Ne*(e??1),this.opacity)},darker(e){return new K(this.h,this.c,this.l-Ne*(e??1),this.opacity)},rgb(){return _a(this).rgb()}}));var ya=-.14861,kt=1.78277,bt=-.29227,He=-.90649,_e=1.97294,na=_e*He,la=_e*kt,sa=kt*bt-He*ya;function Uo(e){if(e instanceof ae)return new ae(e.h,e.s,e.l,e.opacity);e instanceof A||(e=Mt(e));var t=e.r/255,r=e.g/255,a=e.b/255,o=(sa*a+na*t-la*r)/(sa+na-la),f=a-o,l=(_e*(r-o)-bt*f)/He,n=Math.sqrt(l*l+f*f)/(_e*o*(1-o)),u=n?Math.atan2(l,f)*da-120:NaN;return new ae(u<0?u+360:u,n,o,e.opacity)}function Ue(e,t,r,a){return arguments.length===1?Uo(e):new ae(e,t,r,a??1)}function ae(e,t,r,a){this.h=+e,this.s=+t,this.l=+r,this.opacity=+a}pe(ae,Ue,ye(Q,{brighter(e){return e=e==null?de:Math.pow(de,e),new ae(this.h,this.s,this.l*e,this.opacity)},darker(e){return e=e==null?oe:Math.pow(oe,e),new ae(this.h,this.s,this.l*e,this.opacity)},rgb(){var e=isNaN(this.h)?0:(this.h+120)*ia,t=+this.l,r=isNaN(this.s)?0:this.s*t*(1-t),a=Math.cos(e),o=Math.sin(e);return new A(255*(t+r*(ya*a+kt*o)),255*(t+r*(bt*a+He*o)),255*(t+r*(_e*a)),this.opacity)}}));function ka(e,t,r,a,o){var f=e*e,l=f*e;return((1-3*e+3*f-l)*t+(4-6*f+3*l)*r+(1+3*e+3*f-3*l)*a+l*o)/6}function Vo(e){var t=e.length-1;return function(r){var a=r<=0?r=0:r>=1?(r=1,t-1):Math.floor(r*t),o=e[a],f=e[a+1],l=a>0?e[a-1]:2*o-f,n=a<t-1?e[a+2]:2*f-o;return ka((r-a/t)*t,l,o,f,n)}}function Io(e){var t=e.length;return function(r){var a=Math.floor(((r%=1)<0?++r:r)*t),o=e[(a+t-1)%t],f=e[a%t],l=e[(a+1)%t],n=e[(a+2)%t];return ka((r-a/t)*t,o,f,l,n)}}var Ie=e=>()=>e;function ba(e,t){return function(r){return e+r*t}}function $o(e,t,r){return e=Math.pow(e,r),t=Math.pow(t,r)-e,r=1/r,function(a){return Math.pow(e+a*t,r)}}function Lt(e,t){var r=t-e;return r?ba(e,r>180||r<-180?r-360*Math.round(r/360):r):Ie(isNaN(e)?t:e)}function zo(e){return(e=+e)==1?N:function(t,r){return r-t?$o(t,r,e):Ie(isNaN(t)?r:t)}}function N(e,t){var r=t-e;return r?ba(e,r):Ie(isNaN(e)?t:e)}var wa=(function e(t){var r=zo(t);function a(o,f){var l=r((o=we(o)).r,(f=we(f)).r),n=r(o.g,f.g),u=r(o.b,f.b),s=N(o.opacity,f.opacity);return function(d){return o.r=l(d),o.g=n(d),o.b=u(d),o.opacity=s(d),o+""}}return a.gamma=e,a})(1);function va(e){return function(t){var r=t.length,a=new Array(r),o=new Array(r),f=new Array(r),l,n;for(l=0;l<r;++l)n=we(t[l]),a[l]=n.r||0,o[l]=n.g||0,f[l]=n.b||0;return a=e(a),o=e(o),f=e(f),n.opacity=1,function(u){return n.r=a(u),n.g=o(u),n.b=f(u),n+""}}}var on=va(Vo),fn=va(Io);function Go(e,t){t||(t=[]);var r=e?Math.min(t.length,e.length):0,a=t.slice(),o;return function(f){for(o=0;o<r;++o)a[o]=e[o]*(1-f)+t[o]*f;return a}}function Xo(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function Wo(e,t){var r=t?t.length:0,a=e?Math.min(r,e.length):0,o=new Array(a),f=new Array(r),l;for(l=0;l<a;++l)o[l]=$e(e[l],t[l]);for(;l<r;++l)f[l]=t[l];return function(n){for(l=0;l<a;++l)f[l]=o[l](n);return f}}function Ko(e,t){var r=new Date;return e=+e,t=+t,function(a){return r.setTime(e*(1-a)+t*a),r}}function $(e,t){return e=+e,t=+t,function(r){return e*(1-r)+t*r}}function Zo(e,t){var r={},a={},o;(e===null||typeof e!="object")&&(e={}),(t===null||typeof t!="object")&&(t={});for(o in t)o in e?r[o]=$e(e[o],t[o]):a[o]=t[o];return function(f){for(o in r)a[o]=r[o](f);return a}}var At=/[-+]?(?:\d+\.?\d*|\.?\d+)(?:[eE][-+]?\d+)?/g,vt=new RegExp(At.source,"g");function Yo(e){return function(){return e}}function Qo(e){return function(t){return e(t)+""}}function Jo(e,t){var r=At.lastIndex=vt.lastIndex=0,a,o,f,l=-1,n=[],u=[];for(e=e+"",t=t+"";(a=At.exec(e))&&(o=vt.exec(t));)(f=o.index)>r&&(f=t.slice(r,f),n[l]?n[l]+=f:n[++l]=f),(a=a[0])===(o=o[0])?n[l]?n[l]+=o:n[++l]=o:(n[++l]=null,u.push({i:l,x:$(a,o)})),r=vt.lastIndex;return r<t.length&&(f=t.slice(r),n[l]?n[l]+=f:n[++l]=f),n.length<2?u[0]?Qo(u[0].x):Yo(t):(t=u.length,function(s){for(var d=0,i;d<t;++d)n[(i=u[d]).i]=i.x(s);return n.join("")})}function $e(e,t){var r=typeof t,a;return t==null||r==="boolean"?Ie(t):(r==="number"?$:r==="string"?(a=me(t))?(t=a,wa):Jo:t instanceof me?wa:t instanceof Date?Ko:Xo(t)?Go:Array.isArray(t)?Wo:typeof t.valueOf!="function"&&typeof t.toString!="function"||isNaN(t)?Zo:$)(e,t)}function Aa(e,t){return e=+e,t=+t,function(r){return Math.round(e*(1-r)+t*r)}}var Sa=180/Math.PI,Pt={translateX:0,translateY:0,rotate:0,skewX:0,scaleX:1,scaleY:1};function Pa(e,t,r,a,o,f){var l,n,u;return(l=Math.sqrt(e*e+t*t))&&(e/=l,t/=l),(u=e*r+t*a)&&(r-=e*u,a-=t*u),(n=Math.sqrt(r*r+a*a))&&(r/=n,a/=n,u/=n),e*a<t*r&&(e=-e,t=-t,u=-u,l=-l),{translateX:o,translateY:f,rotate:Math.atan2(t,e)*Sa,skewX:Math.atan(u)*Sa,scaleX:l,scaleY:n}}var Ve;function jo(e){let t=new(typeof DOMMatrix=="function"?DOMMatrix:WebKitCSSMatrix)(e+"");return t.isIdentity?Pt:Pa(t.a,t.b,t.c,t.d,t.e,t.f)}function ef(e){return e==null||(Ve||(Ve=document.createElementNS("http://www.w3.org/2000/svg","g")),Ve.setAttribute("transform",e),!(e=Ve.transform.baseVal.consolidate()))?Pt:(e=e.matrix,Pa(e.a,e.b,e.c,e.d,e.e,e.f))}function La(e,t,r,a){function o(s){return s.length?s.pop()+" ":""}function f(s,d,i,p,m,c){if(s!==i||d!==p){var x=m.push("translate(",null,t,null,r);c.push({i:x-4,x:$(s,i)},{i:x-2,x:$(d,p)})}else(i||p)&&m.push("translate("+i+t+p+r)}function l(s,d,i,p){s!==d?(s-d>180?d+=360:d-s>180&&(s+=360),p.push({i:i.push(o(i)+"rotate(",null,a)-2,x:$(s,d)})):d&&i.push(o(i)+"rotate("+d+a)}function n(s,d,i,p){s!==d?p.push({i:i.push(o(i)+"skewX(",null,a)-2,x:$(s,d)}):d&&i.push(o(i)+"skewX("+d+a)}function u(s,d,i,p,m,c){if(s!==i||d!==p){var x=m.push(o(m)+"scale(",null,",",null,")");c.push({i:x-4,x:$(s,i)},{i:x-2,x:$(d,p)})}else(i!==1||p!==1)&&m.push(o(m)+"scale("+i+","+p+")")}return function(s,d){var i=[],p=[];return s=e(s),d=e(d),f(s.translateX,s.translateY,d.translateX,d.translateY,i,p),l(s.rotate,d.rotate,i,p),n(s.skewX,d.skewX,i,p),u(s.scaleX,s.scaleY,d.scaleX,d.scaleY,i,p),s=d=null,function(m){for(var c=-1,x=p.length,w;++c<x;)i[(w=p[c]).i]=w.x(m);return i.join("")}}}var nn=La(jo,"px, ","px)","deg)"),ln=La(ef,", ",")",")"),tf=1e-12;function Ma(e){return((e=Math.exp(e))+1/e)/2}function rf(e){return((e=Math.exp(e))-1/e)/2}function af(e){return((e=Math.exp(2*e))-1)/(e+1)}var sn=(function e(t,r,a){function o(f,l){var n=f[0],u=f[1],s=f[2],d=l[0],i=l[1],p=l[2],m=d-n,c=i-u,x=m*m+c*c,w,C;if(x<tf)C=Math.log(p/s)/t,w=function(P){return[n+P*m,u+P*c,s*Math.exp(t*P*C)]};else{var k=Math.sqrt(x),M=(p*p-s*s+a*x)/(2*s*r*k),y=(p*p-s*s-a*x)/(2*p*r*k),v=Math.log(Math.sqrt(M*M+1)-M),b=Math.log(Math.sqrt(y*y+1)-y);C=(b-v)/t,w=function(P){var E=P*C,B=Ma(v),R=s/(r*k)*(B*af(t*E+v)-rf(v));return[n+R*m,u+R*c,s*B/Ma(t*E+v)]}}return w.duration=Math.abs(C)*1e3*t/Math.SQRT2,w}return o.rho=function(f){var l=Math.max(.001,+f),n=l*l,u=n*n;return e(l,n,u)},o})(Math.SQRT2,2,4);function Ta(e){return function(t,r){var a=e((t=Ee(t)).h,(r=Ee(r)).h),o=N(t.s,r.s),f=N(t.l,r.l),l=N(t.opacity,r.opacity);return function(n){return t.h=a(n),t.s=o(n),t.l=f(n),t.opacity=l(n),t+""}}}var un=Ta(Lt),dn=Ta(N);function Ra(e){return function(t,r){var a=e((t=Oe(t)).h,(r=Oe(r)).h),o=N(t.c,r.c),f=N(t.l,r.l),l=N(t.opacity,r.opacity);return function(n){return t.h=a(n),t.c=o(n),t.l=f(n),t.opacity=l(n),t+""}}}var pn=Ra(Lt),mn=Ra(N);function qa(e){return(function t(r){r=+r;function a(o,f){var l=e((o=Ue(o)).h,(f=Ue(f)).h),n=N(o.s,f.s),u=N(o.l,f.l),s=N(o.opacity,f.opacity);return function(d){return o.h=l(d),o.s=n(d),o.l=u(Math.pow(d,r)),o.opacity=s(d),o+""}}return a.gamma=t,a})(1)}var xn=qa(Lt),cn=qa(N);function of(e){return Math.abs(e=Math.round(e))>=1e21?e.toLocaleString("en").replace(/,/g,""):e.toString(10)}function Ge(e,t){if(!isFinite(e)||e===0)return null;var r=(e=t?e.toExponential(t-1):e.toExponential()).indexOf("e"),a=e.slice(0,r);return[a.length>1?a[0]+a.slice(2):a,+e.slice(r+1)]}function xe(e){return e=Ge(Math.abs(e)),e?e[1]:NaN}function ff(e,t){return function(r,a){for(var o=r.length,f=[],l=0,n=e[0],u=0;o>0&&n>0&&(u+n+1>a&&(n=Math.max(1,a-u)),f.push(r.substring(o-=n,o+n)),!((u+=n+1)>a));)n=e[l=(l+1)%e.length];return f.reverse().join(t)}}function nf(e){return function(t){return t.replace(/[0-9]/g,function(r){return e[+r]})}}var lf=/^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;function Se(e){if(!(t=lf.exec(e)))throw new Error("invalid format: "+e);var t;return new Tt({fill:t[1],align:t[2],sign:t[3],symbol:t[4],zero:t[5],width:t[6],comma:t[7],precision:t[8]&&t[8].slice(1),trim:t[9],type:t[10]})}Se.prototype=Tt.prototype;function Tt(e){this.fill=e.fill===void 0?" ":e.fill+"",this.align=e.align===void 0?">":e.align+"",this.sign=e.sign===void 0?"-":e.sign+"",this.symbol=e.symbol===void 0?"":e.symbol+"",this.zero=!!e.zero,this.width=e.width===void 0?void 0:+e.width,this.comma=!!e.comma,this.precision=e.precision===void 0?void 0:+e.precision,this.trim=!!e.trim,this.type=e.type===void 0?"":e.type+""}Tt.prototype.toString=function(){return this.fill+this.align+this.sign+this.symbol+(this.zero?"0":"")+(this.width===void 0?"":Math.max(1,this.width|0))+(this.comma?",":"")+(this.precision===void 0?"":"."+Math.max(0,this.precision|0))+(this.trim?"~":"")+this.type};function sf(e){e:for(var t=e.length,r=1,a=-1,o;r<t;++r)switch(e[r]){case".":a=o=r;break;case"0":a===0&&(a=r),o=r;break;default:if(!+e[r])break e;a>0&&(a=0);break}return a>0?e.slice(0,a)+e.slice(o+1):e}var Xe;function uf(e,t){var r=Ge(e,t);if(!r)return Xe=void 0,e.toPrecision(t);var a=r[0],o=r[1],f=o-(Xe=Math.max(-8,Math.min(8,Math.floor(o/3)))*3)+1,l=a.length;return f===l?a:f>l?a+new Array(f-l+1).join("0"):f>0?a.slice(0,f)+"."+a.slice(f):"0."+new Array(1-f).join("0")+Ge(e,Math.max(0,t+f-1))[0]}function Ba(e,t){var r=Ge(e,t);if(!r)return e+"";var a=r[0],o=r[1];return o<0?"0."+new Array(-o).join("0")+a:a.length>o+1?a.slice(0,o+1)+"."+a.slice(o+1):a+new Array(o-a.length+2).join("0")}var Da={"%":(e,t)=>(e*100).toFixed(t),b:e=>Math.round(e).toString(2),c:e=>e+"",d:of,e:(e,t)=>e.toExponential(t),f:(e,t)=>e.toFixed(t),g:(e,t)=>e.toPrecision(t),o:e=>Math.round(e).toString(8),p:(e,t)=>Ba(e*100,t),r:Ba,s:uf,X:e=>Math.round(e).toString(16).toUpperCase(),x:e=>Math.round(e).toString(16)};function Fa(e){return e}var Na=Array.prototype.map,Ea=["y","z","a","f","p","n","\xB5","m","","k","M","G","T","P","E","Z","Y"];function df(e){var t=e.grouping===void 0||e.thousands===void 0?Fa:ff(Na.call(e.grouping,Number),e.thousands+""),r=e.currency===void 0?"":e.currency[0]+"",a=e.currency===void 0?"":e.currency[1]+"",o=e.decimal===void 0?".":e.decimal+"",f=e.numerals===void 0?Fa:nf(Na.call(e.numerals,String)),l=e.percent===void 0?"%":e.percent+"",n=e.minus===void 0?"\u2212":e.minus+"",u=e.nan===void 0?"NaN":e.nan+"";function s(i,p){i=Se(i);var m=i.fill,c=i.align,x=i.sign,w=i.symbol,C=i.zero,k=i.width,M=i.comma,y=i.precision,v=i.trim,b=i.type;b==="n"?(M=!0,b="g"):Da[b]||(y===void 0&&(y=12),v=!0,b="g"),(C||m==="0"&&c==="=")&&(C=!0,m="0",c="=");var P=(p&&p.prefix!==void 0?p.prefix:"")+(w==="$"?r:w==="#"&&/[boxX]/.test(b)?"0"+b.toLowerCase():""),E=(w==="$"?a:/[%p]/.test(b)?l:"")+(p&&p.suffix!==void 0?p.suffix:""),B=Da[b],R=/[defgprs%]/.test(b);y=y===void 0?6:/[gprs]/.test(b)?Math.max(1,Math.min(21,y)):Math.max(0,Math.min(20,y));function q(g){var h=P,_=E,D,J,U;if(b==="c")_=B(g)+_,g="";else{g=+g;var V=g<0||1/g<0;if(g=isNaN(g)?u:B(Math.abs(g),y),v&&(g=sf(g)),V&&+g==0&&x!=="+"&&(V=!1),h=(V?x==="("?x:n:x==="-"||x==="("?"":x)+h,_=(b==="s"&&!isNaN(g)&&Xe!==void 0?Ea[8+Xe/3]:"")+_+(V&&x==="("?")":""),R){for(D=-1,J=g.length;++D<J;)if(U=g.charCodeAt(D),48>U||U>57){_=(U===46?o+g.slice(D+1):g.slice(D))+_,g=g.slice(0,D);break}}}M&&!C&&(g=t(g,1/0));var X=h.length+g.length+_.length,F=X<k?new Array(k-X+1).join(m):"";switch(M&&C&&(g=t(F+g,F.length?k-_.length:1/0),F=""),c){case"<":g=h+g+_+F;break;case"=":g=h+F+g+_;break;case"^":g=F.slice(0,X=F.length>>1)+h+g+_+F.slice(X);break;default:g=F+h+g+_;break}return f(g)}return q.toString=function(){return i+""},q}function d(i,p){var m=Math.max(-8,Math.min(8,Math.floor(xe(p)/3)))*3,c=Math.pow(10,-m),x=s((i=Se(i),i.type="f",i),{suffix:Ea[8+m/3]});return function(w){return x(c*w)}}return{format:s,formatPrefix:d}}var ze,Rt,qt;pf({thousands:",",grouping:[3],currency:["$",""]});function pf(e){return ze=df(e),Rt=ze.format,qt=ze.formatPrefix,ze}function Oa(e){return Math.max(0,-xe(Math.abs(e)))}function Ha(e,t){return Math.max(0,Math.max(-8,Math.min(8,Math.floor(xe(t)/3)))*3-xe(Math.abs(e)))}function Ua(e,t){return e=Math.abs(e),t=Math.abs(t)-e,Math.max(0,xe(t)-xe(e))+1}function mf(e,t){switch(arguments.length){case 0:break;case 1:this.range(e);break;default:this.range(t).domain(e);break}return this}function xf(e){return function(){return e}}function cf(e){return+e}var Va=[0,1];function ce(e){return e}function Bt(e,t){return(t-=e=+e)?function(r){return(r-e)/t}:xf(isNaN(t)?NaN:.5)}function hf(e,t){var r;return e>t&&(r=e,e=t,t=r),function(a){return Math.max(e,Math.min(t,a))}}function gf(e,t,r){var a=e[0],o=e[1],f=t[0],l=t[1];return o<a?(a=Bt(o,a),f=r(l,f)):(a=Bt(a,o),f=r(f,l)),function(n){return f(a(n))}}function Cf(e,t,r){var a=Math.min(e.length,t.length)-1,o=new Array(a),f=new Array(a),l=-1;for(e[a]<e[0]&&(e=e.slice().reverse(),t=t.slice().reverse());++l<a;)o[l]=Bt(e[l],e[l+1]),f[l]=r(t[l],t[l+1]);return function(n){var u=Wr(e,n,1,a)-1;return f[u](o[u](n))}}function _f(e,t){return t.domain(e.domain()).range(e.range()).interpolate(e.interpolate()).clamp(e.clamp()).unknown(e.unknown())}function yf(){var e=Va,t=Va,r=$e,a,o,f,l=ce,n,u,s;function d(){var p=Math.min(e.length,t.length);return l!==ce&&(l=hf(e[0],e[p-1])),n=p>2?Cf:gf,u=s=null,i}function i(p){return p==null||isNaN(p=+p)?f:(u||(u=n(e.map(a),t,r)))(a(l(p)))}return i.invert=function(p){return l(o((s||(s=n(t,e.map(a),$)))(p)))},i.domain=function(p){return arguments.length?(e=Array.from(p,cf),d()):e.slice()},i.range=function(p){return arguments.length?(t=Array.from(p),d()):t.slice()},i.rangeRound=function(p){return t=Array.from(p),r=Aa,d()},i.clamp=function(p){return arguments.length?(l=p?!0:ce,d()):l!==ce},i.interpolate=function(p){return arguments.length?(r=p,d()):r},i.unknown=function(p){return arguments.length?(f=p,i):f},function(p,m){return a=p,o=m,d()}}function wf(){return yf()(ce,ce)}function Sf(e,t,r,a){var o=Qr(e,t,r),f;switch(a=Se(a??",f"),a.type){case"s":{var l=Math.max(Math.abs(e),Math.abs(t));return a.precision==null&&!isNaN(f=Ha(o,l))&&(a.precision=f),qt(a,l)}case"":case"e":case"g":case"p":case"r":{a.precision==null&&!isNaN(f=Ua(o,Math.max(Math.abs(e),Math.abs(t))))&&(a.precision=f-(a.type==="e"));break}case"f":case"%":{a.precision==null&&!isNaN(f=Oa(o))&&(a.precision=f-(a.type==="%")*2);break}}return Rt(a)}function Mf(e){var t=e.domain;return e.ticks=function(r){var a=t();return Yr(a[0],a[a.length-1],r??10)},e.tickFormat=function(r,a){var o=t();return Sf(o[0],o[o.length-1],r??10,a)},e.nice=function(r){r==null&&(r=10);var a=t(),o=0,f=a.length-1,l=a[o],n=a[f],u,s,d=10;for(n<l&&(s=l,l=n,n=s,s=o,o=f,f=s);d-- >0;){if(s=qe(l,n,r),s===u)return a[o]=l,a[f]=n,t(a);if(s>0)l=Math.floor(l/s)*s,n=Math.ceil(n/s)*s;else if(s<0)l=Math.ceil(l*s)/s,n=Math.floor(n*s)/s;else break;u=s}return e},e}function Dt(){var e=wf();return e.copy=function(){return _f(e,Dt())},mf.apply(e,arguments),Mf(e)}var Ft=[["path",{d:"M12 5v14"}],["path",{d:"m19 12-7 7-7-7"}]];var Nt=[["path",{d:"M7 17V7h10"}],["path",{d:"M17 17 7 7"}]];var Et=[["path",{d:"M12 5v16"}],["path",{d:"m16 12 2 2 4-4"}],["path",{d:"M22 6V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2h4.001A2 2 0 0 0 22 17v-1.344"}]];var Ot=[["path",{d:"M12 5v16"}],["path",{d:"M20.001 19A2 2 0 0 0 22 17V5a2 2 0 0 0-1.999-2L16 3.002A5 5 0 0 0 12 5a5 5 0 0 0-4-2H4a2 2 0 0 0-2 2v12a2 2 0 0 0 1.999 2H8a5 5 0 0 1 4 2 5 5 0 0 1 4-2z"}]];var Ht=[["path",{d:"M12 12h.01"}],["path",{d:"M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"}],["path",{d:"M22 13a18.15 18.15 0 0 1-20 0"}],["rect",{width:"20",height:"14",x:"2",y:"6",rx:"2"}]];var Ut=[["path",{d:"M8 2v3"}],["path",{d:"M16 2v3"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}],["path",{d:"M3 9h18"}],["path",{d:"M8 13h.01"}],["path",{d:"M12 13h.01"}],["path",{d:"M16 13h.01"}],["path",{d:"M8 17h.01"}],["path",{d:"M12 17h.01"}],["path",{d:"M16 17h.01"}]];var We=[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M18 17V9"}],["path",{d:"M13 17V5"}],["path",{d:"M8 17v-3"}]];var Vt=[["path",{d:"M12 16v5"}],["path",{d:"M16 14.639V21"}],["path",{d:"M20 10.656V21"}],["path",{d:"m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15"}],["path",{d:"M4 18.463V21"}],["path",{d:"M8 14.656V21"}]];var Ke=[["path",{d:"M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z"}],["path",{d:"M21.21 15.89A10 10 0 1 1 8 2.83"}]];var Ze=[["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}],["circle",{cx:"18.5",cy:"5.5",r:".5",fill:"currentColor"}],["circle",{cx:"11.5",cy:"11.5",r:".5",fill:"currentColor"}],["circle",{cx:"7.5",cy:"16.5",r:".5",fill:"currentColor"}],["circle",{cx:"17.5",cy:"14.5",r:".5",fill:"currentColor"}],["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}]];var It=[["path",{d:"M3 3v16a2 2 0 0 0 2 2h16"}],["path",{d:"M7 16c.5-2 1.5-7 4-7 2 0 2 3 4 3 2.5 0 4.5-5 5-7"}]];var $t=[["path",{d:"M20 6 9 17l-5-5"}]];var zt=[["path",{d:"m15 18-6-6 6-6"}]];var Gt=[["path",{d:"m9 18 6-6-6-6"}]];var Me=[["circle",{cx:"12",cy:"12",r:"10"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16"}]];var Xt=[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"m9 14 2 2 4-4"}]];var Wt=[["rect",{width:"8",height:"4",x:"8",y:"2",rx:"1",ry:"1"}],["path",{d:"M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"}],["path",{d:"M12 11h4"}],["path",{d:"M12 16h4"}],["path",{d:"M8 11h.01"}],["path",{d:"M8 16h.01"}]];var Kt=[["path",{d:"M13.744 17.736a6 6 0 1 1-7.48-7.48"}],["path",{d:"M15 6h1v4"}],["path",{d:"m6.134 14.768.866-.5 2 3.464"}],["circle",{cx:"16",cy:"8",r:"6"}]];var Ye=[["path",{d:"M16 2v2"}],["path",{d:"M17.915 21a6 6 0 1 0-12 0"}],["path",{d:"M8 2v2"}],["circle",{cx:"12",cy:"11",r:"4"}],["rect",{x:"3",y:"3",width:"18",height:"18",rx:"2"}]];var Qe=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["path",{d:"M8 18v-1"}],["path",{d:"M12 18v-6"}],["path",{d:"M16 18v-3"}]];var Zt=[["path",{d:"M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z"}],["path",{d:"M14 2v5a1 1 0 0 0 1 1h5"}],["circle",{cx:"11.5",cy:"14.5",r:"2.5"}],["path",{d:"M13.3 16.3 15 18"}]];var Yt=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"}],["path",{d:"M2 12h20"}]];var Qt=[["path",{d:"M6 16c5 0 7-8 12-8a4 4 0 0 1 0 8c-5 0-7-8-12-8a4 4 0 1 0 0 8"}]];var Jt=[["circle",{cx:"12",cy:"12",r:"10"}],["path",{d:"M12 16v-4"}],["path",{d:"M12 8h.01"}]];var Je=[["path",{d:"M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"}],["path",{d:"M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"}],["path",{d:"M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"}]];var jt=[["rect",{width:"7",height:"9",x:"3",y:"3",rx:"1"}],["rect",{width:"7",height:"5",x:"14",y:"3",rx:"1"}],["rect",{width:"7",height:"9",x:"14",y:"12",rx:"1"}],["rect",{width:"7",height:"5",x:"3",y:"16",rx:"1"}]];var er=[["path",{d:"M11 20a10 10 0 0 0 10-10 25.9 25.9 0 0 0-1.04-7.281 1 1 0 0 0-1.755-.325C15.833 5.5 13 5.5 9.8 6.1A7 7 0 0 0 11 20"}],["path",{d:"M2 21a5 5 0 0 1 2.911-4.544C7.613 15.212 8.351 15.24 11 13"}]];var tr=[["path",{d:"M2 5h20"}],["path",{d:"M6 12h12"}],["path",{d:"M9 19h6"}]];var rr=[["path",{d:"m16 17 5-5-5-5"}],["path",{d:"M21 12H9"}],["path",{d:"M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"}]];var ar=[["path",{d:"M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"}],["circle",{cx:"12",cy:"10",r:"3"}]];var or=[["path",{d:"M18 8c0 3.613-3.869 7.429-5.393 8.795a1 1 0 0 1-1.214 0C9.87 15.429 6 11.613 6 8a6 6 0 0 1 12 0"}],["path",{d:"M4.474 15h-.197a1 1 0 0 0-.969.753l-1.097 4.35a1.5 1.5 0 0 0 1.444 1.898L20.344 22a1.5 1.5 0 0 0 1.446-1.897l-1.098-4.35a1 1 0 0 0-.969-.753h-.197"}],["circle",{cx:"12",cy:"8",r:"2"}]];var fr=[["rect",{x:"16",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"2",y:"16",width:"6",height:"6",rx:"1"}],["rect",{x:"9",y:"2",width:"6",height:"6",rx:"1"}],["path",{d:"M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"}],["path",{d:"M12 12V8"}]];var nr=[["path",{d:"M12 22v-9"}],["path",{d:"M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.66 1.66 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z"}],["path",{d:"M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13"}],["path",{d:"M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.64 1.64 0 0 0 1.63 0z"}]];var lr=[["line",{x1:"19",x2:"5",y1:"5",y2:"19"}],["circle",{cx:"6.5",cy:"6.5",r:"2.5"}],["circle",{cx:"17.5",cy:"17.5",r:"2.5"}]];var sr=[["path",{d:"M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"}],["path",{d:"M3 3v5h5"}]];var ur=[["path",{d:"M3 7V5a2 2 0 0 1 2-2h2"}],["path",{d:"M17 3h2a2 2 0 0 1 2 2v2"}],["path",{d:"M21 17v2a2 2 0 0 1-2 2h-2"}],["path",{d:"M7 21H5a2 2 0 0 1-2-2v-2"}],["path",{d:"M7 12h10"}]];var ir=[["path",{d:"m8 11 2 2 4-4"}],["circle",{cx:"11",cy:"11",r:"8"}],["path",{d:"m21 21-4.3-4.3"}]];var dr=[["path",{d:"M14 9.536V7a4 4 0 0 1 4-4h1.5a.5.5 0 0 1 .5.5V5a4 4 0 0 1-4 4 4 4 0 0 0-4 4c0 2 1 3 1 5a5 5 0 0 1-1 3"}],["path",{d:"M4 9a5 5 0 0 1 8 4 5 5 0 0 1-8-4"}],["path",{d:"M5 21h14"}]];var pr=[["path",{d:"M4 10c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"}],["path",{d:"M10 16c-1.1 0-2-.9-2-2v-4c0-1.1.9-2 2-2h4c1.1 0 2 .9 2 2"}],["rect",{width:"8",height:"8",x:"14",y:"14",rx:"2"}]];var mr=[["path",{d:"M15 21v-5a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v5"}],["path",{d:"M17.774 10.31a1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.451 0 1.12 1.12 0 0 0-1.548 0 2.5 2.5 0 0 1-3.452 0 1.12 1.12 0 0 0-1.549 0 2.5 2.5 0 0 1-3.77-3.248l2.889-4.184A2 2 0 0 1 7 2h10a2 2 0 0 1 1.653.873l2.895 4.192a2.5 2.5 0 0 1-3.774 3.244"}],["path",{d:"M4 10.95V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8.05"}]];var xr=[["path",{d:"M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"}],["circle",{cx:"7.5",cy:"7.5",r:".5",fill:"currentColor"}]];var cr=[["path",{d:"M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0"}],["path",{d:"M7 16v6"}],["path",{d:"M13 19v3"}],["path",{d:"M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"}]];var hr=[["path",{d:"M16 17h6v-6"}],["path",{d:"m22 17-8.5-8.5-5 5L2 7"}]];var gr=[["path",{d:"M16 7h6v6"}],["path",{d:"m22 7-8.5 8.5-5-5L2 17"}]];var Cr=[["path",{d:"M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"}],["path",{d:"M16 3.128a4 4 0 0 1 0 7.744"}],["path",{d:"M22 21v-2a4 4 0 0 0-3-3.87"}],["circle",{cx:"9",cy:"7",r:"4"}]];var _r=[["path",{d:"M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"}],["path",{d:"M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"}]];var kf={ChartNoAxesCombined:Vt,CalendarDays:Ut,ChevronLeft:zt,ChevronRight:Gt,TrendingUp:gr,TrendingDown:hr,Sprout:dr,Wallet:_r,ContactRound:Ye,RotateCcw:sr,CircleAlert:Me,SearchCheck:ir,Info:Jt,Users:Cr,MapPin:ar,BriefcaseBusiness:Ht,ArrowDown:Ft,Check:$t,Tag:xr,Layers3:Je,ScanLine:ur,Infinity:Qt,PackageOpen:nr,ListFilter:tr,ArrowUpLeft:Nt,Leaf:er,Store:mr,Trees:cr,ChartColumn:We,ChartPie:Ke,ClipboardList:Wt,BookOpenCheck:Et,LayoutDashboard:jt,SquareStack:pr,BookOpen:Ot,MapPinned:or,Globe:Yt,ChartScatter:Ze,Network:fr,ClipboardCheck:Xt,FileSearch:Zt,FileChartColumn:Qe,LogOut:rr,Percent:lr,Coins:Kt,ChartSpline:It},yr={};function bf(e){e=e.replace(/(^|-)([a-z])/g,(r,a,o)=>o.toUpperCase());let t=kf[e];if(!t)throw Error("Unknown pictogram "+e);return yr[e]??(yr[e]='<svg aria-hidden="true" class="i g-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+t.map(([r,a])=>"<"+r+" "+Object.entries(a).filter(([o])=>o!=="key").map(([o,f])=>o+'="'+f+'"').join(" ")+"/>").join("")+"</svg>")}var vf={arc:Rr,pie:Nr,line:pt,area:Fr,curveMonotoneX:zr,scaleLinear:Dt};return Wa(Af);})();


const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const {glyph,d3}=GardenGraphics;
const marks={mapPlan:'Layers3',motion11:'ChartNoAxesCombined',forms9:'ClipboardList',files7:'BookOpen',view:'LayoutDashboard',pin:'MapPinned',bars:'ChartColumn',globe:'Globe',doc:'FileChartColumn',steps:'ClipboardCheck',sprout:'Sprout',team:'Users',audit:'FileSearch',sales:'TrendingUp',cost:'Wallet',gain:'Coins',rate:'Percent',leaf:'Leaf',info:'Info'};
const ic=id=>marks[id]?glyph(marks[id]):`<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
const message=$('#message'), go=$('#go');
const month='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
const tabs=['الأداء المالي','أداء المواقع','أرقام من السوق','تحليل سوات','الملخص التنفيذي','أولويات العمل','جرد النباتات','فريق العمل','ملاحظات المراجعة','المستندات والصور','ملاحظة سابقة','ورقة الجرد','حركة المخزون','اتفاق الإدارة والتطوير','خرائط المزارع','دليل المنتجات الموحد'];
const sectionNames={0:'finance',1:'sites',3:'swot',5:'priorities',6:'inventory',7:'team',8:'notes',9:'documents',11:'forms',12:'movements',13:'agreement',14:'map',15:'products'};
function routeTab(){
 const params=new URLSearchParams(location.search),part=params.get('section');
 if(part==='inventory'&&params.get('view')==='sheet')return 11;
 if(part==='workshop')return 8;
 if(part==='planning')return 3;
 const match=Object.keys(sectionNames).find(i=>sectionNames[i]===part);
 return match==null?4:Number(match);
}
const marketRoute=()=>/\/market\/(index\.html)?$/.test(location.pathname);
const rootURL=new URL('.',document.currentScript.src);
let U;
// Only a route identifier goes in history. Private filters stay in this session's memory.
let workspace=null, visit=0,seq=0;
const visits=new Map();
function rememberView(){
 if(!isOpen)return;
 const tab=Number($('#main').dataset.view);
 const grid=$('#stockGrid');
 const doc=$('#docSearch');
 const snapshot={tab,selectedSite:desk?.selectedSite,inventorySite:desk?.inventorySite,top:scrollY,scope:{...state,tab},focusSheet,sheetQuery,sheetKind,stockSite,stockField,stockFilter,stockMeasure,
  page:Number(grid?.dataset.page)||0,personView,siteIndex,workerQuery,payState,reviewGroup,reviewQuery,lane:$('.av-story')?.dataset.lane,level:$('.av-story')?.dataset.level,
  expanded:all('#main details[open][id]').map(el=>el.id),doc:doc&&{query:doc.value,sort:$('#ndSort')?.value,type:$('#ndType')?.value,archive:$('[data-nd-view="archive"]')?.getAttribute('aria-pressed')==='true',cat:$('#cats7 [aria-pressed="true"]')?.dataset.ndCat}};
 visits.set(visit,snapshot);
 if(visits.size>40)visits.delete(visits.keys().next().value);
}
function restoreView(v){
 if(desk&&v.tab===14)desk.selectedSite=v.selectedSite||'';
 if(desk&&v.tab===6)desk.inventorySite=v.inventorySite||'';
 if(v.tab===6||v.tab<=1)Object.assign(state,v.scope);
 if(v.tab===6)({focusSheet,sheetQuery,sheetKind,stockSite,stockField,stockFilter,stockMeasure}=v);
 if(v.tab===7)({personView,siteIndex,workerQuery,payState}=v);
 if(v.tab===8)({reviewGroup,reviewQuery}=v);
 if(v.tab===9&&desk)desk.documentView=v.doc?{...v.doc,top:v.top}:null;
}
function restorePosition(v){
 if(v.tab===6&&v.page)stockGrid(v.page);
 if(v.tab===8&&$('.av-story')){Object.assign($('.av-story').dataset,{lane:v.lane||'all',level:v.level||'all'});reviewRows()}
 for(const id of v.expanded){const el=document.getElementById(id);if(el?.tagName==='DETAILS'&&$('#main').contains(el))el.open=true}
 const now=visit;
 requestAnimationFrame(()=>{if(isOpen&&now===visit)window.scrollTo({top:v.top,behavior:'instant'})});
}
function switchPage(id,prepare){
 if(!isOpen)return;
 const to=new URL(id===2?'market/':'./',rootURL);
 to.search=location.search;to.searchParams.delete('section');if(id!==9)to.searchParams.delete('library');if(id!==14||prepare)to.searchParams.delete('sample');
 if(to.searchParams.get('view')==='sheet')to.searchParams.delete('view');
 if(id===11){to.searchParams.set('section','inventory');to.searchParams.set('view','sheet')}
 else if(sectionNames[id])to.searchParams.set('section',sectionNames[id]);
 if(id!==state.tab||location.pathname!==to.pathname||prepare){
  rememberView();visit=++seq;
  history.pushState({section:id,visit},'',to);
 }else history.replaceState({section:id,visit},'',to);
 if(id===14&&desk&&!prepare)desk.selectedSite='';
 if(id===6&&desk&&!prepare&&state.tab!==6)desk.inventorySite='';
 prepare?.();
 state.tab=id;render(true);
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',e=>{
 if(isOpen)rememberView();
 const i=e.state?.section;
 visit=e.state?.visit||0;
 state.tab=marketRoute()?2:[0,1,3,4,5,6,7,8,9,11,12,13,14,15].includes(i)?i:routeTab();
 if(!isOpen){agreementGate13();return}
 const v=visits.get(visit),restore=v&&v.tab===state.tab;
 if(restore)restoreView(v);
 render(true);
 if(restore)restorePosition(v);
});
const state={tab:marketRoute()?2:routeTab(),scope:'all',yr:2026,range:'auto',chart:'flow',rank:'s'};
const palette=['#02784b','#cd9d58','#51aa80','#498293','#a2b962','#7d6545','#b4cbbf'];
let data=null,lastAction=Date.now(),isOpen=false;
const raw=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
// Only a short Google Maps share ID can be passed privately to the profile
// editor. It never changes the stored location without explicit confirmation.
let pinSuggestion=routeTab()===14&&/^#pin-[A-Za-z0-9_-]{8,72}$/.test(location.hash)?'https://maps.app.goo.gl/'+location.hash.slice(5):'';
let seedFragment13=routeTab()===13&&/^#proposal-[A-Za-z0-9_-]{43}$/.test(location.hash)?location.hash.slice(10):'';
let oldFragment=/^#[A-Za-z0-9_-]{43}$/.test(location.hash)?location.hash.slice(1):'';
function stripHash(){
 if(location.hash) history.replaceState(history.state,'',location.pathname+location.search);
}
stripHash();
let accountBar=null,authClient=null,epoch=0,currentId='',opening=false,controller=null,checking=false,lastCheck=0;
const originalButton=go.innerHTML;
const activityKey='alnaseem.activity.v1',idleLimit=30*60*1000;
const idleMessage='أغلقت اللوحة بعد 30 دقيقة من عدم النشاط.';
let preparing=false,retired=false,reconnecting=false,persistedAction=0;
// Firebase owns the login. The device preference only affects inactivity
// for the matching account, never membership checks or server permissions.
const device=window.NaseemDevice?.({
 root:rootURL,client:()=>authClient,activity:rememberAction,
 logout:()=>$('#logout').click(),retry:()=>openDashboard(),resync:()=>saveDeviceCopy(desk),
 onLost(){lock('انتهت الجلسة على هذا الجهاز.',false);location.reload()}
});
function rememberAction(){
 lastAction=Date.now();
 if(lastAction-persistedAction<1000)return;
 try{sessionStorage.setItem(activityKey,String(lastAction));persistedAction=lastAction}catch{}
}
function forgetAction(){
 persistedAction=0;
 try{sessionStorage.removeItem(activityKey)}catch{}
}
function readAction(){
 try{return Number(sessionStorage.getItem(activityKey))||0}catch{return 0}
}
function expired(at){
 if(device?.trusted())return false;
 const elapsed=Date.now()-at;
 return !Number.isFinite(at)||at<=0||elapsed<0||elapsed>=idleLimit;
}
function agreementGate13(){
 const old=$('#agreementGate13');
 if(state.tab!==13){
  if(old){old.remove();document.title=marketRoute()?'أرقام من السوق | مشاتل النسيم':'لوحة مشاتل النسيم'}
  return;
 }
 document.title=tabs[13]+' | مشاتل النسيم';
 if(old)return;
 const heading=document.createElement('div');
 heading.id='agreementGate13';
 heading.innerHTML='<h2>اتفاق الإدارة والتطوير</h2><p>سجل الدخول لفتح وثيقة التكليف وبنود الاتفاق.</p>';
 $('#login').prepend(heading);
}
agreementGate13();
const waiting=busy=>{
 device?.busy(busy);
 go.disabled=busy||!authClient;
 go.setAttribute('aria-busy',busy?'true':'false');
 if(busy)go.textContent='جار التحقق من الحساب…';
 else if(reconnecting)go.textContent='إعادة المحاولة';
 else go.innerHTML=originalButton;
};
function lock(reason='',signOut=true){
 document.body.classList.remove('ns-meeting');
 if(signOut){reconnecting=false;forgetAction();device?.forget()}
 else device?.suspend(reconnecting);
 workspace?.close();workspace=null;visits.clear();visit=0;
 accountBar?.close();accountBar=null;
 if(isOpen)pinSuggestion='';
 if(isOpen)seedFragment13='';
 endDesk();
 ++epoch;
 if($('#loadOld').open)$('#loadOld').close('skip');
 controller?.abort();controller=null;
 isOpen=false;opening=false;currentId='';checking=false;data=null;
 clearNotes();resetDetails();
 $('#main').replaceChildren();$('#tabs').replaceChildren();
 $('#app').hidden=true;$('#gate').hidden=false;
 document.title='لوحة مشاتل النسيم';agreementGate13();
 message.textContent=reason;
 window.scrollTo(0,0);
 waiting(false);
 if(signOut)authClient?.logout().catch(()=>{});
 else authClient?.suspend?.();
}
const denied='هذا الحساب غير مصرح له بفتح اللوحة. اختر حسابا آخر.';
const transient='تعذر التحقق من صلاحية الدخول. تحقق من الاتصال وأعد المحاولة.';
function explain(e){
 switch(e?.code){
 case 'auth/popup-blocked':return 'اسمح بالنوافذ المنبثقة لهذا الموقع ثم أعد المحاولة.';
 case 'auth/popup-closed-by-user':case 'auth/cancelled-popup-request':return 'لم يكتمل تسجيل الدخول. حاول مرة أخرى.';
 case 'auth/user-disabled':case 'permission-denied':case 'unauthenticated':return denied;
 default:return transient;
 }
}
$('#logout').onclick=()=>lock('تم تسجيل الخروج.');
window.addEventListener('hashchange',stripHash);
window.addEventListener('pagehide',()=>{
 // Drop the decrypted view, but leave this tab's Firebase session intact on reload.
 retired=true;reconnecting=false;oldFragment='';seedFragment13='';
 if(isOpen)try{sessionStorage.setItem(activityKey,String(lastAction))}catch{}
 lock('',false);
});
function expire(){
 if((isOpen||reconnecting)&&expired(lastAction)){lock(idleMessage);return true}
 return false;
}
async function verify(){
 if(expire()||checking||document.hidden||!navigator.onLine)return;
 if(reconnecting&&device?.trusted()&&!opening){openDashboard();return}
 if(!isOpen||Date.now()-lastCheck<180000)return;
 const current=epoch;
 checking=true;
 try{
  await authClient.check(currentId);
  if(epoch===current){lastCheck=Date.now();accountBar?.connected(true)}
 }catch(error){if(epoch===current){if(retry11(error)||(!navigator.onLine&&!error?.code)){accountBar?.connected(false);if(desk){desk.stock11.netError=true;status11(desk)}}else lock(explain(error))}}
 finally{if(epoch===current)checking=false}
}
// Programmatic scrolling while rendering a restored view is not user activity.
for(const event of ['pointerdown','keydown','wheel','touchstart'])document.addEventListener(event,()=>{
 if(isOpen&&!expire())rememberAction();
},{passive:true,capture:true});
setInterval(verify,15000);
document.addEventListener('visibilitychange',verify);
window.addEventListener('pageshow',event=>{
 // A page recovered from history may belong to a different account now.
 if(event.persisted&&retired){location.reload();return}
 verify();
});
window.addEventListener('online',()=>{
 if(!authClient)prepare();
 else if(reconnecting)openDashboard();
 else verify();
});
$('#login').onsubmit=e=>{e.preventDefault();openDashboard()};
async function openDashboard(){
 if(!authClient||opening||isOpen||retired)return;
 const restoring=authClient.hasSession(),personal=!restoring&&device?.selected();
 if(!navigator.onLine&&!restoring){
  message.textContent='يتطلب تسجيل الدخول لأول مرة اتصالا بالإنترنت.';return;
 }
 if(restoring){
  lastAction=readAction();
  if(expired(lastAction)){lock(idleMessage);return}
 }
 reconnecting=false;
 const current=++epoch,still=()=>current===epoch;
 opening=true;waiting(true);message.textContent='';
 controller=new AbortController();
 try{
  if(restoring&&!navigator.onLine)throw {code:'unavailable'};
  const grant=await (restoring?authClient.resume():authClient.login());
  if(!still())return;
  if(!grant?.uid||!grant.active||!grant.key||!grant.noteSecret)throw {code:'permission-denied'};
  if(!restoring)rememberAction();
  currentId=grant.uid;
  const persisted=await device?.accept(grant,personal);
  if(!still())return;
  const response=await fetch(new URL('vault.json?v=5',rootURL).href,{cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!response.ok)throw Object.assign(Error('fetch'),{code:'unavailable'});
  const v=await response.json();
  if(v.format!==5||!still())throw Error('format');
  const key=await crypto.subtle.importKey('raw',raw(grant.key),'AES-GCM',false,['decrypt']);
  const master=await crypto.subtle.importKey('raw',raw(grant.noteSecret),'PBKDF2',false,['deriveKey']);
  const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(v.iv),additionalData:enc.encode('alnaseem:report:5')},key,raw(v.content));
  const parsed=JSON.parse(new TextDecoder().decode(decoded));
  if(!parsed.workbooks||parsed.version!==4)throw Error('data version');
  const expanded=await new Response(new Blob([raw(parsed.workbooks)]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  delete parsed.workbooks;Object.assign(parsed,expanded);
  if(!still())return;
  U=await import(new URL('count/units.js?v=3.7.0',rootURL).href);
  if(grant.canImport)cycle11=await import(new URL('stock-cycle.js?v=1',rootURL).href);
  if(!still())return;
  await readNotes(master,grant.uid,grant.canImport===true,still);
  if(!still())return;
  if(expired(lastAction)){lock(idleMessage);return}
  oldFragment='';
  data=parsed;for(const s of data.stock.sheets)for(const r of s.rows)r.barcode=String(r.barcode??'');startDesk(grant);
  device?.clearView();
  isOpen=true;opening=false;lastCheck=Date.now();$('#gate').hidden=true;$('#app').hidden=false;
  render(true);
  accountBar=installAccount(grant);
  visit=++seq;history.replaceState({section:state.tab,visit},'',location.href);
  workspace=installWorkspace(grant);
  if(desk)status11(desk);
  else saveDeviceCopy(null);
  if(persisted===false)device?.warn();
 }catch(err){
  if(!still())return;
  if(authClient.hasSession()&&!expired(lastAction)&&(retry11(err)||(!navigator.onLine&&!err?.code))){
   reconnecting=true;
   lock(transient,false);
   const exit=document.createElement('button');
   exit.type='button';exit.textContent='تسجيل الخروج';exit.className='action';exit.onclick=$('#logout').onclick;
   message.append(exit);
   if(device?.trusted())await device.showOffline();
  }else lock(explain(err));
 }finally{if(still()){waiting(false);opening=false}}
}
async function prepare(){
 if(preparing||retired||authClient)return;
 if(!window.crypto?.subtle||!window.DecompressionStream){
  message.textContent='افتح اللوحة في متصفح محدث عبر اتصال آمن.';return;
 }
 preparing=true;
 try{
  const adapter=await import(new URL('access.js?v=20-tasks',rootURL).href);
  authClient=await adapter.ready(uid=>{
   if((currentId&&currentId!==uid)||(device?.owner()&&device.owner()!==uid)){
    lock('انتهت جلسة الدخول.');
   }
  },device?.owner());
  if(retired)return;
  if(authClient.hasSession())await openDashboard();
  else{
   if(device?.owner())device.forget();
   forgetAction();waiting(false);
   if(!navigator.onLine)message.textContent='اتصل بالإنترنت وسجل الدخول لحفظ النسخة على هذا الجهاز.';
  }
 }catch{message.textContent='تعذر تجهيز تسجيل الدخول. تحقق من الاتصال ثم حدث الصفحة.'}
 finally{preparing=false}
}
prepare();
const num=(n,d=0)=>n==null?'—':(n===0?0:n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
const bi=v=>`<bdi dir="ltr">${v}</bdi>`;
const amount=n=>num(n,n==null||Number.isInteger(n)?0:Number.isInteger(n*10)?1:2);
const val=n=>bi(amount(n));
const money=n=>n==null?'—':'<span class="cash4">'+val(n)+' <span class="sar" aria-label="ريال سعودي">⃁</span></span>';
const percent=(n,d=2)=>n==null?'—':bi(num(n,d)+'%');
const diff=(a,b)=>a==null||b==null?null:a-b;
const change=(a,b)=>a==null||b==null||b<=0?null:(a/b-1)*100;
const delta=(n,reverse=false,unit='%',places=2)=>{
 if(n==null)return '<span class="muted">—</span>';
 return `<span class="pill ${n===0?'flat':(reverse?n>0:n<0)?'neg':''}">${bi((n>0?'+':'')+num(n,places)+unit)}</span>`;
};
const list=n=>Array.from({length:n},(_,i)=>i);
const group=s=>s==='all'?list(data.units.length):s==='farm'?list(5):s==='shop'?[5,6]:[+s];
const active=(g,y)=>g.filter(i=>data.units[i].years[y]);
const atlas=window.NurseryAtlas;
const site=i=>i>=5?'فرع '+data.units[i].name:atlas.title(data.units[i].name);
const nice=i=>data.units[i].short;
const place=s=>({all:'جميع المواقع',farm:'المزارع',shop:'الفروع'}[s]||site(+s));
const rangeLabel=(a,b)=>a===b?month[a]:a===0&&b===11?'السنة كاملة':month[a]+' إلى '+month[b];
function ranges(y){
 const hi=y===2026?10:11;
 const items=[['auto',rangeLabel(0,hi),0,hi]];
 if(hi===11)items.push(['nov','يناير إلى نوفمبر',0,10]);
 for(let q=0;q<4;q++)items.push(['q'+q,'الربع '+['الأول','الثاني','الثالث','الرابع'][q]+(q===3&&hi===10?' حتى نوفمبر':''),q*3,Math.min(hi,q*3+2)]);
 return items.concat(list(hi+1).map(i=>['m'+i,month[i],i,i]));
}
function sum(g,y,a,b){
 let s=0,e=0,sn=0,en=0,blank=0;
 const ids=active(g,y);
 ids.forEach(i=>{const v=data.units[i].years[y];for(let m=a;m<=b;m++){
  const [sale,exp]=v[m];if(sale!=null){s+=sale;sn++}else blank++;
  if(exp!=null){e+=exp;en++}
 }});
 const f=sn+en>0?s-e:null;
 return {s:sn?s:null,e:en?e:null,f,r:s>0&&!(blank&&ids.length===1)?f/s*100:null,blank,ids};
}
function view(z=state){
 const y=z.yr,g=group(z.scope);
 const years=[2026,2025,2024,2023,2022,2021].filter(u=>active(g,u).length);
 const opts=ranges(y);
 if(!opts.some(a=>a[0]===z.range))z.range='auto';
 const [,,a,b]=opts.find(t=>t[0]===z.range);
 const c=sum(g,y,a,b),p=sum(g,y-1,a,b),matched=c.ids.filter(i=>p.ids.includes(i));
 const rows=c.ids.map(i=>({i,c:sum([i],y,a,b),p:sum([i],y-1,a,b)}));
 const ms=list(b-a+1).map(j=>({label:month[j+a],c:sum(g,y,j+a,j+a),p:sum(g,y-1,j+a,j+a)}));
 return {g,y,years,opts,a,b,c,p,rows,ms,matched,title:rangeLabel(a,b)+' '+y};
}
function select(k,label,ico,opts){
 return `<label class="ctrl">${ic(ico)}<select aria-label="${label}" data-key="${k}">${opts.map(([v,t])=>`<option value="${v}" ${String(v)===String(state[k])?'selected':''}>${t}</option>`).join('')}</select>${ic('down')}</label>`;
}
function filters(v){
 const opts=[['all','جميع المواقع'],['farm','جميع المزارع'],['shop','الفرعان'],...data.units.map((u,i)=>[i,site(i)])];
 return `<div class="filters">${select('scope','الموقع','pin',opts)}${select('yr','السنة','date',v.years.map(y=>[y,y]))}${select('range','الفترة','bars',v.opts)}</div>`;
}
const note=(msg,css='')=>`<div class="note ${css}">${ic('info')}<div>${msg}</div></div>`;
const segments=(k,opts)=>`<div class="seg">${opts.map(([id,t])=>`<button data-set="${k}" data-v="${id}" aria-pressed="${state[k]===id}" class="${state[k]===id?'active':''}">${t}</button>`).join('')}</div>`;
function stats(v){
 const {c,p,y}=v;
 return '<div class="stats">'+[['s','المبيعات','sales',''],['e','المصروفات','cost','expense'],['f','الفائض المسجل','gain',''],['r','هامش الفائض','rate','ratio']].map(([k,title,ico,style])=>{
 const r=k==='r';const n=r?diff(c.r,p.r):change(c[k],p[k]);const amt=c[k];
 let comparison=n==null?'<span class="sub">لا تتوفر مقارنة</span>':delta(n,k==='e',r?'':'%')+`${r?'<span class="sub">نقطة</span>':''}`;
 if(k==='f'&&p.f!=null&&p.f<=0)comparison=`<span class="sub">${y-1} &nbsp; ${money(p.f)}</span>`;
 if(amt==null) comparison='<span class="sub">'+(r&&c.s===0?'لا يحسب عند مبيعات صفرية':'بيانات غير مكتملة')+'</span>';
 return `<article class="panel stat ${k==='s'?'primary':''}"><div class="row"><h3>${title}</h3><span class="ico ${style}">${ic(ico)}</span></div><div class="value ${amt<0?'bad':''}">${r?percent(amt):money(amt)}</div><div class="cell">${comparison}</div></article>`;
 }).join('')+'</div>';
}

function headline(v){
 const {c,p}=v;
 if(c.s==null)return 'المبيعات غير مسجلة لهذه الفترة.';
 if(c.blank&&c.ids.length===1)return 'مبيعات الفترة غير مكتملة.';
 if(p.f==null||p.s==null)return 'لا تتوفر فترة سابقة للمقارنة.';
 const df=c.f-p.f,de=p.e-c.e,ds=c.s-p.s;
 if(!df)return 'استقر الفائض المسجل مقارنة بالفترة السابقة.';
 if(df>0&&de>0&&ds>=0)return `انخفاض المصروفات يفسر ${percent(de/df*100,1)} من تحسن الفائض.`;
 const driver=Math.abs(ds)>Math.abs(de)?(ds>0?'ارتفاع المبيعات':'انخفاض المبيعات'):(de>0?'انخفاض المصروفات':'ارتفاع المصروفات');
 return `${driver} هو العامل الأكبر في ${df>0?'تحسن':'تراجع'} النتيجة بمقدار ${money(Math.abs(df))}.`;
}
function periodStory(v){
 const active=v.ms.filter(m=>m.c.s>0).sort((l,r)=>r.c.s-l.c.s);
 const top=active[0],best=top&&v.a!==v.b?`<p>أعلى مبيعات في ${top.label} بقيمة ${money(top.c.s)}.</p>`:'';
 return `<section class="insight">${ic('leaf')}<div><h3>${headline(v)}</h3>${best}</div></section>`;
}
function latest(){
 return view({tab:4,scope:'all',yr:2026,range:'auto'});
}
function reading(v){
 const {c,p,rows,ms,y,a,b}=v;
 const same=c.ids.length===p.ids.length;
 const details=[];
 if(v.rows.length>1&&c.s>0){
  const lead=[...rows].sort((x,z)=>(z.c.s||0)-(x.c.s||0))[0];
  const old=lead.p.s!=null&&p.s>0?' مقابل '+percent(100*lead.p.s/p.s,1)+' في '+(v.y-1):'';
  details.push(`بلغت حصة ${site(lead.i)} من المبيعات ${percent(100*lead.c.s/c.s,1)}${old}.`);
  const comparable=rows.filter(t=>t.p.s!=null&&t.c.s!=null);
  const loss=comparable.sort((a,b)=>(a.c.s-a.p.s)-(b.c.s-b.p.s))[0];
  if(loss&&loss.c.s<loss.p.s)details.push(`أكبر تراجع في المبيعات كان في ${site(loss.i)} بمقدار ${money(loss.p.s-loss.c.s)}.`);
  if(!same&&v.matched.length){
   const match=sum(v.matched,y,a,b),base=sum(v.matched,y-1,a,b);
   details.push(`للمواقع المشتركة بين السنتين، بلغت المبيعات ${money(match.s)} ${delta(change(match.s,base.s))} والفائض ${money(match.f)} ${delta(change(match.f,base.f))}.`);
  }
 }
 if(ms.length>1){
  const neg=ms.filter(m=>m.c.f<0);
  if(neg.length)details.push(`بلغ مجموع العجز ${money(-neg.reduce((s,m)=>s+m.c.f,0))} (${neg.map(m=>m.label).join('، ')}).`);
  const highest=[...ms].sort((a,b)=>b.c.f-a.c.f)[0];
  if(highest.c.f>0&&c.f>=highest.c.f&&highest.c.f/c.f>=0.45)details.push(`سجل ${highest.label} فائضا قدره ${money(highest.c.f)} من إجمالي ${money(c.f)} للفترة.`);
 }
 if(c.f!=null&&p.f!=null)details.push(`الفائض في ${v.y-1} للفترة نفسها ${money(p.f)}، وفرق الفائض ${money(c.f-p.f)}.`);
 if(!details.length)return '';
 return `<details class="panel fold"><summary>قراءة النتائج · ${place(state.scope)}</summary><ul>${details.map(t=>`<li>${t}</li>`).join('')}</ul></details>`;
}


const levelNames=['تحديد الأولوية','مرتفعة','متوسطة','منخفضة'];
let noteId='';
const enc=new TextEncoder(),b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const noteParams=(iv,id=noteId)=>({name:'AES-GCM',iv,additionalData:enc.encode(id)});
let noteKey=null,notes=[],levels={},noteStatus='',noteVersion=null,editDraft=null,writing=false;
function clearNotes(){
 noteId='';notes=['','','',''];levels={};noteKey=null;noteVersion=null;editDraft=null;noteStatus='';writing=false;
}
async function deriveNotes(master,salt){
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:950000,salt},master,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function decodeNotes(key,id,record){
 const plain=await crypto.subtle.decrypt(noteParams(raw(record.iv),id),key,raw(record.data));
 const saved=JSON.parse(new TextDecoder().decode(plain));
 const rows=Array.isArray(saved)?saved:saved.notes;
 if(!Array.isArray(rows)||rows.length!==4||!rows.every(t=>typeof t==='string'&&t.length<=1600))throw Error();
 const levels={};
 for(const [name,value] of Object.entries(saved.levels||{})){
  if(/^(1-[0-5]|3-[0-3])$/.test(name)&&[1,2,3].includes(value))levels[name]=value;
 }
 return {notes:rows,levels};
}
async function readNotes(master,uid,canImport,still){
 clearNotes();
 const id='alnaseem.swot.v2.'+uid,oldId='alnaseem.swot.v1';
 try{
  let version=localStorage.getItem(id);
  const record=version?JSON.parse(version):null;
  const salt=record?raw(record.salt):crypto.getRandomValues(new Uint8Array(24));
  const key=await deriveNotes(master,salt);
  if(!still())return;
  let saved=null;
  if(record)saved=await decodeNotes(key,id,record);
  else if(canImport&&localStorage.getItem(oldId)){
   if(!oldFragment){noteStatus='لفتح ملاحظات سوات السابقة، استخدم رابطك الخاص السابق وسجل دخولك بحساب Google.';return}
   const pin=await requestOldCode();
   if(!still())return;
   if(!pin){noteStatus='لم تنقل الملاحظات السابقة. افتح الرابط السابق مجددا لاستيرادها.';return}
   const previous=JSON.parse(localStorage.getItem(oldId));
   const previousMaster=await crypto.subtle.importKey('raw',enc.encode(oldFragment+'.'+pin),'PBKDF2',false,['deriveKey']);
   const oldKey=await deriveNotes(previousMaster,raw(previous.salt));
   saved=await decodeNotes(oldKey,oldId,previous);
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const payload=await crypto.subtle.encrypt(noteParams(iv,id),key,enc.encode(JSON.stringify(saved)));
   if(!still())return;
   if(localStorage.getItem(id)!==null)throw Error();
   version=JSON.stringify({iv:b64(iv),salt:b64(salt),data:b64(payload)});
   localStorage.setItem(id,version);
  }
  if(!still())return;
  noteId=id;noteVersion=version;noteKey={key,salt};
  if(saved){notes=saved.notes;levels=saved.levels}
 }catch{if(still())noteStatus='تعذر فتح الملاحظات المحفوظة على هذا الجهاز. بقيت النسخة السابقة دون تغيير.'}
}

function requestOldCode(){
 return new Promise(resolve=>{
  const dialog=$('#loadOld'),input=$('#oldNotesCode');
  dialog.returnValue='skip';input.value='';
  dialog.onclose=()=>{
   const result=dialog.returnValue==='import'?input.value.trim().replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15)):'';
   input.value='';resolve(result);
  };
  dialog.querySelector('form').onsubmit=e=>{e.preventDefault();dialog.close(e.submitter?.value||'skip')};
  dialog.showModal();input.focus();
 });
}
function safe(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
async function storeSettings(rows,chosen){
 if(!noteKey||!isOpen||writing)return false;
 const ref=noteKey;
 writing=true;
 const ctrls=all('[data-priority],#saveNote');ctrls.forEach(c=>c.disabled=true);
 try{
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const payload=await crypto.subtle.encrypt(noteParams(iv),ref.key,enc.encode(JSON.stringify({notes:rows,levels:chosen})));
  if(ref!==noteKey||!isOpen)return false;
  if(localStorage.getItem(noteId)!==noteVersion){noteStatus='تغيرت البيانات في نافذة أخرى. انسخ ملاحظاتك ثم أعد فتح اللوحة.';return false}
  const value=JSON.stringify({iv:b64(iv),salt:b64(ref.salt),data:b64(payload)});
  localStorage.setItem(noteId,value);noteVersion=value;notes=rows;levels=chosen;noteStatus='';
  return true;
 }catch{noteStatus='تعذر الحفظ في هذا المتصفح.';return false}
 finally{if(ref===noteKey){writing=false;ctrls.forEach(c=>c.disabled=false)}}
}
async function saveNotes(){
 const rows=all('.sw-input').map(t=>t.value.trim());
 if(rows.length!==4)return;
 const before=notes;
 const done=await storeSettings(rows,levels);
 if(done)offerUndo(before,levels);
 if(!isOpen)return;
 if(done){
  if(!editDraft||editDraft.every((value,i)=>value.trim()===rows[i]))editDraft=null;
  all('.sw-extra').forEach((el,i)=>{el.hidden=!notes[i];el.textContent=notes[i]});
 }
 if($('#swStatus'))$('#swStatus').textContent=done?'حفظت على هذا الجهاز.':noteStatus;
}
function offerUndo(previous,priorities){
 const expected=noteVersion;
 workspace?.saved(async()=>{
  if(!isOpen||noteVersion!==expected||writing||editDraft)return false;
  if(!await storeSettings(previous,priorities))return false;
  if(state.tab===3||state.tab===5)render();
  return true;
 });
}
function priorityList(){
 return Object.entries(levels).map(([id,rank])=>{
  const [i,j]=id.split('-').map(Number),g=data.swot.groups[i];
  return {id,rank,name:g.points[j][0],group:g.name};
 }).sort((a,b)=>a.rank-b.rank||a.id.localeCompare(b.id));
}
function swText(){
 return ['مشاتل النسيم | تحليل سوات',...data.swot.groups.map((g,i)=>
  g.name+'\n'+g.points.map(([t],j)=>{
   const n=levels[i+'-'+j];return '• '+t+(n?' (أولوية '+levelNames[n]+')':'');
  }).join('\n')+((editDraft||notes)[i]?'\n'+(editDraft||notes)[i]:'')
 )].join('\n\n');
}
async function copySwot(){
 const value=swText(),status=$('#copyState'),fallback=$('#copyBox');
 try{await navigator.clipboard.writeText(value);status.textContent='نسخت الخلاصة.';fallback.hidden=true}
 catch{status.textContent='حدد النص وانسخه.';fallback.hidden=false;fallback.value=value;fallback.focus();fallback.select()}
}
function prioritySelect(id,name){
 const n=levels[id]||0;
 return `<select data-priority="${id}" aria-label="أولوية ${name}" class="level lv-${n}" ${!noteKey?'disabled':''}>
 ${levelNames.map((t,r)=>`<option value="${r}" ${r===n?'selected':''}>${t}</option>`).join('')}</select>`;
}
function swot(){
 const grid=data.swot.groups.map((g,i)=>`<article class="panel sw-cell sw-${i}">
 <div class="sw-head"><span aria-hidden="true">${'SWOT'[i]}</span><h2>${g.name}</h2><small>${g.points.length} نقاط</small></div>
 ${g.points.map(([name,detail],j)=>`<div class="sw-line"><details class="sw-point"><summary>${name}${ic('down')}</summary><p>${detail}</p></details>${i%2?prioritySelect(i+'-'+j,name):''}</div>`).join('')}
 <div class="sw-extra" ${notes[i]?'':'hidden'}>${safe(notes[i])}</div></article>`).join('');
 return `<section class="swot">
 <div class="row sw-tools"><p role="status" id="levelStatus">${noteStatus||'الحفظ في هذا المتصفح فقط.'}</p><div><button class="sw-btn" id="foldSw">عرض التفاصيل</button><button class="sw-btn" id="editSw">إضافة ملاحظة</button><button class="sw-btn sw-copy" id="copySw">نسخ الخلاصة</button></div></div>
 <div class="sw-response"><p role="status" id="copyState"></p><textarea readonly id="copyBox" aria-label="الخلاصة" hidden></textarea></div>
 ${swChips()}<div class="sw-grid">${grid}</div>
 <details class="panel sw-notes" id="swNotes" ${editDraft?'open':''}><summary>ملاحظات الفريق</summary>
 <div class="sw-grid">${data.swot.groups.map((g,i)=>`<label>${g.name}<textarea class="sw-input" maxlength="1600" rows="3" placeholder="أضف ملاحظتك">${safe((editDraft||notes)[i])}</textarea></label>`).join('')}</div>
 <div class="sw-foot"><button class="sw-btn sw-copy" id="saveNote" ${noteKey?'':'disabled'}>حفظ على جهازي</button><span id="swStatus" role="status">${noteStatus}</span></div>
 </details></section>`;
}
function swEvents(){
 const rows=all('.sw-point');
 const update=()=>{if($('#foldSw'))$('#foldSw').textContent=rows.every(d=>d.open)?'طي التفاصيل':'عرض التفاصيل'};
 rows.forEach(d=>d.ontoggle=update);
 $('#foldSw').onclick=()=>{const want=!rows.every(d=>d.open);rows.forEach(d=>d.open=want);update()};
 $('#copySw').onclick=copySwot;
 $('#editSw').onclick=()=>{const area=$('#swNotes');area.open=true;area.scrollIntoView({block:'start'});$('.sw-input').focus({preventScroll:true})};
 $('#saveNote').onclick=saveNotes;
 all('.sw-input').forEach(field=>field.oninput=()=>{
  editDraft=all('.sw-input').map(f=>f.value);$('#swStatus').textContent=noteKey?'لم تحفظ التغييرات.':noteStatus;
  $('#copyBox').hidden=true;$('#copyState').textContent='';
 });
 all('[data-priority]').forEach(el=>el.onchange=async()=>{
  const id=el.dataset.priority,next={...levels};
  if(+el.value)next[id]=+el.value;else delete next[id];
  const before=levels;
  const ok=await storeSettings(notes,next);
  if(ok)offerUndo(notes,before);
  if(!isOpen)return;
  el.value=String(levels[id]||0);el.className='level lv-'+el.value;
  if($('#levelStatus'))$('#levelStatus').textContent=ok?'حفظت الأولوية في هذا المتصفح.':noteStatus;
  if($('#copyBox')){$('#copyBox').hidden=true;$('#copyState').textContent=''}
 });
}
function workList(){
 const selected=priorityList();
 return `<section class="panel jobs"><h2>إجراءات مقترحة</h2>
 ${data.swot.questions.map(([t,who,action,metric,question],i)=>`<details class="job"><summary><span class="step">${glyph(['PackageOpen','Tag','Wallet','Sprout'][i])}</span><strong>${t}</strong><span class="who">${who}</span>${ic('down')}</summary><div><h3>${question}</h3><p>${action}</p><p><b>المؤشر</b> ${metric}</p><button class="action" data-tab="${[6,1,0,6][i]}">${['الجرد','أداء المواقع','الأداء المالي','الجرد'][i]} ${ic('arr')}</button></div></details>`).join('')}</section>
 <section class="panel jobs"><div class="row"><h2>أولويات الضعف والتهديدات</h2><button class="action" data-tab="3">${selected.length?'تعديل':'تحديد الأولويات في سوات'} ${ic('arr')}</button></div>
 ${selected.length?selected.map(t=>`<div class="job-rank"><span class="level lv-${t.rank}">${levelNames[t.rank]}</span><strong>${t.name}</strong><small>${t.group}</small></div>`).join(''):''}</section>`;
}


function yearChart(v){
 const skipped=[];
 const series=[...v.years].sort((a,b)=>a-b).flatMap(y=>{
  // Compare the same months. A month with recorded costs still counts as reported.
  for(let m=v.a;m<=v.b;m++){
   const d=sum(v.g,y,m,m);
   if(d.s==null&&d.e==null){skipped.push(y);return []}
  }
  return [{y,...sum(v.g,y,v.a,v.b)}];
 });
 const high=Math.max(1,...series.flatMap(d=>[d.s,d.e]));
 const variable=new Set(series.map(d=>d.ids.length)).size>1;
 const bar=(n,k,tag,partial)=>`<div class="f3-pair ${k}"><i aria-hidden="true"><b style="width:${n==null?0:n*100/high}%"></b></i><strong aria-label="${tag} ${n==null?'غير مسجل':amount(n)+' ريال'}">${money(n)}${partial&&n!=null?' *':''}</strong></div>`;
 const rows=series.map(d=>`<button data-s6-year="${d.y}" type="button" class="f3-year ${d.y===v.y?'f3-picked':''}">
 <div>${bi(d.y)}${variable?`<small>${d.ids.length===1?'موقع':d.ids.length===2?'موقعان':d.ids.length+' مواقع'}</small>`:''}</div>
 ${bar(d.s,'f3-sale','المبيعات',d.blank)}${bar(d.e,'f3-cost','المصروفات',false)}
 </button>`).join('');
 const detail=[];
 if(skipped.length)detail.push('تستبعد '+skipped.join(' و')+' لعدم اكتمال الفترة.');
 if(series.some(d=>d.blank))detail.push('* المبيعات المتاحة فقط.');
 return `<section class="panel f3 f3-years"><div class="row chart-head"><div><h2>المبيعات والمصروفات عبر السنوات</h2><p class="sub">${place(state.scope)} · ${rangeLabel(v.a,v.b)} من كل سنة</p></div>
 <div class="f3-key"><span><i></i>المبيعات</span><span><i></i>المصروفات</span></div></div>
 <div class="f3-rows">${rows}</div>${detail.length?`<p class="sub">${detail.join(' ')}</p>`:''}</section>`;
}
function ranking(v){
 if(v.rows.length<2)return '';
 const k=state.rank==='f'?'f':'s',tag=k==='s'?'المبيعات':'الفائض';
 // A building site contributes to reported amounts but has no operating rank.
 const building=v.rows.filter(t=>seasonBuilding(data.units[t.i].name));
 const ordered=v.rows.filter(t=>!building.includes(t)).sort((a,b)=>(b.c[k]??-Infinity)-(a.c[k]??-Infinity));
 const numbers=ordered.map(row=>row.c[k]).filter(n=>n!=null);
 const high=Math.max(0,...numbers),low=Math.min(0,...numbers),span=high-low||1;
 const origin=-100*low/span;
 let rankNo=0;
 const rows=ordered.map(({i,c},j)=>{
  const n=c[k];
  if(n!=null&&(!j||n!==ordered[j-1].c[k]))rankNo=j+1;
  const width=n==null?0:Math.abs(n)*100/span;
  const start=n<0?origin-width:origin;
  return `<button class="f3-rankrow ${n<0?'f3-deficit':''}" data-unit="${i}" aria-label="${site(i)}، ${tag} ${n==null?'غير مسجل':amount(n)+' ريال'}">
  <span class="f3-no">${n==null?'—':rankNo}</span><span class="f3-site">${site(i)}</span>
  <span class="f3-ruler" aria-hidden="true"><i style="left:${Math.max(0,start)}%;width:${width}%"></i></span>
  <strong>${n==null?'غير مسجل':money(n)}${c.blank&&n!=null?' *':''}</strong></button>`;
 }).join('');
 const pending=building.map(({i,c})=>
  `<button type="button" data-unit="${i}" class="ns-building-row"><span>${site(i)}</span><small>تحت الإنشاء</small><strong>${c[k]==null?'غير مسجل':money(c[k])+(c.blank?' *':'')}</strong></button>`
 ).join('');
 const noteMissing=v.rows.some(t=>t.c.blank&&t.c[k]!=null)?'<p class="sub">* '+(k==='s'?'مبيعات غير مكتملة':'يشمل الفائض مصروفات أشهر بلا مبيعات مسجلة')+'</p>':'';
 return `<section class="panel f3 f3-ranking">
 <div class="row chart-head"><div><h2>ترتيب المواقع</h2></div>${segments('rank',[['s','المبيعات'],['f','الفائض']])}</div>
 <div class="f3-rows ${low<0?'f3-mixed':''}" style="--f3-zero:${origin}%">${rows}${pending}</div>${noteMissing}</section>`;
}
// Keep all financial and operational data inside the active account. The table
// reads the same scope as the finance page. Movement data is needed only on demand.
// Al-Haij is still under construction. Keep any booked sales in the ledger.
function seasonBuilding(name){
 const parent=String(name||'').split('/')[0].trim();
 return ['مزرعة الهيج','الهيج','النوارية b','النورية b'].includes(atlas.key(parent).toLowerCase());
}
function seasonSource(v,withStock){
 const d=desk,x=d?.stock11;
 if(!d?.alive||!x)return {notice:'تفاصيل الحركة متاحة للمستخدم المخول بالمخزون.'};
 if(x.failed14||x.netError||x.badLocal)return {notice:'تعذر التحقق من آخر رصيد. أعد مزامنة المخزون.'};
 if(!x.loaded||!x.field14||!flow14)return {notice:'بانتظار مزامنة المخزون وحركات البيع.'};
 const today=today11(),plan=plan11(d);
 const names=v.g.map(i=>atlas.key(data.units[i].name));
 const inView=r=>{
  if(seasonBuilding(r.location)||seasonBuilding(r.site))return false;
  if(state.scope==='all')return true;
  const parts=String(r.site||r.location||'').split(/\s*\/\s*/);
  parts[0]=atlas.key(parts[0]);
  return names.some(name=>flow14.inScope(parts.join(' / '),name,r.plot,plan));
 };
 const moves=actual11(d,'move').filter(m=>m.type==='sale'&&m.item&&m.date<=today&&inView(m)).map(m=>({
  date:m.date,qty:m.qty,type:m.type,item:item11(m.item)
 }));
 const balances=withStock?x.field14.current('',today,false,false).filter(inView):[];
 return {moves,balances,today,key:key11,area:U.area,fmt:U.fmt};
}
// Manager-only planner uses the exact same saved, cycle-aware records as Movements.
// Only the separate public references file is read from the site.
async function bindProduction11(){
 const root=$('#nsProduction'),d=desk,x=d?.stock11;
 if(!root||!x)return;
 const token={alive:true};
 viewHandle=token;
 const active=()=>token.alive&&d.alive&&desk===d&&root.isConnected&&!expire();
 const reload=()=>{if(active()&&navigator.onLine&&!x.reading)return refresh11(d)};
 const snapshot=()=>{
  if(!active())return null;
  const today=today11(),loaded=!!(x.loaded&&x.field14&&flow14);
  const pending=busyStock11(d);
  const error=x.failed14||x.netError||x.badLocal||x.failedLocal||!navigator.onLine;
  const notice=error?'تعذرت مزامنة البيانات. لا تعتمد الكميات حتى تعود المزامنة.':
   !loaded?'بانتظار مزامنة المبيعات والجرد…':pending?'توجد حركات أو أرصدة قيد المزامنة. الحساب من السجل المحفوظ فقط.':'';
  const moves=loaded?actual11(d,'move').filter(m=>
    (m.type==='sale'||m.type==='return')&&m.item?.name&&m.date<=today&&!flow14.isTrial(m.item)
  ).map(m=>({id:m.id,rev:m.rev,type:m.type,internal:m.internal,date:m.date,qty:m.qty,item:item11(m.item),
   pending:m.pending,status:m.status,cancelled:m.cancelled,deleted:m.deleted})):[];
  const balances=loaded?x.field14.current('',today,false,false):[];
  const catalog=loaded?catalogue11().items:[];
  const records=loaded?entries11(d,'productionIntel').filter(r=>r.value).map(r=>
   ({...r.value,id:r.id,rev:r.rev,updated:r.updated})):[];
  return {today,loaded,notice,lastSync:x.lastSync,moves,balances,catalog,records};
 };
 const save=async(value,old)=>{
  if(!active()||!navigator.onLine||!x.loaded||x.netError||!x.field14)throw Error('offline');
  // Stable identifiers reject duplicate order lines and conflicting browser edits.
  const kind=value.kind;
  const spec=value.item?key11(value.item):'';
  const key=kind==='order'?[spec,match11(value.ref)]:kind==='plan'?[spec]:
   kind==='history'?['history']:[uid7()];
  const id=old?.id||prefix11+'b_'+await hashStock11(['productionIntel',d.workspaceId,kind,...key]);
  if(!active())throw Error('closed');
  const previous=x.records.get(id);
  const rev=old?.rev??(previous?.value?.deleted?previous.rev:0);
  if((previous?.rev||0)!==rev||previous&&previous.kind!=='productionIntel')throw Error('conflict');
  try{
   const {id:ignored,rev:version,updated,...clean}=value;
   const result=await write11(d,{kind:'productionIntel',id,value:clean,updated:new Date().toISOString()},rev);
   if(!d.alive||desk!==d)return;
   if((x.records.get(id)?.rev||0)<=result.rev)x.records.set(id,result);
   notify11(d);
  }catch(err){reload();throw err}
 };
 try{
  const {mountProduction}=await import(new URL('market/production.js?v=1',deskRoot).href);
  if(!active())return;
  const ui=mountProduction(root,{snapshot,save,reload,active,key:key11,canonical:item11,area:U.area,
   label:label11,plant:name=>plants7().id(name),fmt:U.fmt});
  d.refresh11=ui.refresh;
  token.cleanup=ui.destroy;
  if(x.loaded)reload();
 }catch(e){
  if(!active())return;
  root.innerHTML='<p role="alert">تعذر تحميل خطة الإنتاج. تحقق من الاتصال.</p><button class="action" type="button">إعادة المحاولة</button>';
  root.querySelector('button').onclick=()=>{if(active())render()};
 }
}
function seasonalFinance(v){
 if(!window.NaseemSeason||!window.NaseemSeasonModel)return morePanel('CalendarDays','موسمية المبيعات',heatMap(v));
 return '<details class="panel fold s6-fold" id="nsSeason"><summary>'+glyph('CalendarDays')+'<span>موسمية المبيعات</span><span class="sn-glance"></span>'+ic('down')+'</summary><div class="sn-body"></div></details>';
}
function bindSeason(v){
 const node=$('#nsSeason');
 if(!node)return bindHeat(v);
 const years=v.years.length?v.years:[v.y];
 const latestYear=Math.max(...years);
 const lastMonth=ranges(latestYear)[0][3]+1;
 const excluded=v.g.filter(i=>seasonBuilding(data.units[i].name));
 const model=window.NaseemSeasonModel.build({excluded,years,year:v.y,units:data.units,ids:v.g,
  through:latestYear+'-'+String(lastMonth).padStart(2,'0')});
 const refresh=window.NaseemSeason.mount(node,{
  model,excluded,buildingOnly:excluded.length===v.g.length,months:month,year:v.y,start:v.a,end:v.b,scope:place(state.scope),hasStock:!!desk,
  num,amount,money,safe,glyph,source:withStock=>seasonSource(v,withStock),
  sites:(y,m,ids)=>ids.map(i=>({name:site(i),sales:data.units[i].years[y]?.[m]?.[0]??null})),
  openMonth:(y,m)=>switchPage(1,()=>{state.yr=y;state.range='m'+m})
 });
 if(desk)desk.refresh11=refresh;
}
function heatMap(v){
 const years=[...v.years].sort((a,b)=>a-b);
 const range=rangeLabel(v.a,v.b);
 const values=years.flatMap((y,r)=>month.map((name,m)=>{
  const t=sum(v.g,y,m,m);
  return {y,m,r,s:t.s,part:t.s!=null&&t.blank>0,inRange:v.y===y&&m>=v.a&&m<=v.b};
 }));
 const peak=Math.max(1,...values.map(d=>d.s));
 const initial=values.filter(d=>d.inRange).sort((a,b)=>(b.s??-1)-(a.s??-1))[0];
 const pos=(x,y)=>`style="--f3-x:${x};--f3-y:${y}"`;
 const months=month.map((t,i)=>`<span ${pos(i+2,1)}>${t}</span>`).join('');
 const labels=years.map((y,i)=>`<span class="f3-yr ${y===v.y?'f3-picked':''}" ${pos(1,i+2)}>${bi(y)}</span>`).join('');
 const cells=values.map(d=>{
  const level=d.s==null?'empty':d.s===0?'zero':Math.ceil(d.s*5/peak);
  const txt=d.s==null?'—':d.s>0&&d.s<1000?'&lt;1':num(d.s/1000);
  const caption=month[d.m]+' '+d.y;
  const result=d.s==null?'غير مسجل':amount(d.s)+' ريال'+(d.part?' حسب المتاح':'');
  return `<button type="button" class="f3-cell f3-tone-${level}${d.inRange?' f3-period':''}" ${pos(d.m+2,d.r+2)}
  data-year="${d.y}" data-month="${d.m}" aria-label="${caption}، ${result}" aria-pressed="${d===initial}" tabindex="${d===initial?0:-1}" title="${caption} · ${result}">${bi(txt)}${d.part?'<sup>*</sup>':''}</button>`;
 }).join('');
 const notes=['لأقرب ألف ريال. الشرطة تعني غياب البيانات.'];
 if(values.some(d=>d.part))notes.push('* مبيعات جزئية.');
 return `<section class="panel f3 f3-heat"><div class="row chart-head"><div><h2>موسمية المبيعات</h2><p class="sub">${place(state.scope)} · الفترة المميزة ${range} ${v.y}</p></div>
 <div class="f3-scale" aria-hidden="true">أقل${[1,2,3,4,5].map(n=>`<i class="f3-tone-${n}"></i>`).join('')}أعلى</div></div>
 <div class="f3-matrix" style="--f3-years:${years.length}">${months+labels+cells}</div>
 <div class="f3-heatfoot"><small>${notes.join(' ')}</small><output aria-live="polite">${heatValue(v,initial.y,initial.m)}</output></div></section>`;
}
function heatValue(v,y,m){
 const point=sum(v.g,y,m,m);
 return `<span>${month[m]} ${y}</span><strong>${point.s==null?'غير مسجل':money(point.s)+(point.blank?' *':'')}</strong>${point.s==null&&point.e==null||y===2026&&m>10?'':`<button type="button" class="action" data-s6-month="${m}" data-s6-yr="${y}">تفاصيل الشهر ${ic('arr')}</button>`}`;
}
function bindHeat(v){
 const panel=$('.f3-heat');
 if(!panel)return;
 panel.onclick=e=>{
  const b=e.target.closest('[data-s6-month]');if(!b)return;
  switchPage(1,()=>{state.yr=+b.dataset.s6Yr;state.range='m'+b.dataset.s6Month});
 };
 const buttons=Array.from(panel.querySelectorAll('.f3-cell'));
 const show=el=>{
  for(const b of buttons){b.setAttribute('aria-pressed',String(b===el));b.tabIndex=b===el?0:-1}
  panel.querySelector('output').innerHTML=heatValue(v,Number(el.dataset.year),Number(el.dataset.month));
 };
 for(const el of buttons){
  el.onclick=el.onfocus=()=>show(el);
  el.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   const vertical=buttons[0].offsetTop!==buttons[1].offsetTop;
   const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight';
   const moveMonth=vertical!==horizontal;
   const step=e.key==='ArrowLeft'||e.key==='ArrowDown'?1:-1;
   const m=Number(el.dataset.month)+(moveMonth?step:0);
   const y=Number(el.dataset.year)+(moveMonth?0:step);
   buttons.find(b=>Number(b.dataset.year)===y&&Number(b.dataset.month)===m)?.focus({preventScroll:true});
  };
 }
}

// Build a fixed-layout meeting handout locally, without printing navigation, the address or personal notes.
function pdfFile(images,width,height){
 const parts=[],offsets=[0];let length=0;
 const put=value=>{const bytes=typeof value==='string'?enc.encode(value):value;parts.push(bytes);length+=bytes.length};
 const obj=(n,value)=>{offsets[n]=length;put(n+' 0 obj\n');put(value)};
 const end=()=>put('\nendobj\n');
 put('%PDF-1.4\n%âãÏÓ\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');end();
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');end();
 images.forEach((im,i)=>{
  const n=3+3*i, op='q\n595.28 0 0 841.89 0 0 cm\n/Im Do\nQ\n';
  obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`);end();
  obj(n+1,`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.length} >>\nstream\n`);
  put(im);put('\nendstream');end();
  obj(n+2,'<< /Length '+op.length+' >>\nstream\n'+op+'endstream');end();
 });
 const cross=length;
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(k=>put(String(k).padStart(10,'0')+' 00000 n \n'));
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+cross+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}
function meetingPdf(logo,makeCanvas=()=>document.createElement('canvas'),summaryOnly=false){
 const v=latest(), sw=data.swot, green='#075039', ink='#16382b', mint='#e9f4ed', gold='#ae874c', gray='#577167', red='#a33532', images=[];
 const canvas=makeCanvas();canvas.width=1240;canvas.height=1754;
 const ctx=canvas.getContext('2d',{alpha:false});
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 function write(value,x,y,sz,color=ink,max=1070,bold=false,ltr=false,align='right'){
  ctx.fillStyle=color;
  ctx.font=(bold?'700 ':'400 ')+sz+'px '+(ltr?'Arial, "DejaVu Sans", sans-serif':'Hatta, "Noto Sans Arabic", Tahoma, sans-serif');
  ctx.direction=ltr?'ltr':'rtl';ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillText(String(value),x,y,max);
 }
 const digits=(s,x,y,size,c,max)=>write(s,x,y,size,c,max,true,true);
 function begin(page,title,caption){
  box(0,0,1240,1754,'#fff');box(0,0,1240,15,green);box(0,0,280,15,gold);
  if(logo)ctx.drawImage(logo,1075,53,92,94);
  write('مشاتل النسيم',logo?1050:1165,99,34,green,600,true);
  write(summaryOnly?'الملخص المالي':'تقرير الاجتماع',75,99,26,gray,400,false,false,'left');
  box(75,177,1090,2,'#d6e4db');
  write(title,1165,248,50,green,1070,true);
  write(caption,1165,325,28,gray);
  box(75,1625,1090,2,'#d6e4db');

  write('0'+page+(summaryOnly?' / 01':' / 04'),75,1680,23,green,170,true,true,'left');
 }
 function finish(){images.push(raw(canvas.toDataURL('image/jpeg',.94).split(',')[1]))}
 begin(1,'الملخص التنفيذي',v.title+' مقارنة بالفترة نفسها من '+(v.y-1)+'   ·   بالريال السعودي');
 box(75,385,1090,100,green);
 write('مزارع بالتقرير   '+group('farm').length,1125,434,32,'#fff',240,true);
 write('منافذ البيع   '+group('shop').length,870,434,29,'#fff',250,true);
 write(summaryOnly?'النتائج المالية أولية':'كمية ورقة الجرد غير محددة',565,434,27,'#fff',455,true);
 [['s','المبيعات'],['e','المصروفات'],['f','الفائض المسجل'],['r','هامش الفائض']].forEach(([key,label],i)=>{
  const x=903-i*276,r=key==='r',diffVal=r?diff(v.c.r,v.p.r):change(v.c[key],v.p[key]);
  box(x,507,262,196,i===0?mint:'#f3f6f3');
  write(label,x+239,548,25,gray,225,true);
  digits(r?num(v.c.r,2)+'%':amount(v.c[key]),x+239,610,38,green,220);
  const changeText=(diffVal>0?'+':'')+num(diffVal,2)+(r?'':'%');
  digits(changeText,x+239,662,26,(key==='e'?diffVal>0:diffVal<0)?red:green,165);
  if(r)write('نقطة',x+125,662,21,gray,70);
 });
 write('المواقع حسب المبيعات',1165,777,31,green,438,true);
 const driver=(v.p.e-v.c.e)/(v.c.f-v.p.f)*100;
 write('انخفاض المصروفات يفسر '+num(driver,1)+'% من تحسن الفائض.',76,777,25,gray,609,false,false,'left');
 const xpos=[1138,845,604,377,189];
 box(75,834,1090,77,green);
 ['الموقع','المبيعات','المصروفات','الفائض','الهامش'].forEach((t,i)=>write(t,xpos[i],872,24,'#fff',200,true));
 [...v.rows].sort((a,b)=>b.c.s-a.c.s).forEach(({i,c},j)=>{
  const y=911+j*75;
  if(j%2===0)box(75,y,1090,75,'#f2f6f3');
  write(site(i),xpos[0],y+37,25,ink,278,true);
  [amount(c.s),amount(c.e),amount(c.f),c.r==null?'—':num(c.r,2)+'%'].forEach((t,k)=>digits(t,xpos[k+1],y+37,25,k>=2&&c.f<0?red:ink,[196,200,168,106][k]));
 });
 box(1158,1482,7,104,gold);
 write('الفائض أولي قبل تسويات المخزون والإهلاك واستبعاد التوريد الداخلي.',1131,1507,25,gray,1040);
 if(v.c.blank)write(data.missing,1131,1560,24,gray,1040);
 finish();
 if(summaryOnly){
  canvas.width=canvas.height=1;
  return pdfFile(images,1240,1754);
 }
 begin(2,'تحليل سوات',priorityList().length?'أولويات الفريق للبنود المصنفة':'نقاط القوة والضعف والفرص والتهديدات');
 sw.groups.forEach((g,i)=>{
  const x=i%2?75:635,y=i<2?390:1073,h=i<2?647:510;
  const accent=[green,'#a1522c','#126d73','#923c35'][i];
  box(x,y,530,h,'#f6f8f5');box(x,y,530,9,accent);
  write(g.name,x+501,y+65,34,accent,350,true);
  digits('SWOT'[i],x+65,y+65,33,accent,44);
  g.points.forEach(([t],j)=>{
   const py=y+155+j*85,level=levels[i+'-'+j];
   box(x+25,py-44,480,2,'#dfe6df');
   write(t,x+500,py,25,ink,level?354:470,true);
   if(level){
    box(x+20,py-24,108,48,['',red,'#a2530c',green][level]);
    write(levelNames[level],x+74,py,21,'#fff',94,true,false,'center');
   }
  });
 });
 finish();
 begin(3,'أولويات العمل','مقترحات للاعتماد');
 sw.questions.forEach(([name,owner,action,measure],i)=>{
  const y=390+305*i;
  box(75,y,1090,270,'#f3f7f3');box(1155,y,10,270,i%2?gold:green);
  box(1050,y+29,68,68,green);
  digits('0'+(i+1),1104,y+63,29,'#fff',43);
  write(name,1020,y+63,31,green,540,true);
  write(owner,115,y+63,24,gray,370,true,false,'left');
  write(action,1118,y+143,26,ink,1000);
  box(115,y+184,1003,2,'#dae7dc');
  write('مؤشر المتابعة',1118,y+224,23,green,174,true);
  write(measure,915,y+224,24,ink,796);
 });
 finish();
 const t=data.people.totals,w=data.people.workers;
 begin(4,'الجرد وفريق العمل','');
 const groups=[
  ['جرد النباتات',data.stock.sheets[0].title.replace(/\s+/g,' ').trim()+' · '+data.stock.sheets[0].update,num(data.stock.sheets[0].count)+' بندا بعلامة ∞. الرصيد والقيمة غير محددين.'],
  ['الهيكل المقترح والتقرير المالي',data.financeIssues[0].title,data.financeIssues[0].action],
  ['الهيكل والرواتب',num(t.count)+' سجلا، منها '+num(t.named)+' باسم و'+num(t.paid)+' براتب مسجل.',num(t.payroll)+' ريال شهريا حسب الكشف. سجلات بأسماء دون مبلغ مسجل · '+num(t.missing)],
  ['سجل الإقامات',num(w.count)+' سجلا في تحديث '+dayName(w.date)+' فقط.','جوازات منتهية حسب السجل حتى '+dayName(w.asof)+' · '+num(w.pastPassports)+'. تحقق من التجديد.']
 ];
 groups.forEach(([h,a,b],i)=>{
  const y=390+i*290;
  box(75,y,1090,258,'#f3f7f3');box(1155,y,10,258,i%2?gold:green);
  write(h,1118,y+55,30,green,1000,true);write(a,1118,y+127,26,ink,986);write(b,1118,y+196,25,gray,986);
 });
 write('الفروق ومراجع الخلايا في «المراجعة».',1150,1570,25,green,1060);
 finish();
 canvas.width=canvas.height=1;
 return pdfFile(images,1240,1754);
}
async function exportMeeting(){
 const button=$('#getPdf'),status=$('#actionStatus'),summaryOnly=document.body.classList.contains('ns-meeting');
 button.disabled=true;status.textContent='جار إعداد التقرير…';
 try{
  const logo=$('#app .brand img');
  if(document.fonts)await document.fonts.ready;
  if(logo?.decode)await logo.decode().catch(()=>{});
  if(!isOpen||!button.isConnected)return;
  if(summaryOnly!==document.body.classList.contains('ns-meeting'))return;
  const file=meetingPdf(logo?.naturalWidth?logo:null,undefined,summaryOnly);
  const url=URL.createObjectURL(file),a=document.createElement('a');
  a.href=url;a.download=summaryOnly?'الملخص-المالي-لمشاتل-النسيم.pdf':'تقرير-اجتماع-مشاتل-النسيم.pdf';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  status.textContent=summaryOnly?'تم تصدير الملخص المالي فقط.':'تم تصدير التقرير دون الملاحظات الخاصة.';
 }catch{status.textContent='تعذر تصدير التقرير. أعد المحاولة في متصفح محدث.'}
 finally{button.disabled=false}
}

// Tables, filters, and workbook references. All workbook content comes from the protected payload.
let focusSheet=0,personView='roster',reviewGroup='all',siteIndex='all',sheetQuery='',sheetKind='all',stockSite='all',reviewQuery='',workerQuery='',payState='all';
function resetDetails(){
 stockFilter=null;stockField='';stockMeasure='lines';
 focusSheet=0;personView='roster';reviewGroup=siteIndex=sheetKind=stockSite=payState='all';sheetQuery=reviewQuery=workerQuery='';
}
const showText=x=>x==null||x===''?'<span class="soft">غير مدخل</span>':typeof x==='number'?bi(x.toLocaleString('en-US',{maximumFractionDigits:10})):'<bdi>'+safe(x)+'</bdi>';
const dayName=iso=>{const [y,m,d]=iso.split('-');return Number(d)+' '+month[Number(m)-1]+' '+y};
const ref=x=>'<bdi class="xref" dir="ltr">'+safe(x)+'</bdi>';
const plain=x=>String(x??'').replace(/[\u064B-\u065Fـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase().trim();
const selectOptions=(items,pick)=>items.map(([k,t])=>'<option value="'+safe(k)+'" '+(String(k)===String(pick)?'selected':'')+'>'+safe(t)+'</option>').join('');
const dSelect=(id,title,items,pick)=>'<label class="dselect"><span>'+title+'</span><select id="'+id+'" aria-label="'+title+'">'+selectOptions(items,pick)+'</select></label>';
const dSearch=(id,title,value)=>'<label class="dselect grow"><span>'+title+'</span><input type="search" id="'+id+'" autocomplete="off" placeholder="بحث…" value="'+safe(value)+'"></label>';
const jump=(group,label='الملاحظات')=>'<button class="action dlink" data-audit="'+group+'">'+label+' '+ic('arr')+'</button>';
const dChip=(title,c='')=>'<span class="dchip '+c+'">'+title+'</span>';
const dStat=(k,v,t='',accent='')=>'<div class="ds '+accent+'"><span>'+k+'</span><strong>'+v+'</strong><small>'+t+'</small></div>';
const dTable=(heads,rows,extra='')=>'<div class="dx"><table class="dt '+extra+'"><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<th scope="row">'+c+'</th>':'<td data-label="'+safe(heads[i])+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const dFrom=(name,where)=>'<div class="dfrom">'+ic('doc')+'<span>'+safe(name)+' · '+where+'</span></div>';
const dBlank='<div class="dblank">لا توجد سجلات تطابق البحث.</div>';
function gridPage(rows,heads,area,page=0,format,per=12){
 const root=$('#'+area);if(!root)return;
 const last=Math.max(0,Math.ceil(rows.length/per)-1);
 page=Math.max(0,Math.min(page,last));const start=page*per;root.dataset.page=page;
 root.innerHTML=rows.length?dTable(heads,rows.slice(start,start+per).map(format))+'<div class="pager"><span>'+bi(num(start+1)+' – '+num(Math.min(rows.length,start+per)))+' من '+val(rows.length)+'</span>'+(last?'<button '+(page===0?'disabled':'')+' data-shift="-1">السابق</button><button '+(page===last?'disabled':'')+' data-shift="1">التالي</button>':'')+'</div>':dBlank;
 root.querySelectorAll('[data-shift]').forEach(el=>el.onclick=()=>{gridPage(rows,heads,area,page+Number(el.dataset.shift),format,per);root.scrollIntoView({block:'start'})});
}
function stockGrid(page=0){
 const w=data.stock.sheets[focusSheet],q=plain(barDigits7(sheetQuery));
 const matches=w.rows.filter(r=>(stockMeasure!=='qty'||r.kind==='exact')&&(!q||plain([r.name,r.barcode,r.serial,r.qtyCell,r.priceCell,r.pot,r.size,r.height,r.site,r.notes,r.breakdown?.flat().join(' ')].join(' ')).includes(q))&&(sheetKind==='all'||r.kind===sheetKind||(sheetKind==='priced'&&r.price!=null)||(sheetKind==='noPrice'&&r.price==null)||(sheetKind==='hidden'&&r.hidden))&&(stockSite==='all'||stockSite===r.site));
 const rows=matches.filter(r=>stockFilter===null||stockCode(r,stockField)===stockFilter);
 updateStockStory(w,matches,rows);
 const hasSite=w.rows.some(r=>r.site),hasNote=w.rows.some(r=>r.notes),hasSize=w.rows.some(r=>r.size!=null||r.breakdown?.length),hasHeight=w.rows.some(r=>r.height!=null),hasPot=w.rows.some(r=>r.pot!=null);
 const cols=[['اسم البند',r=>showText(r.name)+(r.serial!=null?' <small class="serial">#'+safe(r.serial)+'</small>':'')+(r.hidden?' '+dChip('مخفي','neutral'):'')],['الباركود',barCell7],...(desk&&focusSheet<2?[['ربط الموقع',r=>r.hidden||!r.name?'—':'<button type="button" class="action" data-farm-cell="'+esc7(r.qtyCell)+'">'+esc7(desk.bookStatus?.get(JSON.stringify([w.name,r.qtyCell]))||'بانتظار تحديد المزرعة')+'</button>']]:[]),...(hasSite?[['الموقع',r=>showText(r.site)+(r.siteNo!=null?' · '+showText(r.siteNo):'')+(r.bed!=null?' · حوض '+showText(r.bed):'')]]:[]),...(hasPot?[['الوعاء أو الوحدة',r=>U.icon(r.pot)+showText(stockArea(r)?'م²':r.pot)]]:[]),...(hasHeight?[['الطول',r=>showText(r.height)]]:[]),...(hasSize?[['السمك أو المقاس',r=>r.breakdown?.length?'<details class="breakdown"><summary>تفصيل المقاسات</summary>'+r.breakdown.map(([a,b,c])=>'<p>'+showText(a)+' · العدد '+showText(b)+' '+ref(c)+'</p>').join('')+'</details>':showText(r.size)]]:[]),
 ['الكمية',r=>(r.kind==='infinite'?dChip('∞ غير محدد','warn'):r.kind==='plus'?dChip(bi(safe(r.qty)),'warn'):showText(r.qty))+(stockArea(r)?' م²':'')+' '+ref(r.qtyCell)],
 ...(w.priceRange?[['السعر',r=>showText(r.price)+' '+(r.priceCell?ref(r.priceCell):'')]]:[]),...(hasNote?[['ملاحظات',r=>r.notes?showText(r.notes):'—']]:[])];
 gridPage(rows,cols.map(c=>c[0]),'stockGrid',page,r=>cols.map(c=>c[1](r)));
}
function bindStock(){
 if(!$('#sheetFile'))return;
 if(desk)desk.barReady=false;
 stockGrid();bindStockStory();barBind7();
 $('#sheetFile').onchange=e=>{
  focusSheet=Number(e.target.value);resetStock();render();
  if($('#wsSources'))$('#wsSources').open=true;
  $('#sheetFile').focus({preventScroll:true});
  $('#sheetFile').scrollIntoView({block:'nearest'});
 };
 $('#resetSheet').onclick=resetStockInputs;
 $('#sheetSearch').oninput=e=>{sheetQuery=e.target.value;stockGrid()};
 $('#sheetKind').onchange=e=>{sheetKind=e.target.value;if(['missing','plus','infinite'].includes(sheetKind))stockMeasure='lines';stockGrid()};
 if($('#stockSite'))$('#stockSite').onchange=e=>{stockSite=e.target.value;stockGrid()};
}
function resetStock(){stockMeasure='lines';stockField='';stockFilter=null;sheetQuery='';sheetKind=stockSite='all'}
function hpHeadcount(t){
 const metrics=[
  ['Users','أفراد الفريق',t.named],
  ['ClipboardCheck','على رأس العمل',t.active],
  ['CalendarDays','في إجازة',t.leave]
 ];
 return '<dl class="hp-headcount" aria-label="فريق العمل في جميع المواقع">'+
  metrics.map(([icon,label,count])=>'<div><dt>'+glyph(icon)+label+'</dt><dd>'+val(count)+'</dd></div>').join('')+'</dl>';
}
function teamPage(){
 const modes=[['roster','الرواتب','Wallet'],['org','الهيكل المقترح','Network'],['papers','الإقامات','ContactRound']];
 return hpHeadcount(data.people.totals)+
 '<div class="row dtools hp-modes"><div class="seg">'+modes.map(([key,name,icon])=>'<button data-mode="'+key+'" class="'+(personView===key?'active':'')+'" aria-pressed="'+(personView===key)+'">'+glyph(icon)+name+'</button>').join('')+'</div>'+jump(personView==='papers'?'papers':'pay')+'</div>'+
 (personView==='org'?orgView():personView==='papers'?papersView():payView());
}
function orgView(){
 const p=data.people,o=p.org;
 return '<section class="panel"><div class="row"><h2>توزيع الإدارات والمزارع</h2>'+dChip(safe(o.status),'warn')+'</div><div class="org-plot"><div class="org-top">'+ic('team')+safe(o.root)+'</div><div class="org-tree">'+o.units.map(u=>'<section><h3>'+safe(u.name)+(u.children.some(t=>p.sites.some(site=>site.site===t))?'<small class="hp-org-label">السجلات بأسماء في كشف الرواتب</small>':'')+'</h3><div>'+u.children.map(t=>hpOrgLink(t,p.sites)).join('')+'</div></section>').join('')+'</div></div>'+dFrom(p.files.org,safe(o.source))+'</section>'+
 '<details class="panel fold"><summary>'+safe(data.financeIssues[0].title)+'</summary><p class="sub">'+safe(data.financeIssues[0].detail)+'</p>'+jump('finance','فرق النطاق')+'</details>';
}
function payView(){
 const p=data.people,t=p.totals;
 const sites=p.sites;
 return hpPayroll(t)+
 '<div class="ddual hp-charts"><section id="hpRoster" class="panel ph-card"></section>'+phPayPanel()+'</div>'+
 '<details class="panel fold hp-details" id="hrRows"><summary>سجل الرواتب <span role="status"></span></summary><div class="dcontrols">'+
 dSelect('siteIndex','الموقع',[['all','جميع المواقع'],...sites.map((s,i)=>[i,s.site])],siteIndex)+dSelect('payState','حالة السجل',[['all','جميع السجلات'],['named','باسم'],['noname','بلا اسم'],['nopay','باسم دون مبلغ'],['paid','براتب مدخل'],['leave','إجازة']],payState)+
 dSearch('roleSearch','الاسم، المسمى أو الخلية',workerQuery)+'<button type="button" id="clearHr" class="action" hidden>مسح التصفية</button></div><div class="dresults" id="hrResult" role="status"></div><div class="dgrid" id="hrGrid"></div><p class="sub">قد تتكرر الأسماء.</p></details>'+
 '<details class="panel fold hp-details"><summary>مقارنة المواقع</summary>'+
 dTable(['الموقع','عدد التقرير','باسم','برواتب','باسم دون مبلغ','الرواتب المدخلة','متوسط الرواتب المسجلة','المرجع'],sites.map((s,i)=>['<button class="action" data-hr-index="'+i+'">'+safe(s.site)+'</button>',val(s.count),val(s.named),val(s.paid),s.missing?dChip(val(s.missing),'warn'):val(s.missing),s.paid?money(s.payroll):'لا توجد مدخلات',s.avg!=null?money(s.avg):'غير متاح',ref(s.source.split('·')[1].split('|')[0].trim())]))+
 dFrom(p.files.org,safe(t.source))+'</details>';
}
function hrGrid(){
 const groups=phPayGroups();
 const rows=groups.filter(g=>siteIndex==='all'||g.id===String(siteIndex)).flatMap(g=>g.rows);
 phDrawPay(groups,rows.length);
 const pay=rows.filter(r=>r.pay!=null);
 $('#hrResult').innerHTML='الرواتب المسجلة '+(pay.length?money(pay.reduce((a,r)=>a+r.pay,0)):'غير متاح');
 gridPage(rows,['الاسم الأول والأخير','الموقع','المسمى','الراتب الشهري','الحالة','الورقة والخلايا'],'hrGrid',0,r=>[r.named?showText(r.display):dChip('«لا يوجد»','warn'),safe(r.site),showText(r.role),r.pay==null?dChip('غير مدخل','warn')+' '+ref('F'+r.row):money(r.pay),showText(r.status),safe(r.source)]);
}
function bindTeam(){
 if(personView==='papers'){
  const w=data.people.workers;
  phBindPapers(w);
  hpBindExpiry(w);
  return;
 }
 if(personView==='org'){
  all('[data-hp-org]').forEach(el=>el.onclick=()=>{
   personView='roster';siteIndex=el.dataset.hpOrg;payState='all';workerQuery='';
   render(true);
  });
  return;
 }
 if(personView!=='roster')return;
 hrGrid();$('#siteIndex').onchange=e=>{siteIndex=e.target.value;hrGrid()};$('#payState').onchange=e=>{payState=e.target.value;hrGrid()};$('#roleSearch').oninput=e=>{workerQuery=e.target.value;hrGrid()};
 function resetHR(idx){siteIndex=idx;workerQuery='';payState='all';$('#siteIndex').value=idx;$('#roleSearch').value='';$('#payState').value='all';hrGrid()}
 $('#clearHr').onclick=()=>{resetHR('all');$('#siteIndex').focus({preventScroll:true})};
 phBindPay();
 all('[data-hr-index]').forEach(el=>el.onclick=()=>{resetHR(el.dataset.hrIndex);phJump('hrRows')});
}
function papersView(){
 const p=data.people,w=p.workers,v=p.visas;
 return '<div class="dstats">'+dStat('سجلات الإقامات',val(w.count),'تحديث '+bi(safe(w.date)))+
 dStat('«تم التجديد»',val(w.renewed),'حسب السجل')+dStat('جوازات منتهية حسب السجل',val(w.pastPassports),'حتى '+bi(w.asof),'caution')+
 dStat('تواريخ التأمين',val(w.insuranceCount),'من أصل '+val(w.count)+' سجلا')+'</div>'+

 phPapersPanels(w)+
 '<details class="panel fold hp-details" id="phPassRecords"><summary>سجل العاملين <span role="status"></span></summary><div class="dcontrols">'+dSearch('passSearch','الاسم، الموقع، الوظيفة أو الخلية','')+dSelect('passState','تاريخ التأمين',[['all','كل السجلات'],['insured','مسجل'],['unlisted','غير مسجل']],'all')+'</div><div id="phPassSummary" class="ph-actions" hidden></div><div class="dgrid" id="passGrid"></div>'+dFrom(p.files.workers,safe(w.source))+'</details>'+
 hpExpiry(w)+
 '<details class="panel fold"><summary>التأشيرات المؤرشفة</summary><p class="sub">الأرقام من «'+safe(v.sheet)+'» فقط. العملة غير مذكورة. المتبقي من نصوص الدفع ولا يثبت استحقاقا حاليا.</p>'+
 '<div class="dstats">'+dStat('قيم رقمية',val(v.count))+dStat('إجمالي القيمة',val(v.amount))+dStat('دفعات مسجلة',val(v.paid))+dStat('المتبقي المسجل',val(v.balance))+'</div>'+
 dTable(['الاسم الأول والأخير','المرجع','التسليم','القيمة','نص الدفع','المدفوع','المتبقي'],v.rows.map(r=>[showText(r.display),ref(r.source),showText(r.date),val(r.amount),safe(r.status),val(r.paid),val(r.balance)]))+dFrom(p.files.workers,safe(v.source))+'</details>'+
 '<details class="panel fold"><summary>أوراق بيانات العمال ('+num(w.sheets.length)+')</summary><p class="sub">أحدث كشف حسب تاريخ '+ref('P3')+' لا رقم الورقة. سجلاته مستقلة عن الهيكل.</p>'+dFrom(w.sheet,'الموقع '+ref('P')+' · المهنة '+ref('O')+' · انتهاء الإقامة '+ref('M'))+
 dTable(['الورقة','نوع البيانات','تاريخ التحديث','سجلات','باسم','الخلايا'],w.sheets.map(s=>[safe(s.sheet),safe(s.type),showText(s.date),val(s.count),val(s.named),safe(s.source.split('·').at(-1))]))+'</details>';
}
const auditLabels={all:'الكل',stock:'جرد النباتات',pay:'الهيكل والرواتب',papers:'بيانات العمال',finance:'المالية والمطابقة'};
function auditList(){
 const arr=[...data.stock.issues.map(n=>({...n,group:'stock'})),...data.people.notes.map(n=>({...n,group:n.section==='الهيكل والرواتب'?'pay':'papers'})),...data.financeIssues.map(n=>({...n,group:'finance'}))];
 return arr.sort((a,b)=>({high:0,check:1,info:2}[a.level]-{high:0,check:1,info:2}[b.level])).map((n,i)=>({...n,code:String(i+1).padStart(2,'0'),lane:auditLane(i+1)}));
}
$('#app').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;const d=el.dataset;
 if(d.audit){
   switchPage(8,()=>{reviewGroup=d.audit;reviewQuery=''})
   if(d.lane&&auditLanes.some(l=>l.id===d.lane)){
    const root=$('.av-story');root.dataset.lane=d.lane;reviewRows();
   }
 }
 else if(d.sheet!=null)openSheet11(Number(d.sheet));
 else if(d.go!=null){if(d.mode)personView=d.mode;switchPage(Number(d.go))}
 else if(d.mode){personView=d.mode;render(true)}

});

function activate(selector,el){
 all(selector).forEach(node=>{node.classList.toggle('active',node===el);node.setAttribute('aria-pressed',String(node===el))});
}
function tagCells(){
 all('table.report').forEach(table=>{
  const labels=Array.from(table.querySelectorAll('thead th')).map(el=>el.textContent);
  table.querySelectorAll('tbody tr,tfoot tr').forEach(tr=>Array.from(tr.cells).forEach((c,i)=>c.dataset.label=labels[i]));
 });
}
// The caller scopes the normalized ledger to one site. Never mix plants and area.
function sitePlantSummary(rows){
 const groups=new Map(),beds=new Set(),names=new Set();
 const norm=value=>String(value??'').normalize('NFKC').replace(/[ً-ْـ]/g,'').trim().replace(/\s+/g,' ').toLowerCase();
 let review=0,zero=0,plants=0,metres=0;
 for(const row of rows||[]){
  if(row.trial)continue;
  const item=row.item,name=String(item?.name||'').trim(),qty=row.qty;
  if(!row.confirmed||row.unconfirmed||row.ambiguous||!name||!Number.isFinite(qty)||qty<0){review++;continue}
  if(!qty){zero++;continue}
  const area=U.area(item),id=norm(name),key=JSON.stringify([id,area]);
  if(area)metres=U.round(metres+qty);else plants+=qty;
  names.add(id);
  if(!groups.has(key))groups.set(key,{key,name,area,qty:0,held:0,beds:new Set(),grades:new Map()});
  const g=groups.get(key);
  g.qty=U.round(g.qty+qty);
  g.held=U.round(g.held+(row.held||0));
  const plot=[row.section,row.plot].filter(Boolean).map(norm).join(' / ');
  if(plot){beds.add(plot);g.beds.add(plot)}
  const grade=label11(item)||(area?'م²':'المقاس غير مسجل');
  g.grades.set(grade,U.round((g.grades.get(grade)||0)+qty));
 }
 const list=[...groups.values()].sort((a,b)=>Number(a.area)-Number(b.area)||b.qty-a.qty||a.name.localeCompare(b.name,'ar'));
 return {list,plants,metres,review,zero,names:names.size,beds:beds.size};
}
function renderSitePlants(host,rows,site,onPlant){
 const retail=rows?.some(r=>r.item?.retail);
 const state=sitePlantSummary(rows),amount=(v,a)=>'<bdi dir="ltr">'+U.fmt(v)+'</bdi> '+(a?'م²':retail?'وحدة':'شتلة');
 const fold=s=>String(s).normalize('NFKC').toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
 let panel=host.querySelector(':scope > .sp-plants');
 if(!panel||panel.dataset.site!==site){
  panel=document.createElement('details');
  panel.className='sp-plants';panel.dataset.site=site;
  panel.innerHTML='<summary></summary><div class="sp-body"><input type="search" autocomplete="off" placeholder="بحث باسم النبات" aria-label="بحث باسم النبات"><div class="sp-list"></div></div>';
  host.replaceChildren(panel);
 }
 const summary=panel.querySelector('summary'),input=panel.querySelector('input'),list=panel.querySelector('.sp-list');
 const active=list.contains(document.activeElement)?document.activeElement.closest('[data-sp-id]'):null;
 const activeButton=active?.querySelector('button:focus');
 const oldTop=list.scrollTop;
 const metrics=[];
 if(state.names)metrics.push('الأصناف <b>'+num(state.names)+'</b>');
 if(state.plants)metrics.push(amount(state.plants,false));
 if(state.metres)metrics.push(amount(state.metres,true));
 if(state.beds)metrics.push('الأحواض <b>'+num(state.beds)+'</b>');
 if(!state.names)metrics.push(rows==null?'جار تحميل الرصيد…':state.zero?'الرصيد المعتمد صفر':'بانتظار جرد معتمد');
 if(state.review)metrics.push('<span class="sp-warn">'+num(state.review)+' قيد المراجعة خارج الإجمالي</span>');
 summary.innerHTML='<strong>'+(retail?'منتجات الفرع':'نباتات الموقع')+'</strong><span>'+metrics.map(m=>'<span>'+m+'</span>').join('')+'</span>';
 panel.setAttribute('aria-label','نباتات '+site);
 input.hidden=state.list.length<=6&&!input.value;
 const open=new Set([...list.querySelectorAll('details[open]')].map(el=>el.dataset.spId));
 function draw(){
  const query=fold(input.value);
  const html=[];
  for(const [i,g] of state.list.entries()){
   if(!fold(g.name).includes(query))continue;
   const grades=[...g.grades.entries()];
   const detail=grades.map(([grade,n])=>'<div><span>'+safe(grade)+'</span><bdi dir="ltr">'+U.fmt(n)+'</bdi></div>').join('');
   const status=g.held?'<div><span>المحجوز '+amount(g.held,g.area)+'</span><span>المتاح '+amount(U.round(g.qty-g.held),g.area)+'</span></div>':'';
   html.push('<details data-sp-id="'+safe(g.key)+'"'+(open.has(g.key)?' open':'')+'><summary><strong>'+safe(g.name)+'</strong><small>'+
    (g.area?'مساحة':'المقاسات '+num(grades.length))+(g.beds.size?' · الأحواض '+num(g.beds.size):'')+
    '</small><span>'+amount(g.qty,g.area)+'</span></summary><div class="sp-grades">'+detail+status+
    '<button type="button" data-sp-go="'+i+'">عرض حركة الصنف ←</button></div></details>');
  }
  list.innerHTML=html.join('')||'<p>'+(query?'لا توجد أصناف مطابقة.':rows==null?'جار تحميل البيانات…':state.review?'تظهر الأصناف هنا بعد اعتماد كمياتها.':'لا توجد كميات موجبة معتمدة في هذا الموقع.')+'</p>';
 }
 input.oninput=()=>{
  for(const el of list.querySelectorAll('[data-sp-id]'))el.open?open.add(el.dataset.spId):open.delete(el.dataset.spId);
  draw();list.scrollTop=0;
 };
 list.onclick=e=>{
  const b=e.target.closest('[data-sp-go]');
  if(b&&list.contains(b)&&host.isConnected)onPlant(state.list[Number(b.dataset.spGo)].name);
 };
 draw();
 if(active){
  const next=[...list.querySelectorAll('[data-sp-id]')].find(el=>el.dataset.spId===active.dataset.spId);
  (next?.querySelector(activeButton?'button':'summary')||summary).focus({preventScroll:true});
 }
 list.scrollTop=oldTop;
}

// Operational scope is kept separate from the financial period and filters.
function locationViews(idx){
 if(idx===14&&desk)return `<div class="ns-locations ns-map-context">
  <label class="ns-site-picker" for="nsSitePick">
   ${ic('pin')}<strong id="nsSiteName" role="heading" aria-level="1" dir="auto" aria-live="polite">جار تحميل المواقع…</strong>${ic('down')}
   <select id="nsSitePick" disabled aria-label="اختيار الموقع"><option>جار تحميل المواقع…</option></select>
  </label>
  <button id="nsSiteReport" type="button" hidden>الأداء المالي ${ic('arr')}</button>
 </div><div id="nsPlantInfo" hidden></div>`;
 if(idx!==0&&idx!==1)return '';
 const control=(id,label,icon)=>'<button type="button" data-tab="'+id+'" aria-pressed="'+(id===idx)+'"'+(id===idx?' disabled':'')+'>'+ic(icon)+label+'</button>';
 return '<div class="ns-locations"><div role="group" aria-label="عرض المالية">'+control(0,'الملخص المالي','bars')+control(1,'أداء المواقع','pin')+'</div>'+
  (desk&&/^\d+$/.test(String(state.scope))?'<button id="nsBackToSite" type="button">'+ic('mapPlan')+'الجرد والخريطة</button>':'')+'</div>';
}
function locationChoices(primary,registered,other,same){
 const choices=[];
 function add(name,unit=-1){
  if(!name)return;
  const hit=choices.find(x=>same(x.name,name));
  if(hit){if(unit>=0&&hit.unit<0)hit.unit=unit;return}
  choices.push({name,unit});
 }
 add(primary);
 registered.forEach((u,i)=>add(u.name,i));
 other.forEach(name=>{
  const parent=atlas.key(name.split(' / ')[0]);
  if(!choices.some(c=>same(c.name,parent)))add(name);
 });
 return choices;
}
function openStockSite(name){
 if(!desk)return;
 switchPage(14,()=>{desk.selectedSite=name;desk.focusBed=''});
}
function bindLocationScope(ctx,farms,same){
 const {d,active}=ctx,x=d.stock11,select=$('#nsSitePick'),report=$('#nsSiteReport'),information=$('#nsPlantInfo');
 const choices=locationChoices(farms.mapSite,data.units,sites11(d),same);
 const choice=(d.focusBed||pinSuggestion||new URL(location.href).searchParams.get('sample')==='1')?choices[0]:choices.find(o=>same(o.name,d.selectedSite))||choices[0];
 const mapped=choice===choices[0];
 d.selectedSite=choice.name;
 // Select the exact location in one step. Keep financial rollups separate.
 const display=o=>o.unit>=5?site(o.unit):atlas.title(o.name);
 select.replaceChildren(...choices.map((o,i)=>new Option(display(o),String(i),false,o===choice)));
 // The heading reflects the open map, even if a pending change is cancelled.
 const name=$('#nsSiteName');
 name.textContent=display(choice);
 name.className=choice.unit>=5?'ns-branch-name':'';
 select.disabled=false;
 const previous=select.value;
 select.onchange=()=>{
  const chosen=choices[Number(select.value)];
  if(!active()||!chosen||chosen===choice)return;
  if(ctx.container.querySelector('.fm-drawing:not([hidden])')&&!confirm('مغادرة الرسم دون حفظ التغييرات؟')){
   select.value=previous;return;
  }
  openStockSite(chosen.name);
 };
 report.onclick=()=>switchPage(1,()=>{
  state.scope=String(choice.unit);
  if(!activeYear(choice.unit,state.yr)){state.yr=Math.max(0,...Object.keys(data.units[choice.unit].years).map(Number))||latest().y;state.range='auto'}
 });
 function activeYear(index,y){return !!data.units[index]?.years[y]}
 const update=trial=>{
  if(!active())return;
  report.hidden=trial||choice.unit<0;
  information.hidden=!!trial;
  if(trial){information.replaceChildren();return}
  const rows=x.loaded&&x.field14?x.field14.current(choice.name,today11(),false,false):null;
  renderSitePlants(information,rows,choice.name,name=>{if(active())goBalance11(d,choice.name,name)});
 };
 return {mapped,choice,update};
}
function upcomingSiteMap(){
 return `<figure class="ns-upcoming" aria-label="خريطة الموقع قريبا، رسم رمزي">
 <svg viewBox="0 0 840 180" width="840" height="180" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
  <defs>
   <pattern id="nsCrop" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(27)">
    <rect width="16" height="16" fill="#b5d5b7"/><path d="M5 0v16" stroke="#92bd98" stroke-width="4" stroke-linecap="round"/>
   </pattern>
   <pattern id="nsOrchard" width="29" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(-18)">
    <rect width="29" height="26" fill="#c4dec6"/><circle cx="15" cy="14" r="7" fill="#8abc9e"/><circle cx="13" cy="12" r="5" fill="#a3cbae"/>
   </pattern>
  </defs>
  <rect width="840" height="180" fill="#f8f6e9"/>
  <g stroke="#f8f6e9" stroke-width="6" stroke-linejoin="round">
   <path d="M-20-40H220L150 95-20 49Z" fill="url(#nsCrop)"/>
   <path d="M-20 49 150 95 93 216H-20Z" fill="#c9ddc5"/>
   <path d="M220-40 359 8 297 143 150 95Z" fill="url(#nsOrchard)"/>
   <path d="M150 95 297 143 275 220 93 216Z" fill="#dfd8ab"/>
   <path d="M360-50 560-19 604 85 536 211 269 222Z" fill="#e3e9cf"/>
   <path d="M550-40 703-40 743 62 600 111Z" fill="url(#nsCrop)"/>
   <path d="M600 111 743 62 813 221 523 216Z" fill="url(#nsOrchard)"/>
   <path d="M696-50H870V22L743 62Z" fill="#eadcb3"/>
   <path d="M743 62 870 22V220H813Z" fill="#a4c8ab"/>
  </g>
  <path d="M-20 157C65 188 187 58 331 98S554 183 687 77 829 21 900 1" fill="none" stroke="#fffdf2" stroke-width="13"/>
 </svg>
 <figcaption><span>${ic('pin')} خريطة الموقع <b>قريبا</b></span><small>رسم رمزي</small></figcaption>
 </figure>`;
}

// Maps are encrypted documents tied to the exact location, never to its list position.
// Unknown, archived or reassigned files cannot become an active plan.
function activeSiteMap(site,files,revisions){
 const byKey=new Map(revisions.map(r=>[r.fileKey,r]));
 return files.filter(f=>{
  const meta=byKey.get('upload:'+f.id);
  return f.siteMap?.version===1&&f.siteMap.site===site&&f.id&&!meta?.archived&&
   (meta?.cat||f.cat)==='خرائط'&&/\.(png|jpe?g|webp)$/i.test(f.name);
 }).sort((a,b)=>String(b.created).localeCompare(String(a.created))||String(b.id).localeCompare(String(a.id)))[0];
}
// A catalogue counts distinct product references, never physical units.
function productList7(sheet,includeRows=false){
 const [head,...rows]=sheet?.rows||[];
 const text=v=>String(v??'').normalize('NFC').trim();
 const labels=['رقم المنتج','الاسم','الرقم التسلسلي','الرقم التعريفي للفرع'];
 if(!head||!rows.length)return null;
 const bar=head.items.find(([,v])=>/^(?:الباركود|باركود|رقم الباركود|barcode)$/i.test(text(v)))?.[0];
 if(head.items.length!==labels.length+Number(bar!=null))return null;
 const columns=labels.map(label=>head.items.find(([,v])=>text(v)===label)?.[0]);
 if(columns.some(c=>c==null))return null;
 const ids=new Set(),codes=new Set(),barcodes=new Set(),products=[];
 let source='';
 for(const row of rows){
  const cells=new Map(row.items);
  const [id,name,code,branch]=columns.map(c=>text(cells.get(c)));
  const barcode=bar==null?'':text(cells.get(bar));
  if(!id||!name||!code||!branch||cells.size>head.items.length||branch.length>100||source&&source!==branch)return null;
  if(id.length>64||code.length>64||name.length>160||barcode.length>64||barcode&&barcodes.has(barcode))return null;
  if(barcode)barcodes.add(barcode);
  if(includeRows)products.push({name,productId:id,serial:code,barcode});
  if(ids.has(id)||codes.has(code))return null;
  ids.add(id);codes.add(code);source=branch;
 }
 return {version:1,count:ids.size,source,...(includeRows?{products}:{})};
}
const productStore15=()=>import(new URL('product-store.js?v=1',deskRoot).href);
function siteMapSlot(ctx,site){
 const {container,d,active,token}=ctx,slot=container.querySelector('[data-site-map]'),button=container.querySelector('[data-add-map]');
 const text=container.querySelector('[data-site-status]');
 let sequence=0,oldUrl='';
 const ready=()=>active()&&slot.isConnected;
 async function display(saved){
  const id=++sequence;
  button.disabled=true;
  text.textContent='جار التحقق من الخريطة…';
  try{
   let f=saved;
   if(!f){
    const [files,ok]=await Promise.all([load7(d,'files'),readFarmMeta11(d)]);
    if(!ready()||sequence!==id)return;
    if(!ok)throw Error('unavailable');
    const revisions=entries11(d,'documentMeta');
    f=activeSiteMap(site,files,revisions);
    // Reuse the encrypted document list. Open the source file only on demand.
    const actions=container.querySelector('.ws-site-actions');
    if(actions&&data.units.slice(5).some(u=>u.name===site)){
     actions.querySelector('[data-products]')?.remove();
     const doc=(await productStore15()).sourceFor(site,files,revisions);
     if(!ready()||sequence!==id)return;
     if(doc){
      const open=document.createElement('button');
      open.type='button';open.className='d7-primary';open.dataset.products='';
      open.textContent='دليل المنتجات · '+doc.products.count.toLocaleString('en-US');
      open.onclick=()=>{if(ready())preview7(ctx,doc)};
      actions.prepend(open);
     }
    }
   }
   if(!f){
    slot.innerHTML=atlas.sites.has(site)?'':upcomingSiteMap();text.textContent='';button.textContent='إضافة خريطة';return;
   }
   const bytes=await bytes7(d,f);
   if(!ready()||sequence!==id)return;
   const image=new Image(),url=URL.createObjectURL(new Blob([bytes],{type:siteImageType(f.name)}));
   token.urls.add(url);
   image.className='ws-real-map';image.alt='خريطة '+site;image.src=url;
   try{await image.decode()}catch(err){URL.revokeObjectURL(url);token.urls.delete(url);throw err}
   if(!ready()||id!==sequence)return;
   if(oldUrl){URL.revokeObjectURL(oldUrl);token.urls.delete(oldUrl)}
   oldUrl=url;
   const open=document.createElement('button');
   open.type='button';open.className='ws-map-view';open.title='تكبير خريطة الموقع';open.append(image);
   open.onclick=()=>{const box=modal7(ctx,'خريطة '+site,'<div class="ws-enlarge"></div>','ws-map-modal');box.querySelector('.ws-enlarge').append(image.cloneNode())};
   slot.replaceChildren(open);button.textContent='تحديث الخريطة';text.textContent='';
  }catch{
   if(ready()&&id===sequence){
    if(!oldUrl)slot.innerHTML=atlas.sites.has(site)?'':upcomingSiteMap();
    text.textContent='تعذر تحميل الخريطة.';button.textContent='إعادة المحاولة';
   }
  }finally{if(ready()&&id===sequence)button.disabled=false}
 }
 button.onclick=()=>{
  if(!ready())return;
  if(text.textContent){display();return}
  addFile7(ctx,f=>display(f),'خرائط',site);
 };
 display();
}
function siteImageType(name){
 const ext=String(name).split('.').pop().toLowerCase();
 return ({jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',webp:'image/webp'})[ext]||'';
}
async function validSiteImage(file){
 if(!/\.(png|jpe?g|webp)$/i.test(file.name))return false;
 const bitmap=await createImageBitmap(file);
 const ok=bitmap.width>0&&bitmap.height>0;
 bitmap.close();return ok;
}

function showUnmappedLocation(ctx,scope,farms){
 const {d,active,container}=ctx;
 const {name,unit}=scope.choice;
 container.innerHTML='<section class="panel ws-site-empty"><div class="ws-map-top"><h2></h2><span role="status" data-site-status></span><button type="button" class="action" data-add-map disabled>إضافة خريطة</button></div><div data-site-map><div class="ns-skeleton" aria-hidden="true"></div></div><div class="ws-site-stock"></div><div class="ws-site-actions"><button type="button" class="action" data-site-moves>حركة المخزون '+ic('arr')+'</button><button type="button" class="action" data-site-book hidden></button></div></section>';
 container.querySelector('.ws-map-top h2').textContent=unit>=5?'خريطة الفرع':'خريطة الموقع';
 const plan=atlas.sites.get(name);
 let recolor;
 if(plan){
  const slot=container.querySelector('[data-site-map]'),attachment=document.createElement('details');
  attachment.className='atlas-attachment';
  attachment.innerHTML='<summary>مرفقات الخريطة</summary>';
  const host=document.createElement('div');
  slot.before(host,attachment);
  attachment.append(container.querySelector('[data-site-status]'),container.querySelector('[data-add-map]'),slot);
  recolor=atlas.mount(host,plan,selection=>{if(active())chooseCount11(ctx,farms,selection)});
 }
 siteMapSlot(ctx,name);
 const band=container.querySelector('.ws-site-stock'),open=()=>goBalance11(d,name);
 band.onclick=e=>{if(e.target.closest('[data-ledger]'))open()};
 container.querySelector('[data-site-moves]').onclick=open;
 d.refresh11=()=>{
  if(!active())return;
  scope.update(false);
  band.innerHTML=stockBand11(d,name);
  recolor?.(d.stock11.field14?.current(name,today11(),false,false));
 };
 d.refresh11();
 watchFarm11(ctx);
 if(unit>=0&&unit<5)import(new URL('farm-overview.js?v=10',deskRoot).href).then(ui=>{
  if(!active())return;
  const b=container.querySelector('[data-site-book]');
  b.hidden=false;b.textContent='بنود أوراق الجرد';
  b.onclick=()=>ui.showList(ui.summary(farmState11(d),farmIO11()),farmActions11(ctx,'sites'),'book','','site'+unit);
 }).catch(()=>{});
}

// Both planning views retain their existing URLs, local drafts and history.
function planningTabs(idx){
 return '<div class="ns-planning" role="tablist" aria-label="التخطيط">'+
  [[3,'سوات'],[5,'الأولويات']].map(([id,label])=>
   '<button type="button" id="planTab'+id+'" role="tab" data-plan="'+id+'" aria-controls="planContent" aria-selected="'+(idx===id)+'" tabindex="'+(idx===id?'0':'-1')+'">'+label+'</button>'
  ).join('')+'</div>';
}
function bindPlanning(idx){
 const bar=$('.ns-planning');
 function show(id){
  if(idx!==id)switchPage(id);
  $('#planTab'+id)?.focus({preventScroll:true});
 }
 bar.onclick=e=>{const b=e.target.closest('[data-plan]');if(b)show(+b.dataset.plan)};
 bar.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  show(e.key==='Home'?3:e.key==='End'?5:idx===3?5:3);
 };
}
function render(reset=false){
 if(reset||state.tab!==4)document.body.classList.remove('ns-meeting');
 if(!isOpen)return;
 const idx=state.tab,filtered=idx<2,v=idx===4?latest():view();
 $('#tabs').innerHTML=navMarkup(idx);
 const period=`${v.title}${v.p.ids.length?' · مقارنة بنفس الفترة من '+(v.y-1):''}`;
 const subtitle=filtered||idx===4?period:'';
 const planning=idx===3||idx===5;
 const title=idx===2&&desk?'ذكاء السوق وتخطيط الإنتاج':planning?'التخطيط':idx===14?'المواقع والخرائط':idx===1?'الأداء المالي حسب الموقع':tabs[idx];
 document.title=(planning?tabs[idx]+' · ':'')+title+' | مشاتل النسيم';
 const print=`<button id="getPdf" class="pdf-button" title="تقرير الاجتماع" aria-label="تصدير تقرير الاجتماع بصيغة PDF">${ic('doc')} تقرير PDF</button>`;
 const homeTools=idx===4?`<div class="ns-overview-actions"><button type="button" class="pdf-button" id="nsPresent" aria-pressed="false">${glyph('Users')}<span>عرض الاجتماع</span></button>${print}</div>`:print;
 const top=planning?`<div class="row pagehead ns-planning-head"><h1>التخطيط</h1>${planningTabs(idx)}${idx===5?print:''}</div>`:(idx===14||idx===15)&&desk?'':`<div class="row pagehead${idx===4?' with-pdf':''}"><div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</div>${filtered?filters(v):idx===4?homeTools:idx===6&&desk?countActions11():''}</div>`;
 let html;
 if(idx===4)html=summaryPage();
 if(idx===0)html=detailedFinance(v);
 if(idx===1)html=sitePanels(v);
 if(idx===2)html=desk?
  '<section id="nsProduction" aria-label="توصيات الإنتاج"><p role="status">جار تجهيز خطة الإنتاج…</p></section>'+
  '<details class="panel fold s6-fold" id="marketArchive"><summary>'+ic('globe')+'أرقام من السوق'+ic('down')+'</summary><div class="layout">'+data.market+'</div></details>':data.market;
 if(idx===3)html=swot();
 if(idx===5)html=workList();
 if(idx===6)html=(desk?farmRoot11():'')+stockPage();
 if(idx===7)html=teamPage();
 if(idx===8)html=reviewPage();
 if([9,11,12,13,14,15].includes(idx))html=getDeskPanel7();
 detach7();
 $('#main').innerHTML=locationViews(idx)+top+'<div id="actionStatus" class="sub" role="status"></div><div class="layout">'+html+'</div>';
 $('#main').dataset.view=idx;bindSections(idx,v);
 if(planning){
  const panel=$('#main .layout');
  panel.id='planContent';panel.setAttribute('role','tabpanel');
  panel.setAttribute('aria-labelledby','planTab'+idx);
  bindPlanning(idx);
 }
 if(idx===0){draw(v);bindSeason(v)}
 if(idx===4){bindFinanceStory(v);bindOverviewMode()}
 if(idx===4)band11();
 if(idx===1)tagCells();
 if(idx===2&&desk)bindProduction11();
 if(idx===3)swEvents();
 if(idx===6)bindStock();
 if(idx===6&&desk)bindFarm11();
 if(idx===7)bindTeam();
 if(idx===8)bindAudit();
 if([9,11,12,13,14,15].includes(idx))bindDesk7(idx);
 if($('#getPdf'))$('#getPdf').onclick=exportMeeting;
 workspace?.page(idx,reset);
 window.NaseemTables?.mount($('#main'));
 if(reset){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
}
$('#app').addEventListener('change',e=>{
 const key=e.target.dataset.key;
 if(!['scope','yr','range'].includes(key))return;
 const value=e.target.value;
 state[key]=key==='yr'?Number(value):value;
 if(key==='scope'&&!active(group(value),state.yr).length)state.yr=2026;
 render();$('select[data-key="'+key+'"]').focus({preventScroll:true});
});
$('#app').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.tab!=null){switchPage(Number(d.tab))}
 else if(d.summary){
  switchPage(d.summary==='all'?0:1,()=>{state.scope=d.summary;state.range='auto';state.yr=2026});
 }
 else if(d.area){
  all('[data-zone]').forEach(node=>node.hidden=d.area!=='all'&&node.dataset.zone!==d.area);
  activate('[data-area]',el);
 }
 else if(d.fx){
  all('[data-currency]').forEach(node=>node.hidden=node.dataset.currency!==d.fx);
  activate('[data-fx]',el);
 }
 else if(d.unit!=null){switchPage(1,()=>{state.scope=d.unit})}
 else if(d.set){state[d.set]=d.v;render();$('button[data-set="'+d.set+'"][data-v="'+d.v+'"]')?.focus({preventScroll:true})}
});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(isOpen&&state.tab===0)draw(view())},100)});


function charts(v){
 const multi=v.c.ids.length>1;
 const opts=[['flow','الحركة'],['s','المبيعات'],['e','المصروفات'],['f','الفائض']];
 const rows=multi?v.rows.map(t=>({name:nice(t.i),s:t.c.s,i:t.i})):v.ms.map(t=>({name:t.label,s:t.c.s}));
 rows.sort((a,b)=>(b.s??-1)-(a.s??-1));
 const drawRows=rows.filter(r=>r.s!=null),total=v.c.s;
 const chunks=drawRows.length>7?[...drawRows.slice(0,6),{s:drawRows.slice(6).reduce((a,t)=>a+t.s,0),name:'بقية الأشهر'}]:rows.slice(0,7);
 let offset=0;
 const ring=chunks.map((t,i)=>{
   if(!total||!t.s)return '';
   const n=t.s/total*100;
   const seg=`<circle ${multi?'data-s6-slice="'+i+'"':''} cx="100" cy="100" r="79" fill="none" stroke="${palette[i]}" stroke-width="27" pathLength="100" stroke-dasharray="${Math.max(n-Math.min(.52,n*.12),0)} 100" stroke-dashoffset="${-offset}"/>`;
   offset+=n;return seg;
 }).join('');
 const legend=chunks.map((t,i)=>{
  let row=`<i class="dot" style="background:${palette[i]}"></i><span>${t.name}</span><b>${t.s!=null&&total?percent(t.s/total*100,1):'—'}</b>`;
  return multi?`<button class="portion" data-unit="${t.i}" title="${site(t.i)}">${row}</button>`:`<div class="portion">${row}</div>`;
 }).join('');
 return `<div class="plots">
 <section class="panel times">
 <div class="row chart-head"><h2>${v.a===v.b?'مقارنة الشهر':'الأداء الشهري'}</h2>${segments('chart',opts)}</div>
 <div class="legend" id="chartlegend"></div>
 <div class="area" id="plot"></div>
 </section>
 <section class="panel split"><h2>توزيع المبيعات</h2>
 <div class="share"><div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="79" fill="none" stroke="#edf2ee" stroke-width="26"/><g transform="rotate(-90 100 100)">${ring}</g></svg>
 <div>${total?`<b>${percent(rows[0].s/total*100,1)}</b><small>${rows[0].name}</small>`:total==null?'غير مسجل':'لا مبيعات'}</div></div>
 <div class="portions">${legend}</div></div>
 </section></div>`;
}
function draw(v){
 const target=$('#plot');if(!target)return;
 const flow=state.chart==='flow',key=flow?'s':state.chart;
 let seq=v.ms;
 const name=indicators[key][0],prev=v.p.ids.length>0;
 let lines=[{tag:flow?'المبيعات':name+' '+v.y,arr:seq.map(t=>t.c[key]),color:'#008653'}];
 if(flow||prev)lines.push({tag:flow?'المصروفات':name+' '+(v.y-1),arr:seq.map(t=>flow?t.c.e:t.p[key]),color:'#bb8a43'});
 $('#chartlegend').innerHTML=lines.map(l=>`<span><i class="dot" style="background:${l.color}"></i>${l.tag}</span>`).join('')+`<small>بالريال السعودي</small>`;
 if(seq.length===1){
  target.innerHTML=`<div class="single">${lines.map(l=>`<div class="row"><span>${l.tag}</span><b class="${l.arr[0]<0?'bad':''}">${money(l.arr[0])}</b></div><div class="track"><i style="width:${Math.abs(l.arr[0]||0)/Math.max(1,...lines.map(d=>Math.abs(d.arr[0]||0)))*100}%;background:${l.arr[0]<0?'var(--red)':l.color}"></i></div>`).join('')}<p class="sub">${seq[0].label} ${v.y} · الفائض المسجل ${money(seq[0].c.f)}</p></div>`;
  return;
 }
 const W=Math.floor(target.getBoundingClientRect().width),H=Math.floor(target.getBoundingClientRect().height);
 const amounts=lines.flatMap(t=>t.arr).filter(a=>a!=null);
 if(!amounts.length){target.innerHTML='<p class="empty">لا توجد مبيعات مسجلة لهذه الفترة.</p>';return}
 const mn=Math.min(0,...amounts),mx=Math.max(0,...amounts);
 const rough=(mx-mn||5)/4,exp=10**Math.floor(Math.log10(rough)),step=[1,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*exp>=rough)*exp;
 const lo=Math.floor(mn/step)*step,hi=Math.ceil(mx/step)*step||(mn===0?step*4:0);
 const left=54,right=22,base=H-36,top=14;
 const X=i=>left+(W-left-right)*i/(seq.length-1);
 const Y=n=>top+(hi-n)/(hi-lo)*(base-top);
 const short=n=>{const u=Math.abs(n);return u>=1000000?+(n/1e6).toFixed(2)+'م':u>=1000?+(n/1000).toFixed(1)+'ألف':num(n)};
 let grid='',defs='',areas='',paths='',dots='',axis='',hits='';
 for(let tick=lo;tick<=hi+step/100;tick+=step){
  grid+=`<line x1="${left}" y1="${Y(tick)}" x2="${W-right}" y2="${Y(tick)}" stroke="${tick===0?'#ccd8d1':'#dbe5de'}" stroke-dasharray="${tick===0?'0':'4 5'}"/><text x="${left-8}" y="${Y(tick)+4}" text-anchor="end" direction="ltr" class="axisnum">${short(tick)}</text>`;
 }
 lines.forEach(({arr,color},j)=>{
  defs+=`<linearGradient id="tone${j}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".16"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient>`;
  let d='',from=0;
  arr.forEach((n,i)=>{
   if(n==null)return;
   const x=X(i),y=Y(n);
   if(!d){d='M'+x+' '+y;from=x}
   else d+=' L'+x+' '+y;
   dots+=`<circle cx="${x}" cy="${y}" r="${W<480?3:4}" fill="white" stroke-width="2.2" stroke="${color}"/>`;
   if(arr[i+1]==null){
    areas+=`<path d="${d} L${x} ${Y(0)} L${from} ${Y(0)} Z" fill="url(#tone${j})"/>`;
    paths+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`;
    d='';
   }
  });
 });
 const space=X(1)-X(0);
 seq.forEach((t,i)=>{
  if(space>=44||i%2===0&&i!==seq.length-2||i===seq.length-1)axis+=`<text x="${X(i)}" y="${H-10}" direction="rtl" text-anchor="middle">${t.label}</text>`;
  const alt=t.label+' '+lines.map(l=>l.tag+' '+amount(l.arr[i])).join('، ');
  hits+=`<rect class="hit" data-n="${i}" tabindex="0" aria-label="${alt}" fill="transparent" x="${X(i)-space/2}" y="0" width="${space}" height="${H}"/>`;
 });
 target.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" dir="ltr" aria-label="حركة الأشهر بالريال السعودي"><defs>${defs}</defs>${grid+areas+paths+dots+axis}<line id="guide" y1="5" y2="${base}" stroke="#6c9581" stroke-dasharray="3 4" opacity="0"/>${hits}</svg><div id="tip" hidden></div>`;
 const tip=$('#tip'),guide=$('#guide');
 function show(i){
  guide.setAttribute('x1',X(i));guide.setAttribute('x2',X(i));guide.setAttribute('opacity',1);
  tip.hidden=false;
  tip.innerHTML=`<strong>${seq[i].label} ${v.y}</strong>`+lines.map(l=>`<div class="row"><span>${l.tag}</span>${val(l.arr[i])}</div>`).join('')+(flow?`<div class="row"><span>الفائض</span>${val(seq[i].c.f)}</div>`:'');
  tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,X(i)>W/2?X(i)-tip.offsetWidth-10:X(i)+10))+'px';
 }
 const hide=()=>{tip.hidden=true;guide.setAttribute('opacity',0)};
 all('.hit').forEach(h=>{h.onfocus=h.onpointerenter=h.onclick=()=>show(+h.dataset.n);h.onblur=hide});
 target.onpointerleave=e=>{if(e.pointerType==='mouse')hide()};
}
function cols(row){
 return `<td>${val(row.s)}${row.blank&&row.s!=null?' *':''}</td><td>${val(row.e)}</td><td class="strong ${row.f<0?'bad':'good'}">${val(row.f)}</td><td>${percent(row.r)}</td>`;
}
const headers='<th>المبيعات</th><th>المصروفات</th><th>الفائض</th><th>الهامش</th>';
function siteTable(v){
 const {p,c,y}=v,k=state.rank,detail=v.rows.length===1;
 const sorted=[...v.rows].sort((a,b)=>(b.c[k]??-Infinity)-(a.c[k]??-Infinity));
 const rows=sorted.map(t=>`<tr><th>${detail?site(t.i):`<button data-unit="${t.i}">${site(t.i)} ↙</button>`}</th>${cols(t.c)}<td>${val(t.p.s)}</td><td>${delta(change(t.c.s,t.p.s))}</td></tr>`).join('');
 const foot=`<tr><th>المجموع</th>${cols(c)}<td>${val(p.s)}</td><td>${delta(change(c.s,p.s))}</td></tr>`;
 return `<section class="panel"><div class="row chart-head"><div><h2>${detail?site(v.rows[0].i)+(seasonBuilding(data.units[v.rows[0].i].name)?' · تحت الإنشاء':''):'مقارنة المواقع'}</h2><p class="sub">${v.title} · بالريال السعودي</p></div>
 ${detail?'<button class="action" data-unit="all">كل المواقع '+ic('arr')+'</button>':''}</div>
 <div class="scroll"><table class="report"><thead><tr><th>الموقع</th>${headers}<th>مبيعات ${y-1}</th><th>نمو المبيعات</th></tr></thead><tbody>${rows}</tbody>${detail?'':'<tfoot>'+foot+'</tfoot>'}</table></div>${c.blank?'<p class="sub">* المبيعات المسجلة فقط. تشير الشرطة إلى بيانات غير متاحة.</p>':''}</section>`;
}
function bridge(v){
 const {c,p,matched,y,a,b}=v;
 if(!p.ids.length||[c.s,c.e,p.s,p.e,c.f,p.f].some(n=>n==null))return '';
 const d=c.f-p.f;
 const same=sum(matched,y,a,b);
 const moves=v.rows.map(t=>({i:t.i,n:t.c.f-(t.p.f||0),added:t.p.f==null})).sort((a,b)=>b.n-a.n);
 const peak=Math.max(...moves.map(z=>Math.abs(z.n)),1);
 return `<section class="panel"><div class="row"><h2>تغير الفائض</h2><strong class="${d<0?'bad':'good'}">${money(d)}</strong></div>${varianceGraphic(v)}
 ${moves.length>1?`<h3>أثر كل موقع</h3><div class="hrows">${moves.map(t=>`<button type="button" data-unit="${t.i}" class="move"><span>${nice(t.i)}${t.added?' *':''}</span><div class="axisbar"><i style="width:${Math.abs(t.n)/peak*50}%" class="${t.n<0?'loss':''}"></i></div><strong class="${t.n<0?'bad':'good'}">${money(t.n)}</strong></button>`).join('')}</div>`:''}
 ${matched.length<c.ids.length?`<details class="s6-range"><summary>* موقع جديد في التقرير · مقارنة المواقع المشتركة</summary>يشمل الفرق كامل فائض الموقع المضاف أو عجزه. للمواقع المشتركة، بلغت المبيعات ${money(same.s)} ${delta(change(same.s,p.s))} والفائض ${money(same.f)} ${delta(change(same.f,p.f))}.</details>`:''}</section>`;
}
function monthly(v){
 const rows=v.ms.map(t=>`<tr><th>${t.label}</th>${cols(t.c)}<td>${val(t.p.f)}</td><td>${val(diff(t.c.f,t.p.f))}</td></tr>`).join('');
 return `<details class="panel fold"><summary>التفاصيل الشهرية</summary><p class="sub">${place(state.scope)} · ${v.title} · المبالغ بالريال السعودي</p><div class="scroll"><table class="report"><thead><tr><th>الشهر</th>${headers}<th>فائض ${v.y-1}</th><th>فرق الفائض</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><th>المجموع</th>${cols(v.c)}<td>${val(v.p.f)}</td><td>${val(diff(v.c.f,v.p.f))}</td></tr></tfoot></table></div>${v.c.blank?'<p class="sub">* مجموع المبيعات المتاحة. حسب الفائض على أساس المصروفات المسجلة حتى عند غياب المبيعات.</p>':''}</details>`;
}

// Monthly recorded figures. The full resolution amounts live in the detail panel.
function financeStory(v) {
 if (!v.ms.length) return '';
 return `<section class="panel fs-story" id="financeStory" aria-labelledby="fs-title">
  <div class="fs-body">
   <div class="fs-top">
    <div class="fs-name"><span aria-hidden="true">${glyph('ChartNoAxesCombined')}</span><h2 id="fs-title">الأداء الشهري</h2></div>
    <div class="fs-modes" role="group" aria-label="الرسم المالي">
     <button type="button" data-fs-mode="flow" aria-pressed="true">المبيعات والمصروفات</button>
     <button type="button" data-fs-mode="compare" aria-pressed="false">مقارنة الفائض</button>
    </div>
   </div>
   <div class="fs-key" id="fs-key"></div>
   <div class="fs-graph" role="slider" aria-label="شهر التقرير" aria-orientation="horizontal" aria-valuemin="${v.a+1}" aria-valuemax="${v.b+1}" tabindex="0" dir="ltr"></div>
  </div>
  <div class="fs-month">
   <div class="fs-nav">
    <button type="button" data-fs-step="-1" aria-label="الشهر السابق">${glyph('ChevronLeft')}</button>
    <h3><span aria-hidden="true">${glyph('CalendarDays')}</span><span id="fs-date"></span></h3>
    <button type="button" data-fs-step="1" aria-label="الشهر التالي">${glyph('ChevronRight')}</button>
   </div>
   <div class="fs-values" aria-live="polite" aria-atomic="true"></div>
  </div>
 </section>`;
}

function bindFinanceStory(v) {
 const root=document.getElementById('financeStory');
 if(!root||!v.ms.length)return;
 const el=sel=>root.querySelector(sel), plot=el('.fs-graph'), detail=el('.fs-values');
 const modes=root.querySelectorAll('[data-fs-mode]'), steps=root.querySelectorAll('[data-fs-step]');
 const known=Number.isFinite, n=v.ms.length;
 // A missing side is different from a recorded zero. Never complete the missing side with zero.
 const record=(x,year,m)=>{
  const s=known(x?.s)?x.s:null, e=known(x?.e)?x.e:null;
  const f=(s!=null&&e!=null&&known(x.f))?x.f:null;
  const missingExpense=(x?.ids||[]).some(i=>{
   const series=data?.units?.[i]?.years?.[year];
   return !!series&&series[m]?.[1]==null;
  });
  return {s,e,f,r:known(x?.r)?x.r:null,partial:(s!=null||e!=null)&&(!!x?.blank||missingExpense||s==null||e==null)};
 };
 const series=v.ms.map((row,i)=>({
  label:row.label, c:record(row.c,v.y,i+v.a), p:record(row.p,v.y-1,i+v.a)
 }));
 let index=n-1, compare=false, metric='f', start=0, pitch=1, drag=null;
 // The overview and its chart share the exact same months, nulls and comparisons.
 // Keep this adapter local to the rendered chart, including when signing out.
 root.periodView={
  get index(){return index}, count:n,
  select(i){if(Number.isInteger(i))display(i)},
  read(monthly){
   const {c,p,label}=series[index];
   return {title:label+' '+v.y,year:v.y,partial:c.partial||p.partial,
    metrics:summaryMetrics(monthly?{c,p,ms:v.ms}:v,monthly?index:null)};
  }
 };
 const phrase=value=>value==null?'غير مسجل':amount(value)+' ريال';
 const show=value=>value==null?'<span class="fs-missing">غير مسجل</span>':money(value);
 const tag=f=>f==null?'النتيجة':f<0?'العجز':f===0?'التعادل':'الفائض';
 const pointLabel=i=>{
  const {label,c,p}=series[i];
  if(compare) {
   const shown=n=>n==null?'غير مسجل':metric==='r'?num(n,2)+'%':phrase(n);
   return label+'، '+indicators[metric][0]+' '+v.y+'، '+shown(c[metric])+'، '+(v.y-1)+'، '+shown(p[metric])+(c.partial||p.partial?'، بيانات جزئية':'');
  }
  return label+' '+v.y+'، المبيعات '+phrase(c.s)+'، المصروفات '+phrase(c.e)+'، '+tag(c.f)+' '+phrase(c.f==null?null:Math.abs(c.f))+
   '، '+tag(p.f)+' '+(v.y-1)+' '+phrase(p.f==null?null:Math.abs(p.f))+(c.partial||p.partial?'، بيانات جزئية':'');
 };
 function display(i,force=false){
  i=Math.max(0,Math.min(n-1,i));
  if(i===index&&!force)return;
  index=i;
  const {label,c,p}=series[i];
  for(const cell of plot.querySelectorAll('[data-fs-i]'))cell.classList.toggle('is-selected',+cell.dataset.fsI===i);
  const captions=plot.querySelectorAll('.fs-caption');
  if(captions[i]){
   const selected=+captions[i].dataset.center;
   const half=+captions[i].dataset.half;
   for(const cap of captions)cap.classList.toggle('fs-suppressed',cap!==captions[i]&&Math.abs(+cap.dataset.center-selected)<half+ +cap.dataset.half+2);
  }
  plot.setAttribute('aria-valuenow',String(i+v.a+1));
  plot.setAttribute('aria-valuetext',pointLabel(i));
  for(const b of steps)b.disabled=i+Number(b.dataset.fsStep)<0||i+Number(b.dataset.fsStep)>=n;
  const date=label+' '+v.y+' فقط';
  el('#fs-date').textContent=date;
  const d=c.f!=null&&p.f!=null?c.f-p.f:null;
  const change=d==null?'':d===0?'<div class="fs-trend">لم تتغير النتيجة عن '+(v.y-1)+'</div>':
    `<div class="fs-trend ${d<0?'is-down':'is-up'}"><b>${glyph(d<0?'TrendingDown':'TrendingUp')}${money(Math.abs(d))}</b><span>${d<0?'تراجع':'تحسن'} عن ${label} ${v.y-1}</span></div>`;
  const row=(key,val,tone)=>`<div class="fs-number"><dt class="${tone}">${key}</dt><dd>${show(val)}</dd></div>`;
  const partial=[c.partial?v.y:null,p.partial?v.y-1:null].filter(known);
  if(compare){
   const now=c[metric],prev=p[metric],dx=diff(now,prev),good=metric==='e'?dx<=0:dx>=0;
   const valText=x=>metricDisplay(metric,x);
   const movement=dx==null?'غير متاح':metric==='r'?bi(num(Math.abs(dx),2))+' نقطة':money(Math.abs(dx));
   const tagName=indicators[metric][0];
   detail.innerHTML=`<div class="fs-total${now<0?' fs-loss':''}"><span>${tagName}</span><strong>${valText(now)}</strong>
    <div class="fs-trend ${good?'is-up':'is-down'}"><b>${dx?glyph(dx<0?'TrendingDown':'TrendingUp'):''}${movement}</b><span>${dx==null?'':dx>0?'ارتفاع':dx<0?'انخفاض':'دون تغير'}</span></div></div>
    <dl><div class="fs-number"><dt class="fs-past">${label} ${v.y-1}</dt><dd>${valText(prev)}</dd></div>
    ${metric!=='r'&&prev>0?`<div class="fs-number"><dt>التغير</dt><dd>${delta((now==null?null:(now/prev-1)*100),metric==='e')}</dd></div>`:''}
    <div class="fs-number"><dt>${metric==='r'?'الفائض':'الهامش'}</dt><dd>${metric==='r'?money(c.f):percent(c.r)}</dd></div></dl>
    ${partial.length?'<small class="fs-partial">بيانات جزئية في '+label+' '+partial.join(' و')+'</small>':''}`;
   return;
  }
  detail.innerHTML=`<div class="fs-total${c.f<0?' fs-loss':''}"><span>${c.f==null?'النتيجة':c.f===0?'تعادل':tag(c.f)+' المسجل'}</span><strong>${c.f==null?'غير متاح':money(Math.abs(c.f))}</strong>${change}</div>
    <dl>${row('المبيعات',c.s,'fs-sold')}${row('المصروفات',c.e,'fs-cost')}${row(tag(p.f)+' '+(v.y-1),p.f==null?null:Math.abs(p.f),'fs-past')}</dl>
    ${partial.length?'<small class="fs-partial">بيانات جزئية في '+label+' '+partial.join(' و')+'</small>':''}`;
 }
 function drawStory(){
  const bounds=plot.getBoundingClientRect(), W=Math.max(176,Math.floor(bounds.width)), H=Math.max(150,Math.floor(bounds.height));
  const small=W<450, labelSize=small?11:13, top=13, base=H-36;
  const values=series.flatMap(t=>compare?[t.c[metric],t.p[metric]]:[t.c.s,t.c.e]).filter(known);
  const min=Math.min(0,...values),max=Math.max(0,...values), peak=Math.max(-min,max);
  const divisor=peak>=10000?1000:1;
  const scale=d3.scaleLinear().domain(peak?[min,max]:[-1,1]).nice(4).range([base,top]);
  const ticks=peak?scale.ticks(4):[0];
  const units=ticks.map(x=>x/divisor);
  const decimals=units.some(x=>!Number.isInteger(x))?Math.min(6,Math.max(1,-Math.floor(Math.log10(Math.abs(units[1]-units[0])||1)))):0;
  const labels=units.map(x=>num(x,decimals));
  const left=10+Math.max(...labels.map(t=>t.length))*(small?6.3:7.2),right=W-6;
  const width=right-left;
  start=left; pitch=width/n;
  const x=i=>start+pitch*(i+.5), zero=scale(0);
  const legend=(key,text)=>'<span class="fs-led fs-'+key+'">'+text+'</span>';
  const over=series.some(t=>t.c.f!=null&&t.c.f<0);
  el('#fs-key').innerHTML=(compare?
    legend('current',indicators[metric][0]+' '+v.y)+legend('past',String(v.y-1)):
    legend('sold','المبيعات')+legend('cost','المصروفات')+(over?legend('short','العجز'):''))+
    '<small>'+(compare&&metric==='r'?'%':divisor===1000?'ألف ريال':'ريال')+'</small>';
  if(!values.length){
   plot.innerHTML='<div class="fs-numbers-empty" dir="rtl">لا تتوفر أرقام لهذه الفترة.</div>';
   display(index,true);return;
  }
  const grid=ticks.map((tick,i)=>`<line x1="${left}" y1="${scale(tick)}" x2="${right}" y2="${scale(tick)}" class="${tick?'fs-grid':'fs-origin'}"/><text x="${left-7}" y="${scale(tick)+4}" text-anchor="end" class="fs-axis" direction="ltr">${labels[i]}</text>`).join('');
  const dots=[],background=[],bars=[],markers=[];
  const band=Math.min(pitch*.9,74);
  function bar(cx,value,w,cls){
   if(!known(value))return '';
   const end=scale(value), above=value>=0, h=Math.abs(zero-end), l=cx-w/2;
   if(value===0)return `<line class="${cls} fs-zero" x1="${l}" x2="${l+w}" y1="${zero}" y2="${zero}"/>`;
   const r=Math.min(4,w/3,h/2);
   // Round only the terminal corners, so positive and negative bars meet the same origin.
   const sign=above?1:-1,shape=`M${l},${zero}V${end+sign*r}q0,${-sign*r} ${r},${-sign*r}h${w-2*r}q${r},0 ${r},${sign*r}V${zero}Z`;
   return `<path d="${shape}" class="${cls}"/>`;
  }
  const skip=Math.ceil((small?49:58)/pitch);
  series.forEach(({label,c,p},i)=>{
   const cx=x(i),w=Math.min(37,pitch*.53),pair=Math.min(18,pitch*.33),gap=Math.min(4,pitch*.07);
   background.push(`<g class="fs-hover" data-fs-i="${i}"><rect x="${cx-band/2}" y="2" width="${band}" height="${base+5}" rx="8"/><line x1="${cx}" y1="${top}" x2="${cx}" y2="${base}"/></g>`);
   if(compare){
    bars.push(`<g data-fs-i="${i}">${bar(cx-(pair+gap)/2,p[metric],pair,'fs-col-past')}${bar(cx+(pair+gap)/2,c[metric],pair,c[metric]<0?'fs-col-loss':'fs-col-now')}</g>`);
   }else{
    bars.push(`<g data-fs-i="${i}">${bar(cx,c.e,w,'fs-col-cost')}</g>`);
    if(c.f!=null&&c.f<0){
     const high=scale(c.e),low=scale(c.s);
     bars.push(`<rect x="${cx-w/2}" y="${high}" width="${w}" height="${Math.max(0,low-high)}" rx="2" fill="url(#fs-hatch)"/>`);
    }
    if(c.s!=null)dots.push(`<g class="fs-point" data-fs-i="${i}" transform="translate(${cx},${scale(c.s)})"><circle class="fs-aura" r="11"/><circle class="fs-core" r="${small?3.3:4}"/></g>`);
   }
   const fixed=i===0||i===n-1||i%skip===0&&(n-1-i)*pitch>=(small?65:77);
   const textWidth=Math.max(40,label.length*labelSize*.68+14);
   const pos=Math.min(W-textWidth/2-1,Math.max(textWidth/2+1,cx));
   markers.push(`<g class="fs-caption${fixed?' fs-fixed':''}" data-fs-i="${i}" data-center="${pos}" data-half="${textWidth/2}" transform="translate(${pos} ${H-14})"><rect x="${-textWidth/2}" y="-13" width="${textWidth}" height="26" rx="8"/><text x="0" y="4" direction="rtl" text-anchor="middle">${label}</text></g>`);
  });
  const sales=compare?'':d3.line().defined(t=>t.c.s!=null).x((t,i)=>x(i)).y(t=>scale(t.c.s)).curve(d3.curveMonotoneX)(series);
  plot.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" aria-hidden="true" focusable="false">
   <defs>
    <pattern id="fs-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="5" height="5" fill="#f0c1b8"/><path d="M0 0V5" stroke="#ae443a" stroke-width="2.8"/></pattern>
    <linearGradient id="fs-expense" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#cf9b51"/><stop offset="1" stop-color="#e6c388"/></linearGradient>
   </defs>
   ${background.join('')}${grid}${bars.join('')}${sales?'<path class="fs-sales" d="'+sales+'"/>':''}${dots.join('')}${markers.join('')}
  </svg>`;
  display(index,true);
 }
 function choose(e){
  const r=plot.getBoundingClientRect();
  if(r.width) display(Math.floor((e.clientX-r.left-start)/pitch));
 }
 plot.addEventListener('pointerdown',e=>{
  if(e.button!==0||e.isPrimary===false)return;
  drag=e.pointerId;plot.setPointerCapture?.(drag);choose(e);
 });
 plot.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||drag===e.pointerId)choose(e)});
 for(const kind of ['pointerup','pointercancel','lostpointercapture'])plot.addEventListener(kind,()=>{drag=null});
 plot.addEventListener('keydown',e=>{
  const moves={ArrowLeft:index-1,ArrowDown:index-1,ArrowUp:index+1,ArrowRight:index+1,Home:0,End:n-1};
  if(Object.hasOwn(moves,e.key)){e.preventDefault();display(moves[e.key])}
 });
 for(const b of steps)b.onclick=()=>display(index+Number(b.dataset.fsStep));
 const cards=all('[data-s6]');
 function pickMetric(k){
  compare=!!k;
  metric=k||'f';
  for(const b of modes)b.setAttribute('aria-pressed',String((b.dataset.fsMode==='compare')===compare));
  for(const b of cards)b.setAttribute('aria-pressed',String(b.dataset.s6===k));
  el('[data-fs-mode="compare"]').textContent='مقارنة '+(metric==='f'?'الفائض':metric==='r'?'الهامش':indicators[metric][0]);
  drawStory();
 }
 for(const b of modes)b.onclick=()=>pickMetric(b.dataset.fsMode==='compare'?metric:'');
 for(const b of cards)b.onclick=()=>pickMetric(compare&&metric===b.dataset.s6?'':b.dataset.s6);
 for(const b of all('[data-s6-driver]'))b.onclick=()=>{pickMetric(b.dataset.s6Driver);root.scrollIntoView({block:'center'})};
 root.addEventListener('fs-resize',drawStory);
 drawStory();
}
// A single page listener, with no reference to the authenticated payload after logout.
window.addEventListener('resize',()=>document.getElementById('financeStory')?.dispatchEvent(new Event('fs-resize')));

// Both views share the same pool of search matches. The ring follows the selected category;
// the ranked bars follow the selected level. Case numbers always come from auditList().
const auditTones=[
 {key:'high',label:'يحتاج تأكيدا',icon:'CircleAlert'},
 {key:'check',label:'للمراجعة',icon:'SearchCheck'},
 {key:'info',label:'للتوضيح',icon:'Info'}
];
const auditSymbols={stock:'Sprout',pay:'Wallet',papers:'ContactRound',finance:'ChartNoAxesCombined'};
function auditBadge(n){
 const t=auditTones.find(t=>t.key===n.level);
 return '<span class="dchip av-chip" data-tone="'+t.key+'" title="'+t.label+'">'+glyph(t.icon)+safe(n.kind||t.label)+'</span>';
}
function auditStory(a){
 const totals=Object.keys(auditSymbols).map(id=>({id,n:a.filter(x=>x.group===id).length})).sort((a,b)=>b.n-a.n);
 return '<div class="av-story" data-level="all" data-lane="all">'+
 '<div class="av-overview"><div class="av-dial">'+
 '<svg viewBox="-86 -86 172 172" aria-hidden="true"><circle r="68" fill="none" stroke="#edf2ed" stroke-width="22"></circle>'+
 auditTones.map(t=>'<path data-arc="'+t.key+'" data-tone="'+t.key+'"></path>').join('')+
 '</svg><div class="av-center" aria-hidden="true"><strong>'+num(a.length)+'</strong><span>ملاحظة</span></div></div>'+
 '<div class="av-levels" role="group" aria-label="تصفية حسب الأولوية">'+auditTones.map(t=>
 '<button type="button" aria-pressed="false" aria-controls="auditEntries" data-level-btn="'+t.key+'" data-tone="'+t.key+'"><span class="av-icon">'+glyph(t.icon)+'</span><span>'+t.label+'</span><bdi dir="ltr"></bdi></button>').join('')+'</div></div>'+
 '<div class="av-groups" role="group" aria-label="تصفية حسب القسم">'+totals.map(g=>
 '<button type="button" data-cat="'+g.id+'" aria-pressed="'+(g.id===reviewGroup)+'" aria-controls="auditEntries"><span class="av-icon">'+glyph(auditSymbols[g.id])+'</span><span>'+safe(auditLabels[g.id])+'</span>'+
 '<span class="av-rail" aria-hidden="true">'+auditTones.map(t=>'<i data-tone="'+t.key+'"></i>').join('')+'</span><bdi dir="ltr">'+num(g.n)+'</bdi></button>').join('')+'</div>'+
 '</div>';
}
function applyAuditStory(pool){
 const root=$('.av-story');
 if(!root)return pool.filter(n=>reviewGroup==='all'||n.group===reviewGroup);
 const selected=root.dataset.level;
 const matchCat=n=>reviewGroup==='all'||n.group===reviewGroup;
 const matchLevel=n=>selected==='all'||n.level===selected;
 const lane=root.dataset.lane;
 const candidates=pool.filter(n=>matchCat(n)&&matchLevel(n));
 for(const btn of all('[data-av-lane]')){
  const id=btn.dataset.avLane,active=id===lane;
  const total=id==='all'?candidates.length:candidates.filter(n=>n.lane===id).length;
  btn.querySelector('bdi').textContent=num(total);
  btn.disabled=!active&&id!=='all'&&!total;
  btn.setAttribute('aria-pressed',String(active));
 }
 const groupPool=lane==='all'?pool:pool.filter(n=>n.lane===lane);
 const region=groupPool.filter(matchCat),scope=groupPool.filter(matchLevel),result=region.filter(matchLevel);
 const levels=auditTones.map(t=>({...t,n:region.filter(n=>n.level===t.key).length}));
 const arc=d3.arc().innerRadius(57).outerRadius(79).cornerRadius(4);
 const chart=d3.pie().sort(null).value(d=>d.n).padAngle(.045)(levels);
 for(const slice of chart){
  const t=slice.data;
  const path=root.querySelector('[data-arc="'+t.key+'"]'),btn=root.querySelector('[data-level-btn="'+t.key+'"]');
  path.setAttribute('d',t.n?arc(slice):'');
  path.classList.toggle('av-faint',selected!=='all'&&selected!==t.key);
  btn.setAttribute('aria-pressed',String(selected===t.key));
  btn.querySelector('bdi').textContent=num(t.n);
  btn.disabled=!t.n&&selected!==t.key;
 }
 const groups=Array.from(root.querySelectorAll('[data-cat]')).map(btn=>({btn,rows:scope.filter(n=>n.group===btn.dataset.cat)}));
 const scale=d3.scaleLinear().domain([0,Math.max(1,...groups.map(g=>g.rows.length))]).range([0,100]);
 for(const {btn,rows} of groups){
  const active=reviewGroup===btn.dataset.cat;
  btn.setAttribute('aria-pressed',String(active));
  btn.disabled=!active&&!rows.length;
  btn.querySelector('bdi').textContent=num(rows.length);
  const summary=[];
  for(const t of auditTones){
   const count=rows.filter(x=>x.level===t.key).length;
   const piece=btn.querySelector('[data-tone="'+t.key+'"]');
   piece.style.width=scale(count)+'%';
   if(count)summary.push(t.label+' '+num(count));
  }
  const label=auditLabels[btn.dataset.cat]+' '+num(rows.length);
  btn.title=summary.join(' · ');
  btn.setAttribute('aria-label',label+(summary.length?'، '+summary.join('، '):''));
 }
 root.querySelector('.av-center strong').textContent=num(result.length);
 root.querySelector('.av-center span').textContent=selected==='all'?'ملاحظة':auditTones.find(x=>x.key===selected).label;
 const reset=$('#avReset');
 if(reset)reset.disabled=lane==='all'&&reviewGroup==='all'&&selected==='all'&&!reviewQuery;
 return result;
}
function bindAuditStory(){
 const root=$('.av-story');
 if(!root)return;
 const controls=$('.audit-head .dcontrols');
 controls.insertAdjacentHTML('beforeend','<button type="button" id="avReset" class="av-reset" aria-controls="auditEntries">'+glyph('RotateCcw')+'مسح التصفية</button>');
 const reset=$('#avReset');
 reset.disabled=reviewGroup==='all'&&!reviewQuery;
 reset.onclick=()=>{
  root.dataset.level='all';root.dataset.lane='all';reviewGroup='all';reviewQuery='';$('#reviewSearch').value='';reviewRows();
 };
 for(const b of all('[data-av-lane]'))b.onclick=()=>{
  root.dataset.lane=root.dataset.lane===b.dataset.avLane?'all':b.dataset.avLane;
  reviewRows();
 };
 const levelChoice=key=>{
  root.dataset.level=root.dataset.level===key?'all':key;
  reviewRows();
 };
 root.onclick=e=>{
  const category=e.target.closest('[data-cat]'),level=e.target.closest('[data-level-btn],[data-arc]');
  if(category){reviewGroup=reviewGroup===category.dataset.cat?'all':category.dataset.cat;reviewRows()}
  else if(level)levelChoice(level.dataset.levelBtn||level.dataset.arc);
 };
 const preview=target=>{
  const t=target?.closest?.('[data-arc],[data-level-btn]');
  const k=t?.dataset.arc||t?.dataset.levelBtn;
  if(!k||t.disabled){delete root.dataset.preview;return}
  root.dataset.preview=k;
 };
 root.onpointerover=e=>{if(e.pointerType!=='touch')preview(e.target)};
 root.onpointerout=e=>{if(e.pointerType!=='touch')preview(e.relatedTarget)};
 root.onfocusin=e=>{if(e.target.matches(':focus-visible'))preview(e.target)};
 root.onfocusout=()=>preview(null);
}

// Counts describe records. Blank pay cells are never converted to a salary.
function phHeading(icon,title){
 return '<h2 class="ph-title"><span aria-hidden="true">'+glyph(icon)+'</span>'+title+'</h2>';
}
function phJump(id){
 const target=document.getElementById(id);
 if(!target)return;
 if(target.tagName==='DETAILS')target.open=true;
 target.tabIndex=-1;
 target.focus({preventScroll:true});
 target.scrollIntoView({block:'start'});
}
function phRecordCount(id,count,filtered){
 const summary=$('#'+id+' > summary [role=status]');
 summary.textContent='('+num(count)+')'+(filtered?' · تمت التصفية':'');
}
function phBarList(items,attr,active,controls,isAmount){
 const largest=Math.max(0,...items.map(g=>g.value||0));
 const width=d3.scaleLinear().domain([0,largest||1]).range([0,100]).clamp(true);
 return items.map(g=>{
  const isActive=g.id===active,missing=g.value==null;
  const formatted=missing?'<span aria-label="دون مبلغ مسجل">—</span>':isAmount?money(g.value):val(g.value);
  const amountText=missing?'دون مبلغ مسجل':amount(g.value)+(isAmount?' ريال':'');
  const label=safe(g.label)+'، '+amountText;
  return '<button type="button" class="ph-bar" '+attr+'="'+g.id+'" aria-pressed="'+isActive+'" aria-controls="'+controls+'" aria-label="'+label+'" title="'+label+'">'+
   '<span class="ph-name">'+(isActive?glyph('check'):'')+safe(g.label)+'</span>'+
   '<span class="ph-track" aria-hidden="true"><span style="width:'+width(g.value||0)+'%;background:'+g.color+'"></span></span>'+
   '<b>'+formatted+'</b></button>';
 }).join('')||'<p class="ph-empty">لا نتائج</p>';
}
function phPayPanel(){
 return '<section class="panel ph-card" id="phPay" data-metric="payroll">'+
  '<div class="ph-head">'+phHeading('wallet','الرواتب حسب الموقع')+
  '<div class="ph-tabs" role="group" aria-label="مقياس الرواتب">'+
  '<button type="button" data-ph-metric="payroll" aria-pressed="true">المبلغ الشهري</button>'+
  '<button type="button" data-ph-metric="paid" aria-pressed="false">'+glyph('users')+'عدد الرواتب</button></div></div>'+
  '<div id="phPayBars" class="ph-bars" role="group" aria-label="تصفية السجلات بالموقع"></div>'+
  '</section>';
}
function phPayGroups(stateKey=payState){
 const q=plain(workerQuery);
 return data.people.sites.map((s,i)=>{
  const rows=s.rows.filter(r=>
   hpFits(r,stateKey)&&
   (!q||plain([r.display,r.role,r.source,'F'+r.row].join(' ')).includes(q))
  ).map(r=>({...r,site:s.site}));
  const pay=rows.filter(r=>r.pay!=null);
  return {id:String(i),rows,label:s.site,paid:pay.length,payroll:pay.length?pay.reduce((sum,r)=>sum+r.pay,0):null,
   color:s.type==='فرع'?'#b48237':'#22805c'};
 });
}
function phDrawPay(groups,count){
 const root=$('#phPay');
 if(!root)return;
 const metric=root.dataset.metric, selected=String(siteIndex);
 const items=groups.filter(g=>g.rows.length||g.id===selected).map(g=>({...g,value:g[metric]}))
  .sort((a,b)=>(b.value??-1)-(a.value??-1));
 const bars=$('#phPayBars');
 const scroll=bars.scrollTop;
 bars.innerHTML=phBarList(items,'data-ph-pay',selected,'hrGrid',metric==='payroll');
 bars.scrollTop=scroll;
 all('[data-hr-index]').forEach(el=>{
  const match=el.dataset.hrIndex===selected;
  el.closest('tr')?.classList.toggle('ph-chosen',match);
  el.setAttribute('aria-pressed',String(match));
 });
 hpDrawRoster(count);
}
function phBindPay(){
 const root=$('#phPay');
 $('#hpRoster').onclick=e=>{
  const el=e.target.closest('[data-hp-state]');
  if(!el)return;
  const key=el.dataset.hpState;
  payState=payState===key?'all':key;
  $('#payState').value=payState;
  hrGrid();
  $('#hpRoster button[data-hp-state="'+key+'"]')?.focus({preventScroll:true});
 };
 root.onclick=e=>{
  const button=e.target.closest('button');if(!button)return;
  if(button.dataset.phMetric){
   root.dataset.metric=button.dataset.phMetric;
   root.querySelectorAll('[data-ph-metric]').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
   const groups=phPayGroups();
   phDrawPay(groups,groups.reduce((n,g)=>n+(siteIndex==='all'||String(siteIndex)===g.id?g.rows.length:0),0));
   return;
  }
  const id=button.dataset.phPay;
  if(id!=null){
   siteIndex=String(siteIndex)===id?'all':id;
   $('#siteIndex').value=siteIndex;
   hrGrid();
   root.querySelector('[data-ph-pay="'+id+'"]')?.focus({preventScroll:true});
  }
 };
}
function phPapersPanels(w){
 return '<div class="ddual" id="phPapers">'+
  '<section class="panel ph-card">'+phHeading('map-pin','مواقع العمل')+
  '<div id="phSitePlot" class="ph-site"></div></section>'+
  '<section class="panel ph-card">'+phHeading('briefcase-business','المهن المسجلة')+
  '<div id="phRoleBars" class="ph-bars" role="group" aria-label="تصفية السجلات بالمهنة"></div></section></div>';
}
function phSiteChart(items,active){
 const total=items.reduce((n,x)=>n+x.value,0);
 const selected=items.find(s=>s.id===active);
 const arcs=d3.pie().sort(null).value(d=>d.value)(items.filter(g=>g.value>0));
 const ring=d3.arc().innerRadius(57).outerRadius(76).cornerRadius(3).padAngle(arcs.length>1?0.025:0);
 const paths=arcs.map(a=>'<path data-ph-slice="'+a.data.id+'" class="'+(a.data.id===active?'ph-slice-on':'')+'" d="'+ring(a)+'" fill="'+a.data.color+'"><title>'+safe(a.data.label)+' · '+num(a.data.value)+'</title></path>').join('');
 const legend=items.map(g=>'<button type="button" class="ph-bucket" data-ph-site="'+g.id+'" aria-controls="passGrid" aria-pressed="'+(active===g.id)+'">'+
  '<span aria-hidden="true" style="background:'+g.color+'"></span><span>'+safe(g.label)+'</span>'+
  '<b>'+val(g.value)+'</b>'+(active===g.id?glyph('check'):'')+'</button>').join('');
 return '<div class="ph-dial"><svg aria-hidden="true" viewBox="-84 -84 168 168">'+
  '<circle cx="0" cy="0" r="66.5" fill="none" stroke="#edf2ed" stroke-width="19"/>'+paths+'</svg>'+
  '<div class="ph-dial-stat" aria-hidden="true"><b>'+val(selected?selected.value:total)+'</b><span>'+
  (selected&&total?percent(100*selected.value/total,1):'سجل')+'</span></div></div>'+
  '<div class="ph-legend" role="group" aria-label="تصفية السجلات بالموقع">'+(legend||'<p class="ph-empty">لا نتائج</p>')+'</div>';
}
function phBindPapers(w){
 const siteEl=$('#phSitePlot'),roleEl=$('#phRoleBars'), search=$('#passSearch'), insurance=$('#passState');
 const selected={site:null,role:null};
 const label=(r,key)=>String(r[key]??'').trim()||'غير مسجل';
 const colors=['#107653','#cd9d58','#448695','#8cb86b','#935a45','#4d6869','#819b92','#877996'];
 const values=k=>[...new Set(w.rows.map(r=>label(r,k)))];
 const categories={site:values('site'),role:values('role')};
 const matches=(row,k)=>selected[k]===null||label(row,k)===categories[k][Number(selected[k])];
 function group(rows,key){
  const counts=new Map();
  for(const row of rows){
   const name=label(row,key);
   counts.set(name,(counts.get(name)||0)+1);
  }
  return categories[key].map((name,i)=>({id:String(i),label:name,value:counts.get(name)||0,
   color:key==='site'?colors[i%colors.length]:'#b48237'}))
   .filter(g=>g.value>0||g.id===selected[key]).sort((a,b)=>b.value-a.value);
 }
 let sites=[];
 function highlight(id){
  const item=sites.find(x=>x.id===(id??selected.site)),total=sites.reduce((n,g)=>n+g.value,0);
  siteEl.querySelectorAll('[data-ph-slice]').forEach(el=>el.classList.toggle('ph-hover',el.dataset.phSlice===id));
  siteEl.querySelectorAll('[data-ph-site]').forEach(el=>el.classList.toggle('ph-hover',el.dataset.phSite===id));
  const center=siteEl.querySelector('.ph-dial-stat');
  center.innerHTML='<b>'+val(item?item.value:total)+'</b><span>'+(item&&total?percent(100*item.value/total,1):'سجل')+'</span>';
 }
 function fill(){
  const k=insurance.value,q=plain(search.value);
  const base=w.rows.filter(r=>(!q||plain([r.display,r.role,r.site,r.source].join(' ')).includes(q))&&
   (k==='all'||(k==='unlisted'&&!r.insurance)||(k==='insured'&&r.insurance)));
  const sel=base.filter(r=>matches(r,'site')&&matches(r,'role'));
  const oldScroll=[siteEl.querySelector('.ph-legend')?.scrollTop||0,roleEl.scrollTop];
  sites=group(base.filter(r=>matches(r,'role')),'site');
  const roles=group(base.filter(r=>matches(r,'site')),'role');
  siteEl.innerHTML=phSiteChart(sites,selected.site);
  roleEl.innerHTML=phBarList(roles,'data-ph-role',selected.role,'passGrid',false);
  siteEl.querySelector('.ph-legend').scrollTop=oldScroll[0];roleEl.scrollTop=oldScroll[1];
  const filtered=selected.site!==null||selected.role!==null||q||k!=='all';
  const choices=['site','role'].filter(key=>selected[key]!==null).map(key=>
   '<button type="button" data-ph-remove="'+key+'" class="ph-picked" aria-label="إلغاء تصفية '+safe(categories[key][Number(selected[key])])+'">'+safe(categories[key][Number(selected[key])])+' <span aria-hidden="true">×</span></button>').join('');
  phRecordCount('phPassRecords',sel.length,filtered);
  $('#phPassSummary').hidden=!filtered;
  $('#phPassSummary').innerHTML=filtered?choices+'<button type="button" class="ph-reset" data-ph-reset>'+glyph('rotate-ccw')+'مسح التصفية</button>':'';
  gridPage(sel,['الاسم الأول والأخير','موقع العمل','الوظيفة','انتهاء التأمين','الحالة','مرجع الخلايا'],'passGrid',0,r=>[showText(r.display),showText(r.site),showText(r.role),showText(r.insurance),showText(r.status),safe(r.source)]);
 }
 function hover(e){
  const target=e.target.closest('[data-ph-slice],[data-ph-site]');
  if(target)highlight(target.dataset.phSlice??target.dataset.phSite);
 }
 siteEl.onpointerover=hover;siteEl.addEventListener('focusin',hover);
 siteEl.onpointerleave=()=>highlight(null);siteEl.addEventListener('focusout',()=>highlight(null));
 function pick(e){
  const target=e.target.closest('button,[data-ph-slice]');if(!target)return;
  const d=target.dataset;
  if('phReset' in d||d.phRemove){
   const holder=e.currentTarget;
   if(d.phRemove)selected[d.phRemove]=null;
   else{selected.site=selected.role=null;search.value='';insurance.value='all'}
   fill();
   const focus=holder.querySelector('button:not(:disabled)')||search;
   focus.focus({preventScroll:true});return;
  }
  const key=d.phRole!=null?'role':'site',id=d.phRole??d.phSite??d.phSlice;
  if(id==null)return;
  selected[key]=selected[key]===id?null:id;
  fill();
  if(d.phSlice==null)$('#phPapers').querySelector('[data-ph-'+key+'="'+id+'"]')?.focus({preventScroll:true});
 }
 $('#phPapers').onclick=pick;$('#phPassSummary').onclick=pick;
 insurance.onchange=fill;search.oninput=fill;fill();
}

let stockField='',stockFilter=null,stockMeasure='lines';
// The imported workbook stays read-only. Never add its square metres to plant quantities.
const stockArea=r=>U.area(r)||(!r.pot&&U.isTurf(r.name));
function stockSum(rows){
 const exact=rows.filter(r=>r.kind==='exact');
 if(!exact.some(stockArea))return val(exact.reduce((n,r)=>n+Number(r.qty),0));
 return U.totalLabel(exact.map(r=>({qty:r.qty,area:stockArea(r)})));
}
const stockCode=(r,k)=>r[k]==null||String(r[k]).trim()===''?'':String(r[k]).trim();
const ivShare=(n,total)=>percent(100*n/total,n===total||!n?0:Math.min(n,total-n)*100/total<0.1?2:1);
const ivFields=[['price','السعر','Tag'],['site','الموقع','MapPin'],['pot','الوعاء أو الوحدة','Sprout'],['size','المقاس','ScanLine'],['height','الطول','ArrowDown'],['name','الاسم','Leaf']];
function ivOptions(w){
 return ivFields.filter(([field])=>{
  if(field==='size'&&w.rows.some(r=>r.breakdown?.length))return false;
  if(field==='name')return w.species<w.count;
  const keys=new Set(w.rows.map(r=>stockCode(r,field)).filter(Boolean));
  return keys.size>1;
 });
}
function stockPage(){
 if(!data.stock.sheets.length)return desk?'<details id="wsSources" class="ws-secondary" hidden><summary>'+ic('files7')+'أوراق الجرد المستوردة</summary></details>':'';
 if(!data.stock.sheets[focusSheet])focusSheet=0;
 const w=data.stock.sheets[focusSheet],names=data.stock.sheets.map((s,i)=>[i,s.name]);
 const kinds=[['exact','كمية محددة',w.exactCount,'Check'],['plus','كمية مع +',w.plusCount,'TrendingUp'],['infinite','غير محددة ∞',w.infiniteCount,'Infinity'],['missing','بلا كمية',w.missingCount,'CircleAlert']].filter(k=>k[2]);
 const pricing=w.priceRange?[['priced','بسعر',w.priceCount,'Tag'],['noPrice','بلا سعر',w.count-w.priceCount,'CircleAlert']].filter(k=>k[2]):[];
 const sites=[...new Set(w.rows.map(r=>r.site).filter(Boolean))];
 const choices=ivOptions(w);
 if(!choices.length)choices.push(ivFields.find(f=>f[0]==='name'));
 if(!choices.some(c=>c[0]===stockField)){stockField=choices[0][0];stockFilter=null}
 if(!w.exactCount)stockMeasure='lines';
 const issue=focusSheet===0?0:focusSheet===1?1:focusSheet===2||focusSheet===3?4:null;
 const discrepancies=issue!=null?data.stock.issues[issue]:null;
 const flags=[w.hiddenCount?'<button type="button" data-iv-kind="hidden" aria-controls="stockGrid">'+glyph('Layers3')+'يشمل '+val(w.hiddenCount)+' بندا مخفيا</button>':'',w.priceCount?'العملة غير محددة':''].filter(Boolean);
 const group=(items,title)=>{
  const share=n=>n/w.count*100;
  return '<div class="iv6-group"><div class="iv6-track" aria-hidden="true">'+items.map(([k,t,n])=>'<i class="iv6-'+k+'" style="width:'+share(n)+'%"></i>').join('')+'</div>'+
   '<div class="iv6-kinds" role="group" aria-label="'+title+'">'+items.map(([k,t,n,icon])=>'<button type="button" class="iv6-'+k+'" data-iv-kind="'+k+'" aria-controls="stockGrid"><span>'+glyph(icon)+t+'</span><b>'+val(n)+'</b><small>'+ivShare(n,w.count)+'</small></button>').join('')+'</div></div>'
 };
 const count=w.count===w.species?val(w.count)+' بندا بأسماء مختلفة':val(w.count)+' بندا · '+val(w.species)+' اسما';
 const note=discrepancies?'<p>'+safe(discrepancies.detail)+'</p>':'';
 const flat=!w.exactCount&&kinds.length===1&&w.priceCount===w.count;
 const overview=flat?'<div class="row"><h2>'+glyph('PackageOpen')+count+'</h2></div><div class="iv6-cover">'+
 [[kinds[0][0],kinds[0][3],'تسجيل الكميات',w.exactCount,w.infiniteCount?'الرمز ∞ لا يحدد الرصيد':'العدد فارغ في كل البنود'],['priced','Tag','أسعار مسجلة',w.priceCount,'من '+val(w.minPrice)+' إلى '+val(w.maxPrice)+' · العملة غير محددة']].map(([k,icon,label,n,caption])=>
 '<button type="button" aria-label="عرض البنود · '+(n?label:kinds[0][1])+'" data-iv-kind="'+k+'" aria-controls="stockGrid" class="iv6-'+k+'"><span>'+glyph(icon)+label+'<strong>'+percent(n/w.count*100,0)+'</strong></span><span class="iv6-track"><i class="iv6-'+k+'" style="width:'+n*100/w.count+'%"></i></span><small>'+caption+'</small></button>').join('')+'</div>':
 '<div class="row"><h2>'+glyph('PackageOpen')+(w.exactCount?'مجموع الكميات المحددة':'كمية المخزون')+'</h2><span>'+count+'</span></div>'+
 '<div class="iv6-qty">'+(w.exactCount?stockSum(w.rows):'غير محددة')+'</div>'+
 group(kinds,'الكميات')+(pricing.length?group(pricing,'الأسعار'):'<p class="iv6-meta">بلا عمود سعر</p>')+
 (flags.length?'<div class="iv6-meta">'+flags.join(' · ')+'</div>':'');
 const title=w.title.split('\n');
 return '<section class="panel dhead iv6-head"><div>'+dSelect('sheetFile','ورقة الجرد',names,focusSheet)+'</div><div><h2>'+safe(title[0])+'</h2><p>'+safe(w.update)+'</p></div>'+jump('stock',glyph('FileSearch')+' ملاحظات الجرد')+'</section>'+
 '<div class="ddual iv-compare iv6">'+
 '<section class="panel iv-panel iv6-sheet">'+overview+
 '<details class="iv6-refs"><summary>'+glyph('BookOpenCheck')+(discrepancies?safe(discrepancies.title):'مراجع الجرد')+'</summary>'+
 note+'<p>'+safe(w.title.replace(/\n/g,' · '))+' '+ref(w.titleCell)+' · التحديث '+ref(w.updateCell)+'</p>'+
 '<p>الأسماء '+ref(w.nameRange)+' · الكميات '+ref(w.qtyRange)+(w.priceRange?' · الأسعار '+ref(w.priceRange):'')+'</p>'+
 (!flat&&w.priceCount?'<p>نطاق السعر من '+val(w.minPrice)+' إلى '+val(w.maxPrice)+'</p>':'')+
 (w.reportedQty!=null?'<p>إجمالي الملف '+ref(w.reportedCell)+' = '+val(w.reportedQty)+'</p>':'')+
 dFrom(data.sources[4],safe(w.name)+' · '+ref(w.range))+'</details></section>'+
 '<section class="panel iv-panel iv6-graph"><div class="row"><div role="group" aria-label="مقياس التوزيع" class="iv6-switch">'+(w.exactCount?'<button type="button" data-iv-unit="lines">عدد البنود</button><button type="button" data-iv-unit="qty">الكميات المحددة</button>':'<h2>'+glyph('ChartColumn')+'توزيع البنود</h2>')+'</div><button type="button" id="ivClear" aria-label="مسح التصفية">'+glyph('RotateCcw')+'مسح</button></div>'+
 '<div class="iv6-fields" role="group" aria-label="تجميع حسب">'+choices.map(([field,label,icon])=>'<button type="button" data-iv-field="'+field+'" aria-controls="ivBars">'+glyph(icon)+label+'</button>').join('')+'</div>'+
 '<div id="ivLabels"></div><div id="ivBars" class="iv6-bars" role="group"></div>'+
 '<div class="iv-origin" id="ivContext" aria-live="polite"></div></section></div>'+
 '<details class="panel fold" id="stockRows"><summary>'+glyph('ListFilter')+' تفاصيل الجرد <span id="stockResult" aria-live="polite"></span></summary>'+
 '<div class="dcontrols">'+dSearch('sheetSearch','الاسم، الباركود، المقاس أو رقم البند',sheetQuery)+
 (sites.length?dSelect('stockSite','الموقع',[['all','جميع المواقع'],...sites.map(t=>[t,t])],stockSite):'')+dSelect('sheetKind','حالة البند',[['all','جميع البنود'],...kinds.concat(pricing).map(k=>k.slice(0,2)),...(w.hiddenCount?[['hidden','مخفي في الأصل']]:[])],sheetKind)+'<button id="resetSheet" class="action">'+glyph('RotateCcw')+'مسح التصفية</button></div>'+
 '<div id="ivSelected"></div><div id="barNote7" role="status"></div><div class="dgrid" id="stockGrid"></div></details>'+
 '<details class="panel fold"><summary>'+glyph('BookOpen')+' فهرس أوراق الجرد ('+num(names.length)+')</summary><p class="sub">كل إصدار مستقل ويشمل الصفوف المخفية.</p>'+
 dTable(['الورقة','آخر تحديث','بنود','أعداد صريحة','مجموعها','مخفية'],data.stock.sheets.map((s,i)=>['<button class="action" data-sheet="'+i+'">'+safe(s.name)+'</button>',safe(s.update),val(s.count),val(s.exactCount),s.qtySum==null?'غير متاح':stockSum(s.rows),val(s.hiddenCount)]))+'</details>';
}
function ivDistribution(base){
 const key=stockField,qty=stockMeasure==='qty',panel=$('#ivBars'),label=ivFields.find(f=>f[0]===key)[1];
 const groups=new Map();
 for(const r of base){
  if(qty&&(r.kind!=='exact'||stockArea(r)))continue;
  const x=stockCode(r,key);
  groups.set(x,(groups.get(x)||0)+(qty?r.qty:1));
 }
 const values=Array.from(groups.entries()).sort((a,b)=>(key==='price'&&groups.size<=8)?(!a[0]?1:!b[0]?-1:Number(a[0])-Number(b[0])):b[1]-a[1]);
 const m=Math.max(1,...groups.values()),scale=d3.scaleLinear().domain([0,m]).range([0,100]);
 const total=values.reduce((a,v)=>a+v[1],0);
 const unit=qty?(base.some(stockArea)?'عدد الشتلات فقط':'الكميات المحددة'):'عدد البنود';
 panel.setAttribute('aria-label',unit+' حسب '+label);
 const html=values.map(([x,n])=>{
  const name=x===''?'غير مدخل':key==='price'?amount(Number(x)):x;
  const hint=unit+' · '+amount(n)+(total?' · '+(n&&n*100/total<0.1?'أقل من 0.1%':n!==total&&(total-n)*100/total<0.1?'أكثر من 99.9%':num(n*100/total,1)+'%'):'');
  return '<button class="iv-col" type="button" data-iv-value="'+safe(x)+'" aria-controls="stockGrid" aria-pressed="'+(stockFilter===x)+'" title="'+safe(name)+' · '+hint+'"><span class="iv-label">'+safe(name)+'</span><span class="iv-outer"><i class="iv-bar" style="width:'+scale(n)+'%"></i>'+val(n)+'</span></button>';
 }).join('')||'<p class="dblank">'+(qty?'لا توجد كميات محددة في التصفية.':'لا توجد بنود مطابقة.')+'</p>';
 panel.classList.toggle("iv6-many",values.length>6);
 $('#ivLabels').innerHTML='<span>'+label+'</span><span>'+unit+'</span>';
 const previous=panel.dataset.key===key+stockMeasure&&panel.contains(document.activeElement)?document.activeElement.dataset.ivValue:null;
 if(panel.dataset.key!==key+stockMeasure)panel.scrollTop=0;
 panel.dataset.key=key+stockMeasure;
 panel.innerHTML=html;
 if(previous!=null)all('[data-iv-value]').find(el=>el.dataset.ivValue===previous)?.focus({preventScroll:true});
}
function updateStockStory(w,base,rows){
 const chosen=stockFilter!==null, label=ivFields.find(f=>f[0]===stockField)[1];
 const filtered=stockMeasure==='qty'||chosen||sheetKind!=='all'||!!sheetQuery||stockSite!=='all';
 for(const [attr,value] of [['kind',sheetKind],['field',stockField],['unit',stockMeasure]]){
  const key='data-iv-'+attr;
  all('['+key+']').forEach(el=>el.setAttribute('aria-pressed',String(value===el.getAttribute(key))));
 }
 ivDistribution(base);
 $('#ivClear').disabled=$('#resetSheet').disabled=!filtered;
 const exact=rows.filter(r=>r.kind==='exact');
 const chip=chosen?label+' · '+showText(stockFilter||'غير مدخل'):'';
 const qty=filtered&&exact.length?' · مجموع الكميات المحددة '+stockSum(exact)+' في '+val(exact.length)+' بندا':'';
 $('#stockResult').hidden=!filtered;
 $('#stockResult').innerHTML=filtered?val(rows.length)+' من '+val(w.count)+qty:val(w.count)+' بندا';
 $('#ivSelected').innerHTML=chosen?'<button class="action" type="button" id="ivDrop" aria-label="إلغاء التصفية حسب '+label+'">'+glyph('RotateCcw')+chip+'</button>':'';
 if(chosen)$('#ivDrop').onclick=()=>{stockFilter=null;stockGrid();$('#sheetSearch').focus({preventScroll:true})};
 $('#ivContext').innerHTML=(chip?chip+' · ':'')+'<button type="button" data-iv-view aria-controls="stockRows">عرض '+(filtered?val(rows.length)+' بندا':'الجدول')+' '+glyph('ArrowDown')+'</button>';
 $('#ivContext button').onclick=()=>{$('#stockRows').open=true;phJump('stockRows')};
}
function resetStockInputs(){
 const target=$('#stockRows').open;
 resetStock();render();
 $('#stockRows').open=target;
}
function bindStockStory(){
 $('.iv-compare').onclick=e=>{
  const el=e.target.closest('[data-iv-field],[data-iv-unit],[data-iv-kind],[data-iv-value],#ivClear');
  if(!el)return;
  const d=el.dataset;
  if(el.id==='ivClear'){resetStockInputs();return}
  if(d.ivField){stockField=d.ivField;stockFilter=null}
  else if(d.ivUnit){stockMeasure=d.ivUnit;stockFilter=null;if(stockMeasure==='qty'&&['missing','plus','infinite'].includes(sheetKind)){$('#sheetKind').value=sheetKind='all'}}
  else if(d.ivValue!=null){stockFilter=stockFilter===d.ivValue?null:d.ivValue;$('#stockRows').open=true}
  else{
   sheetKind=sheetKind===d.ivKind?'all':d.ivKind;
   $('#sheetKind').value=sheetKind;
   if(['missing','plus','infinite'].includes(sheetKind))stockMeasure='lines';
   $('#stockRows').open=true;
  }
  stockGrid();
 };
}


// Select only exact site links in the proposed structure.
function hpOrgLink(label,sites){
 const idx=sites.findIndex(site=>site.site===label);
 if(idx<0)return '<p>'+ic('leaf')+showText(label)+'</p>';
 return '<button type="button" data-hp-org="'+idx+'" title="سجلات الرواتب">'+glyph('Trees')+showText(label)+'<b>'+val(sites[idx].named)+'</b>'+glyph('ArrowUpLeft')+'</button>';
}
function hpPayroll(t){
 return '<section class="panel hp-payroll">'+
  '<div>'+glyph('Wallet')+'<span>الرواتب الشهرية المسجلة<strong>'+money(t.payroll)+'</strong></span></div>'+
  '<div>'+glyph('Coins')+'<span>متوسط الراتب المسجل<strong>'+money(t.avg)+'</strong></span></div>'+
  '<details><summary>'+glyph('Info')+'تفاصيل الحساب</summary>'+
  '<div><span>المزارع والإدارة</span><b>'+val(t.summary)+'</b><small>'+val(t.farms)+' في المزارع و'+val(t.admin)+' في الإدارة</small></div>'+
  '<div><span>سجلات الرواتب</span><b>'+val(t.count)+'</b><small>يشمل '+val(t.branches)+' للفرعين</small></div>'+
  '<div><span>الأسماء</span><b>'+val(t.named)+'</b><small>'+val(t.active)+' على رأس العمل و'+val(t.leave)+' إجازة</small></div>'+
  '<div><span>متوسط الملف</span><b>'+money(t.reportedAvg)+'</b><small>على '+val(t.count)+' سجلا، والمتوسط أعلاه على '+val(t.paid)+' راتبا مسجلا</small></div>'+
  '<p class="sub">الكشف لا يثبت الصرف أو شهر القيد. لم تضف الرواتب إلى المصروفات.</p>'+dFrom(data.people.files.org,safe(t.source))+'</details></section>';
}
function hpFits(row,k){
 return k==='all'||(k==='noname'&&!row.named)||(k==='named'&&row.named)||(k==='nopay'&&row.named&&row.pay==null)||
  (k==='paid'&&row.pay!=null)||(k==='leave'&&row.status==='إجازة');
}
function hpDrawRoster(count){
 const groups=phPayGroups('all').filter(g=>siteIndex==='all'||g.id===String(siteIndex));
 const rows=groups.flatMap(g=>g.rows);
 const label=siteIndex==='all'?'جميع المواقع':groups[0]?.label||'';
 const active=k=>String(payState===k);
 const classes=['paid','nopay','noname'];
 const legend=[['all','كل السجلات','ClipboardList'],['named','باسم','Users'],['paid','براتب','Wallet'],['nopay','باسم دون راتب مسجل','CircleAlert'],['noname','بلا اسم','ContactRound']];
 const buttons=legend.map(([key,title,icon])=>{
  const n=rows.filter(r=>hpFits(r,key)).length;
  return '<button type="button" data-hp-state="'+key+'" aria-pressed="'+active(key)+'" aria-controls="phPayBars hrGrid">'+glyph(icon)+'<span>'+title+'</span><b>'+val(n)+'</b></button>';
 });
 const cells=classes.map((key,i)=>rows.filter(r=>hpFits(r,key)).map(r=>
  '<i data-hp-state="'+key+'" title="'+legend[i+2][1]+'" class="'+(hpFits(r,payState)?'':'hp-dim')+'"></i>'
 ).join('')).join('');
 $('#hpRoster').innerHTML='<div class="ph-head">'+phHeading('Users','بيانات الرواتب')+'<span class="sub">'+safe(label)+'</span></div>'+
  '<div class="hp-total">'+buttons.slice(0,2).join('')+'</div>'+
  '<div class="hp-dots" aria-hidden="true">'+cells+'</div>'+
  '<div class="hp-keys">'+buttons.slice(2).join('')+'</div>';
 const filtered=siteIndex!=='all'||payState!=='all'||!!plain(workerQuery);
 phRecordCount('hrRows',count,filtered);
 $('#clearHr').hidden=!filtered;
}
function hpExpiry(w){
 const bars=w.expiryByMonth;
 if(!bars.length)return '';
 const peak=Math.max(...bars.map(b=>b.count),1);
 return '<section class="panel hp-expiry"><div class="ph-head">'+phHeading('CalendarDays','انتهاء الإقامات')+
  '<small class="sub">كامل الكشف</small></div><div class="hp-periods">'+bars.map((b,i)=>{
   const [yr,m]=b.label.split('-');
   return '<button type="button" data-hp-period="'+i+'" aria-pressed="false" aria-controls="hpPeriod"><b>'+val(b.count)+'</b>'+
    '<i style="height:'+Math.round(90*b.count/peak)+'px"></i><span>'+month[Number(m)-1]+'</span><small>'+bi(yr)+'</small></button>';
  }).join('')+'</div><output id="hpPeriod" aria-live="polite"></output></section>';
}
function hpBindExpiry(w){
 const buttons=all('[data-hp-period]');if(!buttons.length)return;
 const bars=w.expiryByMonth,peak=Math.max(...bars.map(b=>b.count));
 function selectPeriod(i){
  const b=bars[i],[yr,m]=b.label.split('-');
  buttons.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(i===n)));
  $('#hpPeriod').innerHTML=month[Number(m)-1]+' '+bi(yr)+' · '+val(b.count)+' من '+val(w.count)+' · '+percent(100*b.count/w.count,1);
 }
 buttons.forEach((btn,i)=>btn.onclick=()=>selectPeriod(i));
 selectPeriod(bars.findIndex(b=>b.count===peak));
}

// The stable audit IDs map to the primary next step. Level, evidence and source
// remain those of the original review. Counts are always derived from the rows.
const auditLanes=[
 {id:'all',label:'الكل',icon:'Layers3'},
 {id:'decision',label:'قرار إداري',icon:'ClipboardCheck'},
 {id:'verify',label:'تحقق',icon:'SearchCheck'},
 {id:'format',label:'تنسيق',icon:'ListFilter'}
];
function auditLane(code){
 if([1,4,7,11,16,17,26,28,35,46].includes(code))return 'decision';
 if([13,15,20,32,37,38,41,48].includes(code))return 'format';
 return 'verify';
}
function reviewPage(){
 const a=auditList();
 return `<section class="panel audit-head">
  <div class="ax-top">
    <div class="ax-lanes" role="group" aria-label="نوع الإجراء المقترح">${auditLanes.map(l=>
     `<button type="button" data-av-lane="${l.id}" aria-pressed="${l.id==='all'}" aria-controls="auditEntries">${glyph(l.icon)}<span>${l.label}</span><bdi dir="ltr"></bdi></button>`).join('')}</div>
    <button id="openAllNotes" type="button" class="action" aria-controls="auditEntries">عرض التفاصيل</button>
  </div>
  ${auditStory(a)}
  <div class="dcontrols"><label class="ax-search">${glyph('SearchCheck')}<input type="search" id="reviewSearch" autocomplete="off" placeholder="${desk?'ابحث في ملاحظات المراجعة والتطوير':'رقم الملاحظة، الخلية أو الموضوع'}" aria-label="بحث في الملاحظات" value="${safe(reviewQuery)}"></label><p class="sub" id="reviewResult" role="status"></p></div>
 </section>
 ${desk?`<details class="panel review-feedback" id="reviewFeedback">
   <summary>${ic('steps')}ملاحظات التطوير <bdi>…</bdi>${ic('down')}</summary>
   ${feedbackTable()}
 </details>`:''}
 <section id="auditEntries" aria-label="الملاحظات"></section>
 <details class="panel fold"><summary>المصادر</summary><div class="file-log">${data.sources.map((f,i)=>'<div>'+ic('doc')+'<span><strong>'+['مالية المزارع','مالية الفرعين','الهيكل والرواتب','بيانات العمال','جرد النباتات'][i]+'</strong><small>'+safe(f)+'</small></span></div>').join('')}</div><p>كل جرد مستقل. الخانة الفارغة لا تعني صفرا.</p></details>`;
}
const xlText=v=>safe(v).replace(/\b[A-Z]{1,3}\d+(?::[A-Z]{1,3}\d+)?\b/g,a=>ref(a));
function reviewRows(){
 accountBar?.filterFeedback?.();
 const q=plain(reviewQuery),byCode=/^#?\d{1,2}$/.test(q);
 const pool=auditList().filter(n=>!q||(byCode?Number(q.replace('#',''))===Number(n.code):plain([n.code,n.title,n.detail,n.kind,n.source,n.action,n.section,auditLabels[n.group],n.compare?.rows.flat().join(' ')].join(' ')).includes(q)));
 const rs=applyAuditStory(pool);
 $('#reviewResult').textContent=(desk?'البيانات ':'النتائج ')+num(rs.length);
 $('#openAllNotes').disabled=!rs.length;
 $('#auditEntries').innerHTML=rs.length?rs.map(n=>{
  const trigger=n.group==='stock'?'<button class="action" data-sheet="'+n.jump+'">ورقة الجرد '+ic('arr')+'</button>':n.group==='finance'?'<button class="action" data-go="1">أداء المواقع '+ic('arr')+'</button>':'<button class="action" data-go="7" data-mode="'+(n.group==='papers'?'papers':'roster')+'">عرض السجل '+ic('arr')+'</button>';
  const origin=n.group==='stock'?data.sources[4]:n.group==='pay'?data.sources[2]:n.group==='papers'?data.sources[3]:'التقارير المالية والمطابقة';
  const table=n.compare?dTable(n.compare.heads,n.compare.rows.map(row=>row.map(showText))):'';
  const lane=auditLanes.find(l=>l.id===n.lane);
  return `<details class="case panel" data-tone="${n.level}" data-av-code="${n.code}" ${byCode?'open':''}>
   <summary><span class="case-no">${bi(n.code)}</span><h3>${safe(n.title)}</h3>
    <small class="ax-section">${glyph(auditSymbols[n.group])}${auditLabels[n.group]}</small>
    <small class="ax-step">${glyph(lane.icon)}${lane.label}</small>
    ${auditBadge(n)}${ic('down')}
   </summary>
   <div class="case-details">
    <p>${xlText(n.detail)}</p>${table}
    <div class="case-act"><div><b>${glyph(lane.icon)}الإجراء المقترح</b><p>${xlText(n.action)}</p></div>${trigger}</div>
    <div class="case-src">${ic('doc')}<span><b class="origin">${safe(origin)}</b>${xlText(n.source)}</span></div>
   </div>
  </details>`;
 }).join(''):dBlank;
 reduceAuditList(rs);
 syncAuditDisclosure();
}
function syncAuditDisclosure(){
 const entries=all('#auditEntries .case');
 const opened=entries.length>0&&entries.every(e=>e.open)&&all('.s6-pack').every(e=>e.open);
 const b=$('#openAllNotes');
 if(b){
  b.textContent=opened?'طي التفاصيل':'عرض التفاصيل';
  b.setAttribute('aria-expanded',String(opened));
 }
}
function bindAudit(){
 reviewRows();
 if(desk){
  $('#reviewFeedback .refresh').onclick=()=>accountBar?.loadFeedback?.();
  accountBar?.loadFeedback?.();
 }
 $('#reviewSearch').oninput=e=>{reviewQuery=e.target.value;reviewRows()};
 bindAuditStory();
 $('#openAllNotes').onclick=()=>{
  const entries=all('#auditEntries .case'),on=entries.some(d=>!d.open)||all('.s6-pack').some(d=>!d.open);
  all('.s6-pack').forEach((d,i)=>d.open=on||i===0);
  entries.forEach(d=>d.open=on);
  syncAuditDisclosure();
 };
 $('#auditEntries').addEventListener('toggle',syncAuditDisclosure,true);
}
// END VIEWS

// The four period totals also select the comparison plotted below.
const indicators={s:['المبيعات','TrendingUp'],e:['المصروفات','Wallet'],f:['الفائض المسجل','Coins'],r:['هامش الفائض','Percent']};
const metricDisplay=(k,n)=>n==null?'غير متاح':k==='r'?percent(n):money(n);
const metricChange=(k,c,p)=>k==='r'?diff(c.r,p.r):change(c[k],p[k]);
function metricSpark(v,k,selected) {
 const values=v.ms.map(t=>t.c[k]),valid=values.filter(Number.isFinite);
 if(valid.length<2)return '';
 const x=i=>i*92/(values.length-1)+4;
 const y=d3.scaleLinear().domain([Math.min(...valid),Math.max(...valid)]).range([25,4]);
 const points=d3.line().defined(Number.isFinite).x((_,i)=>x(i)).y(n=>y(n)).curve(d3.curveMonotoneX)(values);
 const last=values.length-1-[...values].reverse().findIndex(Number.isFinite);
 const point=selected??last;
 const marked=Number.isFinite(values[point]);
 return `<svg class="s6-spark" viewBox="0 0 100 30" aria-hidden="true" dir="ltr"><path d="${points}" stroke="currentColor" fill="none" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x(point)}" cy="${marked?y(values[point]):0}" opacity="${marked?1:0}" r="3.3" fill="currentColor"/></svg>`;
}
function summaryMetrics(v,selected=null){
 return '<div class="s6-metrics" role="group" aria-label="اختر مؤشرا لمقارنة الأشهر">'+Object.entries(indicators).map(([k,[title,icon]])=>{
 const d=metricChange(k,v.c,v.p);
 return `<button type="button" class="s6-stat" data-s6="${k}" aria-pressed="false" aria-controls="financeStory" title="مقارنة ${title} حسب الشهر">
 <span class="s6-k"><i>${glyph(icon)}</i>${k==='f'?'الفائض الأولي':title}${glyph('ArrowUpLeft')}</span>
 <strong>${metricDisplay(k,v.c[k])}</strong><span class="s6-tail"><span>${delta(d,k==='e',k==='r'?'':'%')}${k==='r'?' نقطة':''}</span>${metricSpark(v,k,selected)}</span></button>`
 }).join('')+'</div>';
}
function breakdown(v) {
 const sectors=['farm','shop'].map((key,i)=>{
  const ids=group(key),c=sum(ids,v.y,v.a,v.b),p=sum(ids,v.y-1,v.a,v.b);
  return {key,c,p,title:i?'منافذ البيع':'المزارع',icon:i?'Store':'Trees',count:ids.length};
 });
 return `<section class="panel s6-sectors"><div class="row"><h2>المزارع ومنافذ البيع</h2><button class="action" data-summary="all">المالية ${ic('arr')}</button></div>
 <div class="s6-bar" role="group" aria-label="حصة المبيعات">${sectors.map(x=>`<button data-summary="${x.key}" style="flex:${x.c.s}" aria-label="${x.title}، حصة المبيعات ${num(x.c.s/v.c.s*100,1)}%">${percent(x.c.s/v.c.s*100,1)}</button>`).join('')}</div>
 <div class="s6-sector-label">حصة المبيعات</div>
 <div class="s6-sector-links">${sectors.map(x=>`<button class="s6-sector" data-summary="${x.key}"><span>${glyph(x.icon)}${x.title} (${num(x.count)})${ic('arr')}</span><strong>${money(x.c.s)}</strong></button>`).join('')}</div>
 <details class="s6-more"><summary>${glyph('ChartColumn')} مقارنة المؤشرات ${ic('down')}</summary>
 <div class="s6-grid"><span></span><span>المزارع</span><span>منافذ البيع</span>${Object.keys(indicators).map(k=>`<span>${indicators[k][0]}</span>${sectors.map(x=>`<span>${metricDisplay(k,x.c[k])}<small>${delta(metricChange(k,x.c,x.p),k==='e',k==='r'?'':'%')}${k==='r'?' نقطة':''}</small></span>`).join('')}`).join('')}</div>
 <small>التغير عن الفترة نفسها من ${v.y-1}</small></details></section>`;
}
function checkpoints(){
 const p=data.people.totals,s=data.stock.sheets[0],w=data.people.workers;
 const a=auditList(),todo=a.filter(n=>n.lane==='decision').length;
 const item=(attrs,icon,title,brief)=>`<button ${attrs} class="s6-check"><i>${glyph(icon)}</i><span>${title}</span><strong>${brief}</strong>${ic('arr')}</button>`;
 return `<section class="panel s6-ops">
 <div class="ns-check-line">
  <div class="row"><h2>تحتاج متابعتك</h2><button type="button" class="action" data-audit="all">المراجعة (${num(a.length)}) ${ic('arr')}</button></div>
  ${item('data-audit="all" data-lane="decision"','ClipboardCheck','ملاحظات تحتاج قرارا',val(todo))}
  ${item('data-s6-pay="nopay"','Wallet','رواتب غير مدخلة',val(p.missing))}
 </div>
 <details id="nsOps" class="ns-ops-extra"><summary>سجلات التشغيل ${ic('down')}</summary><div>
  ${item('data-sheet="0"','PackageOpen','آخر ورقة جرد',s.exactCount?stockSum(s.rows):'غير محدد')}
  ${item('data-go="7" data-mode="papers"','ContactRound','سجلات الإقامة',val(w.count))}
 </div></details></section>`;
}
function context(v){
 const list=[];
 if(v.c.blank)list.push(data.missing);
 const changed=v.c.ids.length>v.matched.length&&v.matched.length;
 if(changed)list.push(`تغير نطاق المقارنة من ${v.matched.length} إلى ${v.c.ids.length} مواقع.`);
 if(v.y===2021)list.push('تتوفر سجلات المزرعة الرئيسية فقط.');
 if((v.y===2023||(v.y===2022&&v.b>=1))&&v.c.ids.some(i=>[1,2].includes(i)))list.push(data.split);
 const title=['فائض أولي',v.c.blank?'مبيعات غير مكتملة':'',changed?'تغير عدد المواقع':''].filter(Boolean).join(' · ');
 return `<details class="s6-info"><summary>${glyph('Info')} ${title} ${ic('down')}</summary>
 <p>الفائض قبل تسويات المخزون والإهلاك.${v.c.ids.length>1?' الإجمالي يشمل التوريد الداخلي.':''}</p>${list.map(x=>'<p>'+safe(x)+'</p>').join('')}${jump('finance','الملاحظات المالية')}</details>`;
}
function bindOverviewMode(){
 const trigger=$('#nsPresent'),pdf=$('#getPdf');
 function changeMode(on){
  document.body.classList.toggle('ns-meeting',on);
  trigger.setAttribute('aria-pressed',String(on));
  trigger.querySelector('span').textContent=on?'إنهاء العرض':'عرض الاجتماع';
  pdf.title=on?'تصدير الملخص المالي فقط':'التقرير الكامل مع سوات والأولويات والجرد وفريق العمل';
  pdf.setAttribute('aria-label',pdf.title+' بصيغة PDF');
  pdf.lastChild.textContent=on?' ملخص PDF':' تقرير PDF';
  $('#actionStatus').textContent='';
  for(const button of all('#main .s6-sectors [data-summary]'))button.disabled=on;
  $('#financeStory')?.dispatchEvent(new Event('fs-resize'));
 }
 trigger.onclick=()=>{
  changeMode(!document.body.classList.contains('ns-meeting'));
  window.scrollTo(0,0);
  trigger.focus({preventScroll:true});
 };
 changeMode(document.body.classList.contains('ns-meeting'));
}
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.defaultPrevented||!document.body.classList.contains('ns-meeting')||$('dialog[open]'))return;
 e.preventDefault();
 $('#nsPresent')?.click();
});
function summaryPage(){
 const v=latest(),ds=diff(v.c.s,v.p.s),de=diff(v.p.e,v.c.e),df=diff(v.c.f,v.p.f);
 const drivers=ds>=0&&de>=0&&df>0&&ds!=null&&de!=null?
 `<details class="s6-impact"><summary>${glyph('TrendingUp')}<span>انخفاض المصروفات يفسر <b>${percent(de/df*100,1)}</b> من تحسن فائض الفترة</span>${ic('down')}</summary>
 <div class="s6-causes">${[[de,'انخفاض المصروفات','e'],[ds,'ارتفاع المبيعات','s']].map(([n,t,k])=>`<button data-s6-driver="${k}"><span>${t}</span><i><b style="width:${100*n/df}%"></b></i><strong>${money(n)}</strong></button>`).join('')}
 <div>زيادة الفائض <strong>${money(df)}</strong></div></div></details>`:'';
 return summaryMetrics(v)+'<div class="s6-context">'+context(v)+drivers+'</div>'+checkpoints()+
  financeStory(v)+'<div class="s6-duo">'+badge11()+breakdown(v)+'</div>';
}
// Limit the search index to the signed-in user's active dashboard. Read document
// names on demand using the same access path as the documents page.
function installWorkspace(grant){
 if(!window.NaseemWorkspace)return null;
 const d=desk;
 async function fileTitles(){
  if(!d||!d.alive)return [];
  const [seed,privateFiles]=await Promise.allSettled([d.seeds.length?d.seeds:packed7(d,'index').then(data7),load7(d,'files')]);
  if(!d.alive||d!==desk)return [];
  const meta=new Map(entries11(d,'documentMeta').map(r=>[r.fileKey,r]));
  const group=(rows,seed)=>rows.map(f=>{
   const m=meta.get(seed?'source:'+f.name:'upload:'+f.id);
   return {name:f.name,title:f.title||f.name,archive:!!m?.archived,cat:m?.cat||f.cat};
  });
  return group(seed.value||d.seeds,true).concat(group(privateFiles.value||d.files,false));
 }
 const panel=window.NaseemWorkspace({
  uid:grant.uid,tabs:d?tabs.map((t,i)=>i===2?'ذكاء السوق وتخطيط الإنتاج':t):tabs,admin:!!d,safe,view:()=>state.tab,go:switchPage,
  docs:fileTitles,help:query=>accountBar?.suggest(query)||[],
  items(){
   const rows=[];
   data.units.forEach((unit,i)=>rows.push({title:site(i),type:'موقع',hint:nice(i),open:()=>d?openStockSite(unit.name):switchPage(1,()=>{state.scope=String(i);state.yr=2026;state.range='auto'})}));
   const facts=d?.stock11.field14?.current('',today11())||[];
   const seen=new Set();
   for(const {item,site,confirmed} of facts){
    if(!confirmed||!item?.name)continue;
    const key=JSON.stringify([site,item.name,item.barcode]);
    if(seen.has(key))continue;
    seen.add(key);
    rows.push({title:item.name,type:'الرصيد الفعلي',hint:[site,item.barcode].filter(Boolean).join(' · '),open:()=>goBalance11(d,site,item.name)});
   }
   data.stock.sheets.forEach((w,i)=>{
    const unique=new Set();
    for(const r of w.rows){
     const title=String(r.name||r.barcode||'').trim();
     if(!title)continue;
     const token=JSON.stringify([title,r.barcode]);
     if(unique.has(token))continue;
     unique.add(token);
     rows.push({title,hint:[w.name,r.barcode].filter(Boolean).join(' · '),type:'ورقة جرد',open:()=>{
      switchPage(6,()=>{focusSheet=i;resetStock();sheetQuery=title});
      if($('#wsSources'))$('#wsSources').open=true;
      const box=$('#stockRows');box.open=true;box.scrollIntoView({block:'start'});
     }});
    }
   });
   return rows;
  },
  file(f){
   if(!d?.alive)return;
   switchPage(9,()=>{d.documentView={query:f.name,archive:f.archive,seek:true}});
  },
  follow(){
   const audit=auditList(),x=d?.stock11;
   const issues=x?.loaded&&x.field14?flow14.totals(x.field14.current('',today11())).review.length:0;
   const list=[
    ['ملاحظات تحتاج قرارا',audit.filter(n=>n.lane==='decision').length,()=>{
      switchPage(8,()=>{reviewGroup='all';reviewQuery=''});
      const box=$('.av-story');if(box){box.dataset.lane='decision';reviewRows()}
    }],
    ['رواتب غير مدخلة',data.people.totals.missing,()=>{
      switchPage(7,()=>{personView='roster';siteIndex='all';workerQuery='';payState='nopay'});
      const box=$('#hrRows');if(box){box.open=true;box.scrollIntoView({block:'start'})}
    }],
    ['بنود خارج الرصيد المعتمد',issues,()=>goBalance11(d)],
    ['عمليات بانتظار المزامنة',x?.pending.size,()=>switchPage(12)],
    ['التحقق من النسخة الاحتياطية',x?.backupError?1:0,()=>switchPage(6)],
    ['كل ملاحظات المراجعة',audit.length,()=>switchPage(8,()=>{reviewGroup='all';reviewQuery=''})]
   ];
   return list.filter(([,n])=>n>0);
  },
  refresh(){if(!d)return; if([...d.stock11.pending.values()].some(r=>r.conflict))switchPage(12);else refresh11(d)}
 });
 panel.page(state.tab,false);
 return panel;
}


function installAccount(grant) {
 const area=$('#account'),store=authClient;
 const events=new AbortController(),opts={signal:events.signal};
 const alive=()=>!events.signal.aborted && currentId===grant.uid && isOpen;
 area.innerHTML='<div class="who">'+glyph('ContactRound')+'<bdi></bdi><span role="status" class="connection"></span></div>'+
  '<time class="today-strip" title="بتوقيت الرياض"><strong></strong><span class="hijri"></span><span class="gregorian"></span></time>'+
  (desk?'<button type="button" id="tasksBtn" aria-haspopup="dialog" aria-label="المهام" title="المهام" hidden>'+ic('steps')+'<span>المهام</span></button>':'')+
  '<button type="button" id="openGuide" aria-label="دليل الاستخدام" title="دليل الاستخدام" aria-haspopup="dialog">'+ic('info')+'<span>الدليل</span></button>';
 device?.mount(area);
 const name=area.querySelector('bdi'),date=area.querySelector('time'),net=area.querySelector('.connection');
 name.title=name.textContent=grant.name;
 const zone={timeZone:'Asia/Riyadh',numberingSystem:'latn'};
 const weekday=new Intl.DateTimeFormat('ar-SA',{...zone,weekday:'long'});
 const calendar=calendar=>new Intl.DateTimeFormat('ar-SA',{...zone,calendar,day:'numeric',month:'long',year:'numeric'});
 const gregorian=calendar('gregory'),hijri=calendar('islamic-umalqura');
 const iso=new Intl.DateTimeFormat('sv-SE',{...zone,calendar:'gregory',year:'numeric',month:'2-digit',day:'2-digit'});
 function today(){
  const now=new Date(),day=iso.format(now);
  if(date.dateTime===day)return;
  date.dateTime=day;
  date.querySelector('strong').textContent=weekday.format(now);
  date.querySelector('.hijri').textContent=hijri.format(now);
  date.querySelector('.gregorian').textContent=gregorian.format(now)+' م';
 }
 document.addEventListener('visibilitychange',today,opts);
 today();
 const clock=setInterval(today,60000);
 const notes=desk?developmentNotes(grant,desk,alive):null;
 const guide=usageGuide(grant,store,alive,opts);
 let assistant;
 const team=desk;
 // The existing tour stays usable if the extra module cannot be loaded.
 import(new URL('assistant.js?v=8',rootURL).href).then(({mountAssistant})=>{
  if(!alive())return;
  assistant=mountAssistant({
   trigger:$('#openGuide'),tour:guide.start,admin:!!team,tab:()=>state.tab,
   alive:()=>alive()&&team===desk&&!expire(),
   site:()=>team?.alive&&plan11(team)?.profile?.site||'',
   beds(){
    const plan=team?.alive&&plan11(team);
    return plan?.zones?.filter(z=>z.id==='main-'+z.number&&!z.demo&&!z.readOnly)
     .map(z=>({id:z.id,number:z.number,name:z.name||''}))||[];
   },
   journal:assistantJournal(grant,alive),
   go(id){
    if(!alive()||expire()||team!==desk)return;
    if(![0,4,7,8].includes(id)&&!(team&&[6,9,12,14].includes(id)))return;
    if(id===14)switchPage(id,()=>{team.selectedSite='';team.focusBed=''});
    else switchPage(id);
   }
  });
 }).catch(()=>{});

 function connected(ok){
  if(!alive())return;
  const online=ok&&navigator.onLine;
  net.dataset.online=String(online);
  net.textContent=online?'متصل':'غير متصل';
  if(online)notes?.refresh();
 }
 connected(true);
 window.addEventListener('offline',()=>connected(false),opts);
 window.addEventListener('online',()=>{
  net.textContent='جار الاتصال';
  lastCheck=0;verify();
 },opts);
 return {connected,suggest:q=>assistant?.suggest(q)||[],loadFeedback:notes?.refresh,filterFeedback:notes?.filter,close(){
  events.abort();clearInterval(clock);assistant?.remove();guide.remove();notes?.remove();area.replaceChildren();
 }};
}
function guideReferences(){
 const group=(title,rows)=>`<h3>${title}</h3><ul>${rows.map(([repo,name,benefit])=>
  `<li><a href="https://github.com/${repo}" target="_blank" rel="noopener noreferrer"><bdi dir="ltr">${name}</bdi></a> ${benefit}</li>`).join('')}</ul>`;
 return `<details class="tour-research"><summary>معلومات التطوير</summary>
  ${group('أدوات مستخدمة في النسيم',[
   ['SheetJS/sheetjs','SheetJS','لقراءة ملفات Excel وتحويل أوراقها إلى جداول للمعاينة. تبقى كميات الملف مرجعا حتى اعتماد الجرد.'],
   ['firebase/firebase-js-sdk','Firebase','لتسجيل الدخول وحفظ السجلات ومزامنتها بين الأجهزة.']
  ])}
  ${group('أفكار استرشدنا بها في تنظيم الجرد',[
   ['farmOS/farmOS/blob/c5c2b5933f42f062d8e6499095dcbc5b227c33a2/modules/core/inventory/src/AssetInventory.php#L130-L190','farmOS','نبدأ من آخر عد لكل مقاس ثم نطبق حركاته اللاحقة. إعادة العد تحدد الرصيد الجديد، والدفعة المستقلة تضاف إلى الموجود.'],
   ['frappe/erpnext/blob/develop/erpnext/stock/doctype/stock_reconciliation/stock_reconciliation.py#L880-L905','ERPNext','مطابقة الصنف والمقاس والموقع والحوض، وكشف التكرار وعرض فرق الكمية أثناء الاستيراد.'],
   ['odoo/odoo/blob/18.0/addons/stock/models/stock_quant.py#L121-L192','Odoo','المتاح يساوي الموجود ناقص المحجوز. الفرق يساوي العد الفعلي ناقص المتوقع بالحركات.']
  ])}
  ${group('مراجع للتحقق والاختبار',[
   ['catamphetamine/read-excel-file','read-excel-file','راجعنا طريقة فحص أعمدة المصنف. احتفظنا بقارئ النسيم الحالي لتقليل حجم التحميل.'],
   ['colinhacks/zod','Zod','للتحقق من رقم الحوض والكمية ووحدة القياس عند الإدخال.'],
   ['microsoft/playwright','Playwright','لتجربة المسار من إرسال العامل للجرد إلى ظهور الكمية على الخريطة بعد الاعتماد.'],
   ['dubzzz/fast-check','fast-check','لتجربة توزيعات مختلفة والتأكد من ثبات مجموع الشتلات في الساحة والأحواض.'],
   ['firebase/quickstart-testing','Firebase','لاختبار صلاحيات العامل والمدير ببيانات تجريبية.']
  ])}
 </details>`;
}
function usageGuide(grant,store,alive,opts){
 const trigger=$('#openGuide'),guide=document.createElement('dialog');
 const steps=[
  ['البحث والتنقل','اضغط أيقونة السؤال بجوار اسمك واسأل «مساعد النسيم» عن أي خطوة. ابحث عن نبات أو موقع أو مستند من العدسة، أو اضغط Ctrl + K. ثبّت أقسامك بالنجمة. يعرض الجرس ما يحتاج متابعة، ويخفي وضع التركيز أدوات التنقل مؤقتا.',4],
  ['ابدأ بالملخص','راجع المبيعات والمصروفات والفائض. اختر المزارع أو منافذ البيع لمقارنة المواقع.',4],
  ...(grant.canImport?[
   ['موقع النباتات','من «الجرد» اختر «كل المواقع»، ثم من «بانتظار تحديد المزرعة» اختر المزرعة ثم راجع الكمية واعتمد الجرد. البنود التي لم يحدد لها حوض تظهر في ساحة المزرعة.',6],
   ['المواقع والخرائط','اختر المزرعة أو الفرع من قائمة الموقع. حدد حوضا للجرد أو لتعديل اسمه. للتوزيع اسحب الصنف من الساحة إلى الحوض، أو اضغط الصنف ثم الحوض، وراجع الكمية. أدوات الرسم في «إدارة الخريطة».',14]
  ]:[]),
  ['قارن النتائج','افتح «المالية» ثم «أداء المواقع» واختر الموقع والسنة والفترة. للرجوع إلى مصدر الرقم افتح «المزيد» ثم «المراجعة».',0],
  ['أقسام إضافية','تجد «سوات» و«الأولويات» في «المزيد» ثم «التخطيط». ويضم «المزيد» المراجعة والسوق'+(grant.canImport?' وفريق العمل والاتفاق والمستندات والصور.':'.'),'more'],
  ...(grant.canImport?[
   ['أرسل رابط الجرد','من «الجرد» اختر «جرد جديد» ثم «رابط للعامل». للمشاتل اختر الفرع وابحث بالاسم أو رقم المنتج أو التسلسلي أو الباركود. راجع مقترحات الأصناف عند الاعتماد. لتحديد حوض بعينه اختره من الخريطة واضغط «بدء جرد الحوض». راجع «طلبات الاعتماد» ثم اعتمد الجرد لتحديث الخريطة. تجد الروابط السابقة في «سجل الجرد».',6],
   ['راجع حركة المخزون','اختر «تفاصيل الرصيد» من «الأرصدة» لمراجعة الجرد والحركات. الأرصدة التجريبية في «تجريبي سابق».',12],
   ['استيراد الجرد','عند رفع جدول اختر تصنيف «جرد». راجع الفرق واختر إعادة العد أو إضافة دفعة مستقلة. يتغير الرصيد بعد الاعتماد والمزامنة.',9],
   ['إدارة البيانات','من «الجرد» افتح «المزيد» بجوار «جرد جديد» ثم «إدارة البيانات» لتصدير الجداول أو استعادة نسخة. تحفظ نسخة يومية عند فتح المنصة ومزامنتها. تصفير التجريبي مستقل عن الفعلي.',6],
   ['المهام والتطوير','افتح «المهام» ثم اختر «مهمة» أو «ملاحظة». افتح الملاحظة واضغط «إسناد كمهمة» عند الحاجة. اختر المسؤول من فريق العمل أو اكتب اسما آخر.',null],
   ['راجع ملاحظات الفريق','افتح «المزيد» ثم «المراجعة». في «ملاحظات التطوير» ابحث بالنص أو باسم الكاتب أو الملف. اضغط اسم المرفق لمعاينته أو تحميله. يراها مديرو المنصة.',8],
   ['أسماء النباتات وصورها','افتح «المستندات والصور». من «أسماء النباتات وصورها» أضف نباتا، أو عدل اسمه وصورته. يمكنك استعادة ما حذفته من «المحذوفة». على الجوال افتح «المزيد» لبقية الأقسام.',9]
  ]:[])
 ];
 guide.className='personal-dialog tour';
 guide.setAttribute('aria-labelledby','stepTitle');
 guide.innerHTML='<div class="tour-top"><span>دليل الاستخدام</span><button type="button" class="skip">تخطي</button></div>'+
 '<div class="tour-track"></div><div class="tour-copy" aria-live="polite"><h2 id="stepTitle"></h2><p></p></div>'+
 guideReferences()+
 '<div class="tour-end"><button type="button" class="next">التالي</button><button type="button" class="prev">السابق</button><small></small></div>';
 const el=s=>guide.querySelector(s),prev=el('.prev'),next=el('.next');
 const ring=document.createElement('div');
 ring.className='tour-ring';ring.hidden=true;
 document.body.append(ring,guide);
 let index=0,manual=false;
 const remember='alnaseem.guide.1.'+grant.uid;
 function position(){
  if(!guide.open)return;
  const id=steps[index][2],target=id===null?$('#tasksBtn'):$('#tabs [data-tab="'+id+'"]');
  const marker=id==='more'||target?.closest('[hidden]')?$('#tabs .s6-more-nav'):target;
  const r=marker?.getBoundingClientRect();
  ring.hidden=!r||!r.width||r.top<0||r.bottom+guide.offsetHeight+32>innerHeight;
  guide.style.top=ring.hidden?'':(r.bottom+14)+'px';
  guide.classList.toggle('anchored',!ring.hidden);
  if(!ring.hidden) Object.assign(ring.style,{width:r.width+4+'px',height:r.height+4+'px',top:r.top-2+'px',left:r.left-2+'px'});
 }
 const references=el('.tour-research');
 references.ontoggle=position;
 function step(i){
  references.open=false;guide.scrollTop=0;
  index=i;const [title,copy]=steps[i],last=i===steps.length-1;
  el('h2').textContent=title;el('p').textContent=copy;
  el('small').textContent=(i+1)+' من '+steps.length;
  el('.tour-track').style.setProperty('--done',100*(i+1)/steps.length+'%');
  prev.hidden=i===0;next.textContent=last?'إنهاء':'التالي';
  if(!guide.open)guide.showModal();
  next.focus({preventScroll:true});position();
 }
 const close=()=>{ring.hidden=true;guide.close()};
 next.onclick=()=>index+1===steps.length?close():step(index+1);
 prev.onclick=()=>step(index-1);
 el('.skip').onclick=close;
 guide.onclose=()=>{ring.hidden=true};
 const start=()=>{manual=true;step(0)};
 trigger.onclick=start;
 window.addEventListener('resize',position,opts);
 function show(first){
  if(!alive())return;
  if(first&&!manual){
   if(document.querySelector('dialog[open]'))return;
   step(0);
  }
  try{localStorage.setItem(remember,'1')}catch{}
 }
 let seen=false;
 try{seen=localStorage.getItem(remember)==='1'}catch{}
 if(!seen)store.firstVisit(grant.uid).then(show).catch(()=>show(true));
 return {start,remove(){ring.remove();guide.remove()}};
}

// Unmatched questions are kept only when the user chooses Save. No search
// history is sent to the service or included in dashboard backup/export.
function assistantJournal(grant,alive){
 const slot='alnaseem.questions.1.'+grant.uid;
 let material;
 const key=()=>material??=deskKey(grant.noteSecret);
 const read=async()=>{
  const text=localStorage.getItem(slot);
  if(!text||!alive())return [];
  const items=data7(await open7(await key(),'questions',grant.uid,raw(text)));
  if(!alive()||!Array.isArray(items))return [];
  return items.filter(v=>typeof v==='string'&&v.length<=180).slice(0,10);
 };
 return {read,async save(value){
  if(!alive())return [];
  if(!value){localStorage.removeItem(slot);return []}
  const items=[value,...(await read()).filter(v=>v!==value)].slice(0,10);
  const box=await wrap7(await key(),'questions',grant.uid,json7(items));
  if(!alive())return [];
  localStorage.setItem(slot,btoa(String.fromCharCode(...box)));
  return items;
 }};
}

function feedbackTable(){
 return `<div class="review-feed-bar"><span class="feed-info" role="status"></span><select class="task-filter" aria-label="تصفية مهام التطوير"><option value="">الكل</option><option value="mine">مهامي</option><option value="none">دون مهمة</option><option value="open">جديدة</option><option value="doing">قيد التنفيذ</option><option value="blocked">متعثرة</option><option value="late">متأخرة</option><option value="done">مكتملة</option></select><button type="button" class="action refresh">تحديث</button></div>
 <div class="feed" role="region" tabindex="0" aria-label="سجل ملاحظات التطوير">
  <table class="feedback-table" aria-label="ملاحظات التطوير من الأحدث إلى الأقدم" hidden>
   <thead><tr><th scope="col">الملاحظة</th><th scope="col">القسم</th><th scope="col">الكاتب</th><th scope="col">التاريخ والوقت</th><th scope="col">المهمة والمسؤول</th></tr></thead>
   <tbody></tbody>
  </table>
  <div class="feed-empty"></div>
 </div>`;
}

// Keep the whole post within a single transaction. The feed reads metadata only.
const noteMaxFiles=5,noteMaxBytes=5*1024*1024;
const paperclip='<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="m20.5 11.5-8.9 8.9a6 6 0 0 1-8.5-8.5l9.5-9.5a4 4 0 0 1 5.7 5.7l-9.5 9.5a2 2 0 1 1-2.8-2.8l8.5-8.5"/></svg>';
function noteFiles(value){
 if(!Array.isArray(value))return [];
 const files=[];
 let total=0;
 for(const f of value.slice(0,noteMaxFiles)){
  if(typeof f?.id!=='string'||!/^[a-f0-9]{32}$/.test(f.id)||typeof f.name!=='string')continue;
  if(!Number.isSafeInteger(f.size)||f.size<=0||total+f.size>noteMaxBytes||f.parts!==Math.ceil(f.size/partSize))continue;
  total+=f.size;
  files.push({id:f.id,name:safeName7(f.name)||'مرفق',size:f.size,parts:f.parts,cat:'مرفق ملاحظة التطوير'});
 }
 return files;
}
async function packNoteFiles(files,key,live){
 const attachments=[],blocks=[];
 for(const file of files){
  const id=uid7(),parts=Math.ceil(file.size/partSize);
  attachments.push({id,name:safeName7(file.name)||'مرفق',size:file.size,parts});
  for(let i=0;i<parts;i++){
   if(!live())throw Error('lock');
   blocks.push(await fileBlock7(key,id,file,i));
  }
 }
 return {attachments,blocks};
}
function taskChanges(grant,workspace,live,refresh){
 const records=workspace.stock11.records;
 const active=t=>t?.kind==='developmentTask'||t?.kind==='teamTask';
 function guard(){
  if(!live()||grant.canImport!==true)throw Error('lock');
  if(!navigator.onLine)throw Error('offline');
 }
 async function write(task,blocks){
  guard();
  const saved=await write11(workspace,task,task.rev||0,blocks);
  if(!live())throw Error('lock');
  if((records.get(saved.id)?.rev||0)<saved.rev)records.set(saved.id,saved);
  if(saved.note)refresh();
  return saved;
 }
 async function removeTask(task){
  guard();
  const current=records.get(task?.id);
  if(!active(current)||current.id!==task.id||current.kind!==task.kind||current.note!==task.note||
     !Number.isSafeInteger(current.rev)||current.rev<1||current.rev!==task.rev)throw Error('conflict');
  // Keep a higher revision at the same key so stale clients cannot resurrect the thread.
  // The source note lives separately in feedback and can be assigned again.
  return write({id:current.id,rev:current.rev,kind:'deletedTask',note:current.note,
   by:grant.name,updated:new Date().toISOString()},[]);
 }
 return {
  records:()=>[...records.values()].filter(active),
  removeTask:grant.canImport===true?removeTask:undefined,
  removedRev(id){
   const t=records.get(id);
   return t?.kind==='deletedTask'?t.rev:0;
  },
  async save(task,files){
   guard();
   const previous=records.get(task.id);
   // Only reassigning the original note can reuse a deleted task's deterministic key.
   const reassign=previous?.kind==='deletedTask'&&task.kind==='developmentTask'&&task.note;
   if(!active(task)||(previous?.rev||0)!==(task.rev||0))throw Error('conflict');
   if(previous&&(previous.note!==task.note||previous.kind!==task.kind&&!reassign))throw Error('conflict');
   const {attachments,blocks}=await packNoteFiles(files,await workspace.key,live);
   if(attachments.length){
    task.messages.at(-1).files=attachments.map((f,i)=>({...f,type:files[i].type.split(';')[0]}));
   }
   return write(task,blocks);
  }
 };
}
function developmentNotes(grant,workspace,alive){
 const dialog=document.createElement('dialog');
 dialog.className='personal-dialog feedback';
 dialog.setAttribute('aria-labelledby','feedbackTitle');
 dialog.innerHTML='<div class="tour-top"><h2 id="feedbackTitle">ملاحظة تطوير</h2><button type="button" class="done">إغلاق</button></div>'+
  '<form><label for="suggestion"></label><textarea id="suggestion" required maxlength="1600" placeholder="ما الذي تقترح تحسينه؟"></textarea>'+
  '<div class="note-upload"><input type="file" hidden multiple aria-label="اختيار المرفقات">'+
  '<button type="button" class="note-add" aria-describedby="noteLimit">'+paperclip+'إرفاق صورة أو ملف</button>'+
  '<small id="noteLimit">اختياري · حتى '+noteMaxFiles+' ملفات بإجمالي 5 ميغابايت</small></div>'+
  '<div class="note-pending" aria-live="polite"></div><div class="note-error" role="alert"></div>'+
  '<div class="tour-end"><button type="submit" class="next" disabled>إضافة الملاحظة</button><span role="status"></span></div></form>';
 document.body.append(dialog);
 const el=q=>dialog.querySelector(q),field=el('textarea'),send=el('[type=submit]'),status=el('[role=status]');
 const api=workspace.storage.feedback;
 const choose=el('.note-add'),picker=el('[type=file]'),pending=el('.note-pending'),problem=el('.note-error');
 const draft=[],viewer=document.createElement('div');
 viewer.className='d7 note-viewer';$('#app').append(viewer);
 const cache=new Map();
 const date=new Intl.DateTimeFormat('en-GB',{day:'2-digit',month:'2-digit',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Asia/Riyadh'});
 let section=0,entry='',posting=false,sequence=0,items=null;
 const live=()=>alive()&&workspace.alive;
 const preview={container:viewer,active:live,d:workspace,token:{urls:new Set()}};
 const context=()=>{el('label').textContent=grant.name+' · '+tabs[section]};
 const views=()=>[$('#reviewFeedback')].filter(Boolean);
 const states={open:'جديدة',doing:'قيد التنفيذ',blocked:'متعثرة',done:'مكتملة'};
 let tasksReady=false;
 const late=t=>t?.due&&t.state!=='done'&&t.due<today11();
 const taskButton=$('#tasksBtn');
 const tasks=window.NaseemTaskChat?.mount({
  button:taskButton,me:grant.name,live,today:today11,uid:uid7,
  people:()=> (data.people?.sites||[]).map(s=>({site:s.site,rows:(s.rows||[]).filter(r=>r.named&&r.display)
   .map(({display,role,site})=>({named:true,display,role,site}))})),
  names:()=>[...cache.values()].map(n=>n.author),
  addNote,readNotes:readPosts,
  ...taskChanges(grant,workspace,live,refresh),
  async read(){
   if(!live()||!navigator.onLine||!await readFarmMeta11(workspace)||!live())throw Error('offline');
  },
  onRefresh(fn){workspace.refreshTasks=fn},
  async readCurrent(id){
   if(!live()||!/^z_n11_b_[a-f0-9]{32}$/.test(id))return;
   const [row]=await workspace.storage.list('decisions',id);
   const records=workspace.stock11.records;
   const fresh=()=>live()&&row?.id===id&&row.rev>(records.get(id)?.rev||0);
   if(!fresh())return;
   const task=await read11(workspace,row);
   if(fresh())records.set(id,task);
  },
  async source(id){
   if(!live())throw Error('lock');
   const note=cache.get(id)||(await readPosts()).find(item=>item.id===id);
   if(!note)throw Error('missing');
   return note;
  },
  sourceFile:file=>live()&&preview7(preview,file),
  readFile(file){
   const [safe]=noteFiles([file]);
   if(!live()||!safe)throw Error('missing');
   return bytes7(workspace,safe);
  },
  async idFor(note){
   return prefix11+'b_'+(note?await hashStock11(['developmentTask',workspace.workspaceId,note]):uid7());
  }
 });
 if(tasks&&new URLSearchParams(location.search).get('section')==='tasks')tasks.open();
 function taskEditor(item){
  if(!live()||!tasksReady)return;
  if(item.task)tasks.open(item.task.id);
  else tasks.create(item);
 }
 function noteRow(item){
  const tr=document.createElement('tr');
  const cell=text=>{
   const td=document.createElement('td');td.textContent=text;tr.append(td);return td;
  };
  const note=cell(''),copy=document.createElement('span');
  copy.className='note-copy';copy.dir='auto';note.append(copy);
  const text=item.text.trim(),compact=text.replace(/\s+/g,' '),chars=Array.from(compact);
  if(chars.length>62||text.includes('\n')){
   const preview=chars.length>62?chars.slice(0,58).join('').trimEnd()+'…':compact;
   const more=document.createElement('button');
   more.className='note-more';more.type='button';
   function show(open){
    copy.textContent=open?text:preview;
    more.textContent=open?'طي':'المزيد';
    more.setAttribute('aria-expanded',String(open));
    more.setAttribute('aria-label',open?'طي الملاحظة':'عرض الملاحظة كاملة');
   }
   show(false);more.onclick=()=>show(more.getAttribute('aria-expanded')!=='true');note.append(more);
  }else copy.textContent=compact;
  for(const file of item.attachments){
   const open=document.createElement('button');
   open.type='button';open.className='note-attachment';
   open.setAttribute('aria-haspopup','dialog');
   open.title='معاينة أو تحميل '+file.name;
   open.innerHTML=paperclip+'<bdi></bdi><small dir="ltr">'+size7(file.size)+'</small>';
   open.querySelector('bdi').textContent=file.name;
   open.onclick=()=>{if(live())preview7(preview,file)};
   note.append(open);
  }
  cell(item.zone);
  cell(item.author).dir='auto';
  const stamp=document.createElement('time');
  stamp.dir='ltr';stamp.textContent=item.date;stamp.dateTime=item.iso;
  cell('').append(stamp);
  const task=item.task,action=document.createElement('button');
  action.type='button';action.className='task-link';action.disabled=!tasksReady||!tasks||(!task&&item.unavailable);
  action.dataset.state=late(task)?'late':task?.state||'none';
  action.textContent=!tasksReady?'تعذر تحميل المهام':task?states[task.state]+' · '+task.owner:'+ مهمة';
  action.onclick=()=>taskEditor(item);
  const td=cell('');td.append(action);
  if(task){
   const info=document.createElement('small');
   info.textContent=[task.work===item.text?'':task.work,late(task)?'متأخرة':null,task.due].filter(Boolean).join(' · ');
   info.title=task.work;td.append(info);
  }
  return tr;
 }
 // The review table reuses the same read-only notes as the task inbox.
 function draw(panel){
  if(!items||!live()||!panel)return;
  const q=plain(reviewQuery);
  const selector=panel.querySelector('.task-filter');
  selector.onchange=()=>draw(panel);
  const k=selector.value;
  const shown=items.filter(item=>{
   const t=item.task;
   if(k&&!(k==='none'?!t:k==='mine'?t?.owner===grant.name:k==='late'?late(t):t?.state===k))return false;
   return !q||item.search.includes(q)||t&&plain([t.owner,t.work,states[t.state],t.due].join(' ')).includes(q);
  });
  const count=q||k?num(shown.length)+' من '+num(items.length):num(items.length);
  panel.querySelector('bdi').textContent=count;
  if(q&&shown.length)panel.open=true;
  const table=panel.querySelector('.feedback-table'),body=table.querySelector('tbody');
  const rows=shown.map(item=>item.review??=noteRow(item));
  if(rows.length!==body.children.length||rows.some((r,i)=>r!==body.children[i]))body.replaceChildren(...rows);
  table.hidden=!rows.length;
  panel.querySelector('.feed-empty').textContent=rows.length?'':items.length?'لا توجد ملاحظات تطوير مطابقة.':'لا توجد ملاحظات تطوير حتى الآن.';
  panel.querySelector('.feed-info').textContent='الأحدث أولا';
 }
 const filter=()=>draw($('#reviewFeedback'));
 async function readPosts(){
  const key=await workspace.key,rows=await api.list();
  if(!live())throw Error('lock');
  await Promise.all(rows.map(async row=>{
   if(cache.has(row.id))return;
   const item=await decodeNote(key,row);
   if(live())cache.set(item.id,item);
  }));
  if(!live())throw Error('lock');
  return [...cache.values()].sort((a,b)=>b.iso.localeCompare(a.iso));
 }
 async function decodeNote(key,row){
    const item={id:row.id,author:row.author,zone:'',attachments:[],date:date.format(row.at).replace(',',''),iso:new Date(row.at).toISOString()};
    try{
     const note=data7(await open7(key,'feedback',row.id,row.box));
     item.zone=note.section===10?'ملاحظة سابقة':tabs[note.section]||'المنصة';
     item.text=String(note.text||'');
     item.attachments=noteFiles(note.attachments);
    }catch{item.unavailable=true;item.text='تعذر فتح هذه الملاحظة.'}
    item.search=plain([item.author,item.date,item.zone,item.text,...item.attachments.map(f=>f.name)].join(' '));
    return item;
 }
 async function refresh(){
  if(!live()||!views().length)return;
  const ticket=++sequence;
  for(const panel of views()){
   draw(panel);
   panel.querySelector('.feed-info').textContent='جار تحديث الملاحظات…';
   panel.querySelector('.refresh').disabled=true;
  }
  try{
   if(!navigator.onLine)throw Error('offline');
   const [loaded,ok]=await Promise.all([readPosts(),readFarmMeta11(workspace)]);
   if(!live()||ticket!==sequence)return;
   const byNote=new Map([...workspace.stock11.records.values()].filter(r=>r.kind==='developmentTask').map(t=>[t.note,t]));
   for(const item of loaded){
    const task=byNote.get(item.id);
    if(tasksReady!==ok||task?.rev!==item.task?.rev)item.review=null;
    item.task=task;
   }
   tasksReady=ok;items=loaded;
   for(const panel of views()){
    draw(panel);
    panel.querySelector('.refresh').textContent='تحديث';
   }
  }catch{
   if(!live()||ticket!==sequence)return;
   for(const panel of views()){
    if(!items)panel.querySelector('bdi').textContent='تعذر التحميل';
    panel.querySelector('.feed-info').textContent='تعذر التحديث. تحقق من الاتصال.';
    panel.querySelector('.refresh').textContent='إعادة المحاولة';
   }
  }finally{
   if(live()&&ticket===sequence)for(const panel of views())panel.querySelector('.refresh').disabled=false;
  }
 }
 const hint='تظهر الملاحظة ومرفقاتها لمديري المنصة';
 function clearFiles(){
  for(const item of draft)if(item.url)URL.revokeObjectURL(item.url);
  draft.length=0;picker.value='';pending.replaceChildren();problem.textContent='';
 }
 function addFiles(files){
  if(!live()||posting||!files.length)return;
  const selected=[...files];
  if(draft.length+selected.length>noteMaxFiles){problem.textContent='يمكنك إرفاق 5 ملفات كحد أقصى.';return}
  if(selected.some(f=>!f.size)){problem.textContent='اختر ملفات غير فارغة.';return}
  const total=draft.reduce((n,d)=>n+d.file.size,0)+selected.reduce((n,f)=>n+f.size,0);
  if(total>noteMaxBytes){problem.textContent='يتجاوز مجموع المرفقات 5 ميغابايت. اختر ملفات أصغر.';return}
  problem.textContent='';entry='';status.textContent=hint;
  for(const file of selected){
   const item={file},name=safeName7(file.name)||'مرفق';
   const tile=document.createElement('div');
   tile.innerHTML=paperclip+'<bdi></bdi><small dir="ltr">'+size7(file.size)+'</small><button type="button">×</button>';
   tile.querySelector('bdi').textContent=name;
   if(class7(suffix7(name))==='pic'){
    const thumb=document.createElement('img');thumb.alt='';
    thumb.onerror=()=>thumb.remove();
    thumb.src=item.url=URL.createObjectURL(file);
    tile.querySelector('svg').replaceWith(thumb);
   }
   const remove=tile.querySelector('button');
   remove.setAttribute('aria-label','إزالة '+name);remove.title='إزالة المرفق';
   remove.onclick=()=>{
    if(posting)return;
    if(item.url)URL.revokeObjectURL(item.url);
    draft.splice(draft.indexOf(item),1);tile.remove();entry='';
    problem.textContent='';status.textContent=hint;choose.focus();
   };
   draft.push(item);pending.append(tile);
  }
 }
 choose.onclick=()=>picker.click();
 picker.onchange=()=>{addFiles(picker.files);picker.value=''};
 field.onpaste=e=>{
  if(e.clipboardData?.files.length){e.preventDefault();addFiles(e.clipboardData.files)}
 };
 const form=el('form');
 form.ondragover=e=>{if(e.dataTransfer?.types.includes('Files'))e.preventDefault()};
 form.ondrop=e=>{if(e.dataTransfer?.files.length){e.preventDefault();addFiles(e.dataTransfer.files)}};
 function addNote(){
  if(!live()||posting||dialog.open)return;
  if(!field.value.trim()&&!draft.length){section=state.tab;status.textContent=hint}
  context();dialog.showModal();field.focus();
 }
 dialog.oncancel=e=>{if(posting)e.preventDefault()};
 field.oninput=()=>{entry='';send.disabled=!field.value.trim();status.textContent=hint};
 form.onsubmit=async event=>{
  event.preventDefault();
  const text=field.value.trim();
  if(posting||!text||!live())return;
  if(!navigator.onLine){status.textContent='غير متصل. أعد الإرسال عند الاتصال.';return}
  posting=field.readOnly=send.disabled=choose.disabled=picker.disabled=true;
  for(const b of pending.querySelectorAll('button'))b.disabled=true;
  status.textContent=draft.length?'جار حفظ الملاحظة والمرفقات…':'جار الإضافة…';
  entry ||= uid7();
  try{
   const key=await workspace.key;
   const {attachments,blocks}=await packNoteFiles(draft.map(d=>d.file),key,live);
   const note={section,text};
   if(attachments.length)note.attachments=attachments;
   const box=await wrap7(key,'feedback',entry,json7(note));
   if(!live())return;
   await api.post(entry,box,grant.uid,grant.name,blocks);
   if(!live())return;
   const saved=await decodeNote(key,{id:entry,author:grant.name,at:new Date(),box});
   if(!live())return;
   cache.set(saved.id,saved);
   clearFiles();entry=field.value='';section=state.tab;context();
   status.textContent=attachments.length?'تم حفظ الملاحظة ومرفقاتها':'تم حفظ الملاحظة';
   const panel=$('#reviewFeedback');
   if(panel)panel.open=true;
   dialog.close();tasks?.posted(saved);refresh();
  }catch(err){if(live())status.textContent=err.code?error7(err):'لم تتأكد الإضافة. أعد المحاولة.'}
  finally{
   posting=field.readOnly=choose.disabled=picker.disabled=false;send.disabled=!field.value.trim();
   for(const b of pending.querySelectorAll('button'))b.disabled=false;
  }
 };
 el('.done').onclick=()=>{if(!posting)dialog.close()};
 return {refresh,filter,remove(){
  sequence++;items=null;cache.clear();clearFiles();tasks?.dispose();
  viewer.querySelectorAll('dialog[open]').forEach(d=>d.close());
  for(const url of preview.token.urls)URL.revokeObjectURL(url);
  preview.token.urls.clear();viewer.remove();dialog.remove();
 }};
}

const compactNav=window.matchMedia('(max-width:720px)');
function navMarkup(idx,narrow=compactNav.matches){
 const labels=['المالية','المواقع','السوق','التخطيط','الملخص','الأولويات','الجرد','فريق العمل','المراجعة','المستندات والصور','','ورقة الجرد','الحركة','الاتفاق','الخرائط','دليل المنتجات الموحد'];
 const icons=['bars','pin','globe','leaf','view','steps','sprout','team','audit','files7','','forms9','motion11','steps','mapPlan','files7'];
 const primary=desk?(narrow?[4,14,6,12]:[4,14,6,12,0]):(narrow?[4,6,1,0]:[4,1,6,0,7]);
 const secondary=desk?[...(narrow?[0]:[]),15,7,9,2,3,8,13]:[...(narrow?[7]:[]),2,3,8];
 const activeTab=idx===5?3:desk&&idx===11?6:desk&&idx===1?0:idx;
 const current=secondary.includes(activeTab);
 if(desk)labels[2]='ذكاء السوق';
 const title=i=>i===2&&desk?'ذكاء السوق وتخطيط الإنتاج':i===14?'المواقع والخرائط':i===3?'التخطيط':tabs[i];
 if(desk&&!narrow)labels[14]='المواقع والخرائط';
 const button=i=>`<button data-tab="${i}" type="button" aria-label="${title(i)}" title="${title(i)}"${i===activeTab?' class="on" aria-current="page"':''}>${ic(icons[i])}<span>${labels[i]}</span></button>`;
 return primary.map(button).join('')+`<button type="button" class="s6-more-nav${current?' selected':''}" aria-expanded="false" aria-controls="moreSections"${current?' aria-label="المزيد، القسم الحالي '+title(activeTab)+'"':''}>${ic('down')}<span>المزيد</span></button>
  <div id="moreSections" role="group" aria-label="أقسام إضافية" hidden>${secondary.map(button).join('')}</div>`;
}
function setMoreSections(nav,open){
 nav.querySelector('#moreSections').hidden=!open;
 nav.querySelector('.s6-more-nav').setAttribute('aria-expanded',String(open));
}
function bindNav(){
 const nav=$('#tabs'),btn=nav.querySelector('.s6-more-nav'),panel=nav.querySelector('#moreSections');
 const actions=Array.from(panel.querySelectorAll('[data-tab]'));
 btn.onclick=e=>{
  setMoreSections(nav,panel.hidden);
  if(!panel.hidden&&!e.detail)actions[0].focus();
 };
 nav.onkeydown=e=>{
  if(e.key==='Escape'&&!panel.hidden){
   e.preventDefault();setMoreSections(nav,false);btn.focus({preventScroll:true});return;
  }
  if(e.target===btn&&['ArrowDown','ArrowUp'].includes(e.key)){
   e.preventDefault();setMoreSections(nav,true);
   actions[e.key==='ArrowDown'?0:actions.length-1].focus();return;
  }
  const i=actions.indexOf(e.target);
  if(i<0)return;
  const next={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:actions.length-1}[e.key];
  if(next!=null){e.preventDefault();actions[(next+actions.length)%actions.length].focus()}
 };
 nav.onfocusout=e=>{
  if(!panel.hidden&&e.relatedTarget&&e.relatedTarget!==btn&&!panel.contains(e.relatedTarget))setMoreSections(nav,false);
 };
}
// The header persists across renders. Reflow only its controls, never an open form.
compactNav.addEventListener('change',()=>{
 const nav=$('#tabs');
 if(!isOpen||!nav?.firstElementChild)return;
 const focused=nav.contains(document.activeElement),id=document.activeElement?.dataset.tab;
 nav.innerHTML=navMarkup(state.tab);bindNav();
 if(focused)(nav.querySelector(':scope > [data-tab="'+id+'"]')||nav.querySelector('.s6-more-nav')).focus({preventScroll:true});
});
document.addEventListener('pointerdown',e=>{
 if(!isOpen)return;
 const nav=$('#tabs');
 if(!nav.contains(e.target)&&nav.querySelector('.s6-more-nav[aria-expanded="true"]'))setMoreSections(nav,false);
},{passive:true});
function morePanel(icon,title,inside,cls=''){
 return inside?`<details class="panel fold s6-fold ${cls}"><summary>${glyph(icon)}${title}${ic('down')}</summary>${inside}</details>`:'';
}
function sitePanels(v){
 const multi=v.rows.length>1;
 const table=siteTable(v);
 return ranking(v)+(multi?morePanel('Layers3','جدول المواقع',table):table)+context(v)+bridge(v)+monthly(v);
}
function detailedFinance(v){
 return stats(v)+periodStory(v)+charts(v)+context(v)+seasonalFinance(v)+morePanel('ChartColumn','مقارنة السنوات',yearChart(v))+reading(v);
}
function bindSections(idx,v){
 bindNav();
 const backToSite=$('#nsBackToSite');
 if(backToSite)backToSite.onclick=()=>openStockSite(data.units[Number(state.scope)].name);
 if(idx===1)bindSiteButtons(v);
 if(idx===4){
  $('[data-s6-pay]').onclick=()=>{
   personView='roster';siteIndex='all';workerQuery='';payState='nopay';
   switchPage(7);
   const rows=$('#hrRows');
   if(rows) {rows.open=true;rows.scrollIntoView({block:'start'})}
  };
 }
 if(idx===0){
  all('[data-s6-year]').forEach(b=>b.onclick=()=>{
   const y=+b.dataset.s6Year;
   state.yr=y;
   if(state.range==='auto'&&v.b===10&&y!==2026)state.range='nov';
   render(true);
  });
  all('[data-s6-slice]').forEach(slice=>{
   const b=all('.portions button')[+slice.dataset.s6Slice];
   if(b){
    slice.onclick=()=>b.click();
    slice.onpointerenter=()=>b.classList.add('s6-over');
    slice.onpointerleave=()=>b.classList.remove('s6-over');
    b.onfocus=b.onpointerenter=()=>slice.classList.add('s6-over');
    b.onblur=b.onpointerleave=()=>slice.classList.remove('s6-over');
   }
  });
 }
 if(idx===3){
  const buttons=all('[data-sw-filter]');
  buttons.forEach(b=>b.onclick=()=>{
   const i=b.dataset.swFilter;
   buttons.forEach(x=>x.setAttribute('aria-pressed',String(b===x)));
   all('.sw-cell').forEach((cell,j)=>cell.hidden=i!=='all'&&Number(i)!==j);
   $('.swot>.sw-grid').classList.toggle('s6-isolate',i!=='all');
   all('.sw-point').forEach(d=>d.open=i!=='all'&&!d.closest('.sw-cell').hidden);
  });
 }
}
function swChips(){
 return '<div class="s6-sw" role="group" aria-label="عوامل سوات">'+['الكل','القوة','الضعف','الفرص','التهديدات'].map((label,i)=>`<button aria-pressed="${i===0}" data-sw-filter="${i?i-1:'all'}">${glyph(['Layers3','TrendingUp','TrendingDown','Sprout','CircleAlert'][i])}${label}</button>`).join('')+'</div>';
}
// Component bars use a shared zero and the two endpoints of each running total.
function varianceGraphic(v){
 const {p,c,y}=v;
 const gain=c.s-p.s,saving=p.e-c.e,step=p.f+gain;
 const a=[
  [0,p.f,'فائض '+(y-1),'Coins',p.f],
  [p.f,step,'أثر المبيعات','TrendingUp',gain],
  [step,c.f,'أثر المصروفات','Wallet',saving],
  [0,c.f,'فائض '+y,'Coins',c.f]
 ];
 const min=Math.min(0,step,p.f,c.f),max=Math.max(0,step,p.f,c.f);
 const x=d3.scaleLinear().domain([min,max||(!min?1:0)]).range([0,100]);
 return `<div class="s6-variance" style="--zero:${x(0)}%">${a.map(([start,end,title,icon,val],i)=>{
 const k=i===1?'s':i===2?'e':'f',yr=i===0?y-1:y;
 return `<button class="s6-fall ${val<0?'s6-deficit':''}" data-fall="${k}" data-fall-year="${yr}" title="عرض ${indicators[k][0]} في ${yr}"><span>${glyph(icon)}${title}</span><i><b style="left:${Math.min(x(start),x(end))}%;width:${Math.abs(x(start)-x(end))}%"></b>${i<3?`<em style="left:${x(end)}%"></em>`:''}</i><strong>${money(val)}</strong></button>`;
 }).join('')}</div>`;
}
function bindSiteButtons(v){
 all('[data-fall]').forEach(b=>b.onclick=()=>{
  const yr=Number(b.dataset.fallYear);
  switchPage(0,()=>{
   state.yr=yr;
   if(v.b===10&&v.a===0&&yr!==2026)state.range='nov';
   state.chart=b.dataset.fall;
  });
  $('#plot')?.closest('.panel')?.scrollIntoView({block:'center'});
 });
}
function reduceAuditList(rs){
 const area=$('#auditEntries');
 if(!area||reviewQuery||rs.length<13)return;
 const groups=[['high','يحتاج تأكيدا','CircleAlert'],['check','للمراجعة','SearchCheck'],['info','للتوضيح','Info']];
 const packs=groups.map(([id,name,icon])=>[Array.from(area.querySelectorAll('.case[data-tone="'+id+'"]')),name,icon,id]).filter(g=>g[0].length);
 if(packs.length<2)return;
 packs.forEach(([arr,name,icon,id],order)=>{
  const wrap=document.createElement('details');
  wrap.className='s6-pack';wrap.open=order===0;
  wrap.dataset.tone=id;
  wrap.innerHTML=`<summary>${glyph(icon)}${name} <bdi>${num(arr.length)}</bdi>${ic('down')}</summary>`;
  area.appendChild(wrap);
  for(const row of arr)wrap.appendChild(row);
 });
}


// Encrypted workspace. Object names contain no filenames or employee identifiers.
const encoder=new TextEncoder(), decoder=new TextDecoder();
const keyContext='alnaseem:private-desk:1';
const partSize=512*1024,maximum=20*1024*1024;
const uid7=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
const signed=(kind,id,rev=1)=>encoder.encode(keyContext+'/'+kind+'/'+id+'/'+rev);
async function deskKey(secret){
 const material=await crypto.subtle.importKey('raw',raw(secret),'HKDF',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt:encoder.encode(keyContext),info:encoder.encode('files-and-decisions')},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
async function wrap7(key,kind,id,data,rev=1){
 const nonce=crypto.getRandomValues(new Uint8Array(12));
 const encrypted=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:nonce,additionalData:signed(kind,id,rev)},key,data));
 const box=new Uint8Array(nonce.length+encrypted.length);
 box.set(nonce);box.set(encrypted,nonce.length);return box;
}
async function open7(key,kind,id,box,rev=1){
 return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:box.slice(0,12),additionalData:signed(kind,id,rev)},key,box.slice(12)));
}
const json7=x=>encoder.encode(JSON.stringify(x));
const data7=bytes=>JSON.parse(decoder.decode(bytes));
const safeName7=s=>String(s).replace(/[\x00-\x1F\x7F\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\/\\]/g,'').trim();
const size7=n=>n>=1048576?num(n/1048576,2)+' MB':n>=1024?num(n/1024,1)+' KB':num(n)+' B';
const suffix7=name=>String(name).includes('.')?String(name).split('.').pop().toLowerCase():'';
const deskRoot=new URL('./',rootURL);
let desk=null,viewHandle=null;
function detach7(){
 if(desk)desk.refresh11=null;
 if(viewHandle){viewHandle.alive=false;viewHandle.cleanup?.();viewHandle=null}
}
function endDesk(){
 detach7();if(desk){desk.agreement13?.then(io=>io.close()).catch(()=>{});desk.alive=false;desk.stock11?.stop?.()}desk=null;
}
function startDesk(grant){
 endDesk();
 if(!grant.canImport)return;
 const key=grant.workspaceKey
  ? crypto.subtle.importKey('raw',raw(grant.workspaceKey),'AES-GCM',false,['encrypt','decrypt'])
  : deskKey(grant.noteSecret);
 desk={key,alive:true,actor:grant.name||grant.uid,uid:grant.uid,workspaceId:grant.workspaceId||grant.uid,storage:makeStore7(grant.uid),files:[],seeds:[],seedError:false};
 start11(desk);
}
const blockId=(id,n)=>id+'_'+n.toString().padStart(3,'0');
async function packed7(d,path){
 const r=await fetch(new URL('archive/'+path+'.bin',deskRoot),{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
 if(!r.ok||!d.alive)throw Error('archive');
 return open7(await d.key,'archive',path,new Uint8Array(await r.arrayBuffer()));
}
async function load7(d,kind){
 const key=await d.key;
 const values=await d.storage.list(kind);
 return Promise.all(values.map(async r=>{
  const item=data7(await open7(key,kind,r.id,r.box,r.rev));
  return {...item,id:r.id,rev:r.rev,seed:false};
 }));
}
async function bytes7(d,file){
 if(!d.alive)throw Error('lock');
 if(file.seed){
  const parts=[];
  for(const path of file.assets){if(!d.alive)throw Error('lock');parts.push(await packed7(d,path))}
  const bytes=new Uint8Array(await new Blob(parts).arrayBuffer());
  if(bytes.length!==file.size)throw Error('incomplete');
  return bytes;
 }
 const bytes=new Uint8Array(file.size),key=await d.key;
 for(let i=0;i<file.parts;i+=5){
  if(!d.alive)throw Error('lock');
  await Promise.all(list(Math.min(5,file.parts-i)).map(async l=>{
   const n=i+l,id=blockId(file.id,n);
   const part=await open7(key,'blocks',id,await d.storage.read(id));
   if(part.length!==Math.min(partSize,file.size-n*partSize))throw Error('incomplete');
   bytes.set(part,n*partSize);
  }));
 }
 return bytes;
}
async function fileBlock7(key,id,file,i){
 const name=blockId(id,i);
 const buf=await file.slice(i*partSize,(i+1)*partSize).arrayBuffer();
 return {kind:'blocks',id:name,box:await wrap7(key,'blocks',name,buf)};
}
async function upload7(d,file,opts,progress){
 const key=await d.key,id=uid7(),parts=Math.ceil(file.size/partSize);
 const item={...opts,name:safeName7(file.name),size:file.size,parts,created:new Date().toISOString()};
 const rows=[];
 for(let i=0;i<parts;i++){
  if(!d.alive)throw Error('lock');
  rows.push(await fileBlock7(key,id,file,i));
  if(rows.length===5&&i+1<parts){await d.storage.write(rows.splice(0));progress((i+1)/parts)}
 }
 if(!d.alive)throw Error('lock');
 rows.push({kind:'files',id,box:await wrap7(key,'files',id,json7(item))});
 await d.storage.write(rows);progress(1);
 return {...item,id,rev:1};
}
function getDeskPanel7(){
 return desk?'<div id="desk7" class="d7"><p role="status" class="ns-skeleton">جار الفتح…</p></div>':'<p>هذا القسم خاص بمديري اللوحة.</p>';
}
function bindDesk7(idx){
 if(!desk)return;
 const container=$('#desk7');
 const token={alive:true,urls:new Set(),cleanup(){for(const src of this.urls)URL.revokeObjectURL(src);this.urls.clear();container.querySelectorAll('dialog[open]').forEach(x=>x.close())}};
 viewHandle=token;
 const active=()=>token.alive&&container.isConnected;
 const ctx={container,d:desk,token,active};
 (idx===15?productPanel15(ctx):idx===13?agreement13(ctx):idx===9?docs7(ctx):idx===11?forms9(ctx):idx===12?movement11(ctx):farmMap(ctx)).catch(()=>{if(active())container.innerHTML='<p role="alert">تعذر فتح القسم. تحقق من الاتصال ثم حاول مجددا.</p>'});
}

// The optional fragment opens the proposed example after authentication only.
// Existing saved negotiations always take priority over the starter.
const agreementDoc13='z_49af29ea7b8446f881daa3835ff4b4d1_a13';
async function template13(){
 if(!seedFragment13)return null;
 const key=await crypto.subtle.importKey('raw',raw(seedFragment13.replace(/-/g,'+').replace(/_/g,'/')+'='),'AES-GCM',false,['decrypt']);
 const blob=raw('qEPMBLlrGUTJOe78DpheP3zBK1h1Esw3ZLz4PkWgp+ExIDdLcdpbsMT1LPnVA1cTtPrccA+12pWEWUrE4j4xktHb4NxCAb432UQkSgpqIK4Vbq2Ovy1wG14G6jBAsztzZkLqhr2mOe4RbP9oJBbFDekpq3ImHvxGndAeQkRzjzSJM+TA9ARO33Bw4abLOjcdURjKyjuddv2BQktLgRRYIkNAyqxwpN2/klZSyJzAIOkoim0uUvElXcEH1q8=');
 const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:blob.slice(0,12),additionalData:encoder.encode('discussion-v1')},key,blob.slice(12));
 return data7(bytes);
}
async function agreement13(ctx){
 const {d,container,active,token}=ctx;
 try{
  const [api,repo]=await Promise.all(['agreement.js?v=6-annex','agreement-store.js?v=1'].map(p=>import(new URL(p,rootURL).href)));
  if(!active())return;
  const doc=agreementDoc13;
  const read=async()=>{
   const values=await d.storage.list('decisions',doc);
   const item=values.find(x=>x.id===doc);
   if(!item)return null;
   const r=await read11(d,item);
   if(r.kind!=='agreement13'||!r.book)throw Error('format');
   return r;
  };
  const get=async()=>repo.openAgreement({api,user:d.uid,alive:()=>d.alive,read,
   preset:await template13(),
   write:(book,rev)=>write11(d,{kind:'agreement13',id:doc,book},rev),
   seal:async v=>{
    const box=await wrap7(await d.key,'agreement-backup',doc,json7(v));
    let result='';for(let k=0;k<box.length;k+=16384)result+=String.fromCharCode(...box.subarray(k,k+16384));
    return btoa(result);
   },
   unseal:async text=>data7(await open7(await d.key,'agreement-backup',doc,raw(text)))
  });
  d.agreement13??=get();
  const io=await d.agreement13;
  seedFragment13='';
  if(!active())return;
  io.restart=()=>{if(!active())return;io.close();d.agreement13=null;render()};
  const release=api.mountAgreement(container,io),old=token.cleanup.bind(token);
  token.cleanup=()=>{release();old();io.restart=null};
 }catch{
  d.agreement13=null;
  if(!active())return;
  container.innerHTML='<div class="panel d7-line">تعذر تحميل المسودة. تحقق من اتصالك وأعد المحاولة. لم يجر تغيير أي نسخة محفوظة.<button type="button" class="d7-text">إعادة المحاولة</button></div>';
  container.querySelector('button').onclick=()=>render();
 }
}


const error7=err=>err.message==='conflict'?'تغير السجل على جهاز آخر. انسخ تعديلاتك وأعد فتح القسم.':err.code==='permission-denied'?'لا يملك الحساب صلاحية الحفظ.':err.code==='resource-exhausted'||err.name==='QuotaExceededError'?'بلغ التخزين حده المتاح.':'تعذر الحفظ. تحقق من الاتصال ثم أعد المحاولة.';
const esc7=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
function modal7(ctx,title,ui,style=''){
 const box=document.createElement('dialog');
 box.setAttribute('class','d7-modal '+style);
 box.setAttribute('aria-label',title);
 box.innerHTML=`<div class="d7-bar"><h2>${esc7(title)}</h2><button type="button" class="d7-close" aria-label="إغلاق">×</button></div>`+ui;
 ctx.container.append(box);box.showModal();box.querySelector('.d7-close').onclick=()=>box.close();
 box.addEventListener('close',()=>box.remove(),{once:true});return box;
}
function fileSave7(ctx,bin,name){
 const blob=new Blob([bin],{type:'application/octet-stream'});
 const a=document.createElement('a'),src=URL.createObjectURL(blob);ctx.token.urls.add(src);
 a.href=src;a.download=safeName7(name);a.rel='noopener noreferrer';
 document.body.append(a);a.click();a.remove();
 setTimeout(()=>{URL.revokeObjectURL(src);ctx.token.urls.delete(src)},30000);
}

async function readFarmMeta11(d,prefix='b_'){
 const x=d.stock11;
 try{
  const list=await d.storage.list('decisions',prefix11+prefix);
  const fresh=r=>!x.pending.has(r.id)&&(x.records.get(r.id)?.rev||0)<r.rev;
  const changed=await Promise.all(list.filter(fresh).map(r=>read11(d,r)));
  if(d.alive)for(const r of changed)if(fresh(r))x.records.set(r.id,r);
  return true;
 }catch{return false}
}
// The workbook is read-only. Preserve its cell references across same-day merges.
const sourceRefs11=c=>!c||c.void?[]:[...new Set([...(c.sourceRefs||[]),...c.rows.flatMap(r=>[r.sourceCell,r.importRef,...(r.carriedRefs||[])]).filter(Boolean)])];
const imports11=d=>entries11(d,'importSheet').flatMap(g=>g.batches||[g]);
const refsUsed11=d=>new Set([...actual11(d,'count').flatMap(sourceRefs11),...imports11(d).flatMap(g=>g.rows.map(r=>r.importRef))]);
function linkedBatch11(r,previous){
 if(r.addedQty==null&&r.importInfo?.mode!=='add')return r;
 const carriedRefs=sourceRefs11({rows:previous?.baseRows||[]});
 return carriedRefs.length?{...r,carriedRefs}:r;
}
function priorVersions11(prior){
 if(!prior)return [];
 const {versions=[],...snapshot}=prior;
 return [...versions,snapshot];
}
function importPosition11(site,bed,row,balances,plan){
 const pos=flow14.placeOf([site,bed].filter(Boolean).join(' / '),row.plot,plan);
 const key=key11(row);
 return balances.find(r=>r.key===pos.key&&key11(r.item)===key);
}
function importDraft11(batch,balances,plan){
 const {site,bed,mode,fileName,sheet}=batch;
 const rows=batch.rows.map(r=>{
  if(r.kind!=='exact')throw Error('البنود غير المحددة تحفظ للمتابعة حتى العد.');
  const old=importPosition11(site,bed,r,balances,plan);
  if(mode==='add'&&old?.unconfirmed)throw Error('لا يمكن الجمع مع رصيد قيد المراجعة.');
  const qty=mode==='add'?U.round((old?.qty||0)+Number(r.qty)):+r.qty;
  if(!U.validQty(String(qty),U.area(r)))throw Error('راجع الكمية والوحدة.');
  return {...item11(r),stage:'',spec:r.spec,override:r.spec,qty:String(qty),notes:'',importRef:r.importRef,
   importName:[fileName,sheet,r.cell].join(' · '),importInfo:{site,bed,mode,qty:r.qty,opening:old?.qty??null,key:key11(r),stamp:old?.base?.updated||'',on:today11()}};
 });
 return {site,bed,waiting:batch.waiting,rows,source:[fileName,sheet,mode==='add'?'دفعات مستقلة':'إعادة عد'].join(' · '),counted:'',checked:'',date:today11(),english:'',mapPlot:'',group:null};
}
function canPrepare11(d){
 const model=d.form9,existing=model?.s||visible11(d,d.stock11.draft)?.form;
 return !d.paper9&&!model?.saving&&((model?.approved&&model.approved===model.snapshot?.())||!existing||
  !existing.rows?.some(r=>r.name||r.pot||r.qty||r.barcode||r.notes||r.diameter||r.height||r.stage)&&!existing.counted&&!existing.checked);
}
async function importStock11(ctx,f){
 const {d,active}=ctx,x=d.stock11;
 const farms=await farmContext11(d);
 const ready=()=>active()&&!expire()&&navigator.onLine&&x.loaded&&!x.netError&&x.field14&&!x.reading&&!busyStock11(d);
 if(!ready())throw Error('انتظر مزامنة أرصدة الجرد أولا.');
 const balances=x.field14.current(),plan=plan11(d);
 return {bytes:await bytes7(d,f),sites:data.units.map(u=>u.name),getBeds:farms.getBeds,key:key11,balances,
  used:[...refsUsed11(d)],place:(site,plot)=>flow14.placeOf(site,plot,plan),
  async submit(batch){
   if(!ready())throw Error('انتظر اكتمال المزامنة.');
   await refresh11(d);
   if(!ready())throw Error('تعذر التحقق من أحدث الأرصدة.');
   const current=x.field14.current(),used=refsUsed11(d);
   for(const row of batch.rows){
    if(used.has(row.importRef))throw Error('سبق حفظ هذا البند. افتح أوراق الجرد لمتابعته.');
    if(!batch.stage){
     const at=(rows,p)=>importPosition11(batch.site,batch.bed,row,rows,p);
     const old=at(balances,plan),now=at(current,plan11(d));
     if(old?.qty!==now?.qty||old?.unconfirmed!==now?.unconfirmed)throw Error('تغير الرصيد. أعد معاينة الملف.');
    }
   }
   const draft=batch.stage?null:importDraft11(batch,current,plan11(d));
   if(draft&&!canPrepare11(d))throw Error('هناك نموذج جرد مفتوح. احفظه أو اختر حفظ البنود للمتابعة.');
   // One revision check per workbook sheet, even for partially overlapping selections.
   const id=prefix11+'b_'+await hashStock11(['stock-import',d.workspaceId,batch.version,batch.sheet]);
   const raw=x.records.get(id),prev=visible11(d,raw);
   if(!ready()||draft&&!canPrepare11(d))throw Error('تغير نموذج الجرد. راجع بياناته أولا.');
   const saved=await write11(d,{id,kind:'importSheet',batches:[...(prev?.batches||[]),batch],token:uid7(),updated:new Date().toISOString()},raw?.rev||0);
   if(!d.alive)return;
   x.records.set(id,saved);notify11(d);
   if(draft&&active()&&canPrepare11(d)){
    d.form9={s:draft,saving:false,last:''};draft11(d,draft);switchPage(11);
   }
   return true;
  }
 };
}
const farmRoot11=()=>`<div class="inv-home" data-farm-home>
 <div class="inv-notices">
  ${networkBar11()}
  <button type="button" id="invBackupError" hidden>تعذر النسخ الاحتياطي · مراجعة النسخ</button>
  <button type="button" id="invResume" hidden>${ic('forms9')} متابعة الجرد <small></small> ${ic('arr')}</button>
 </div>
 <section class="inv-balance" aria-label="الرصيد المعتمد">
  <div class="inv-head"><h2>الرصيد المعتمد</h2>
   <select id="invSite" aria-label="موقع الجرد" disabled><option value="">كل المواقع</option></select>
  </div>
  <div id="invBalance" aria-live="polite"><p>جار تحميل الرصيد…</p></div>
  <button id="invReview" class="inv-review" type="button" hidden></button>
  <button id="invGoMap" type="button" hidden>${ic('mapPlan')}<span></span>${ic('arr')}</button>
  <details id="invDetail" hidden>
   <summary>تفاصيل الرصيد ${ic('down')}</summary>
   <div class="inv-split"></div><button type="button" id="invLedger">عرض الأرصدة والحركات ${ic('arr')}</button>
  </details>
 </section>
 <div class="inv-rows">
  <button type="button" id="invWaiting" data-count-action="waiting" aria-haspopup="dialog">${ic('steps')}<span>طلبات الاعتماد</span><bdi aria-live="polite" id="countPending11" hidden></bdi>${ic('arr')}</button>
  <button type="button" id="invUnplaced" aria-haspopup="dialog" hidden>${ic('pin')}<span>بانتظار تحديد المزرعة</span><bdi></bdi>${ic('arr')}</button>
  <button type="button" id="invStaged" aria-haspopup="dialog" hidden>${ic('forms9')}<span>بانتظار العد</span><bdi></bdi>${ic('arr')}</button>
  <button type="button" id="invReady" aria-haspopup="dialog" hidden>${ic('mapPlan')}<span>متاح للتوزيع</span><bdi></bdi>${ic('arr')}</button>
  <button type="button" data-tab="15">${ic('files7')}<span>دليل المنتجات الموحد</span>${ic('arr')}</button>
  <button type="button" id="invHistory" data-count-action="history" aria-haspopup="dialog">${ic('forms9')}<span>سجل الجرد</span>${ic('arr')}</button>
 </div>
 ${daftraPanel11()}
</div>`;
const farmState11=d=>{
 const x=d.stock11;
 return {plan:x.records.get(farmDoc11()),loaded:x.loaded,online:navigator.onLine&&!x.netError,
  counts:savedEntries11(d,'count'),moves:savedEntries11(d,'move'),pending:new Map([...x.pending].filter(([id])=>!x.prior.has(id))),
  syncingStock:busyStock11(d),sheets:data.stock.sheets,imports:imports11(d),
  placements:entries11(d,'workbookSite'),
  sites:data.units.map(u=>u.name),today:today11()};
};
const farmIO11=()=>({key:key11,canonical:item11,spec:label11,plantTitle:n=>plants7().title(n)});
function openSheet11(index){
 if(!data.stock.sheets[index])return;
 switchPage(6,()=>{focusSheet=index;resetStock()});
 if($('#wsSources'))$('#wsSources').open=true;
 $('#sheetFile')?.scrollIntoView({block:'center'});
}
function farmActions11(ctx,view,snapshotForSite=()=>farmState11(ctx.d)){
 const {d,active}=ctx,x=d.stock11;
 return {view,modal:(...args)=>modal7(ctx,...args),sheet:openSheet11,key:key11,
  balance:(site,name,key,trial)=>active()&&goBalance11(d,site,name,key,trial),
  go(k){
   if(!active())return;
   if(k==='sites'){switchPage(1,()=>{state.scope='all'});return}
   if(k==='files')d.docCategory='جرد';
   switchPage(({sites:1,inventory:6,files:9,map:14,movement:12})[k]);
  },
  bed(id){if(active()){d.focusBed=id;switchPage(14)}},
  prepare(row){
   if(!active())return false;
   const current=d.form9?.approved&&d.form9.approved===d.form9.snapshot?.()?null:d.form9?.s||visible11(d,x.draft)?.form;
   if(d.paper9||d.form9?.saving||current&&(current.counted||current.checked||current.rows?.some(r=>r.name||r.pot||r.qty||r.barcode||r.notes||r.plot||r.diameter||r.height||r.stage))){
    if(!confirm('يوجد نموذج مفتوح. هل تريد مراجعته أولا؟ ستبقى بنود الملف متاحة دون تغيير.'))return false;
    switchPage(11);return true;
   }
   d.fromWorkbook=row;switchPage(11);return true;
  },
  async located(site){
   const ui=await import(new URL('farm-overview.js?v=10',deskRoot).href);
   if(!active())return;
   const model=ui.summary(snapshotForSite(),farmIO11());
   if(site===model.plan.profile.site)ui.showList(model,this,'waiting','','staged');
   else ui.showList(model,this,'book','',site?'site'+model.sites.indexOf(site):'open');
  },
  async place(row,site){
   if(!active()||expire()||!x.loaded||!navigator.onLine||x.netError||!data.units.slice(0,5).some(u=>u.name===site)&&site!=='')throw Error('تحقق من الاتصال والموقع.');
   const digest=await crypto.subtle.digest('SHA-256',json7(['workbook-site',d.workspaceId,row.ref]));
   const id=prefix11+'b_'+Array.from(new Uint8Array(digest).slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
   try{
    await refresh11(d);
    if(!active()||x.netError||x.reading||expire()||entries11(d,'count').some(c=>!c.void&&sourceRefs11(c).includes(row.ref)))throw Error('conflict');
    const saved=await write11(d,{id,kind:'workbookSite',ref:row.ref,site,token:uid7(),updated:new Date().toISOString()},row.rev||(!visible11(d,x.records.get(id))&&x.records.get(id)?.rev)||0);
    if(!d.alive)return;
    x.records.set(id,saved);notify11(d);
   }catch(e){refresh11(d);throw Error(error7(e))}
  },
  async assign(request){
   const syncing=()=>!active()||expire()||!x.loaded||x.reading||!navigator.onLine||x.netError||
     [...x.pending.values()].some(r=>r.kind==='count'||r.kind==='move');
   if(syncing())throw Error('انتظر اكتمال المزامنة ثم أعد المحاولة.');
   await refresh11(d);
   if(syncing())throw Error('تعذر التحقق من الرصيد. حدث البيانات وأعد المحاولة.');
   const mod=await import(new URL('farm-plan.js?v=7',deskRoot).href);
   const snapshot=snapshotForSite(),at=new Date().toISOString();
   const move=mod.allocation(snapshot,farmIO11(),request,at);
   const problem=valid11(move,today11());if(problem)throw Error(problem);
   // Two devices acting on the same source revision compete for the same id.
   // Subsequent distributions see the prior movement and get another id.
   const r=request.row;
   const history=snapshot.moves.filter(m=>m.allocation&&m.site===r.site&&m.plot===r.plot&&key11(m.item)===key11(r.item)).map(m=>[m.id,m.rev]).sort();
   const digest=await crypto.subtle.digest('SHA-256',json7(['allocation',d.workspaceId,r.ref,r.origin,r.revision,history]));
   const id=prefix11+'m_'+Array.from(new Uint8Array(digest).slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
   if(syncing())throw Error('تغيرت حالة المزامنة. حدث البيانات وأعد المحاولة.');
   try{
    const saved=await write11(d,{...move,id,token:uid7(),updated:at},!visible11(d,x.records.get(id))&&x.records.get(id)?.rev||0);
    if(!d.alive)return;
    x.records.set(id,saved);x.field14?.mark();notify11(d);x.field14?.publishIfDirty();
   }catch(e){refresh11(d);throw Error(error7(e))}
  }};
}
// Only listen while the corresponding dashboard section remains visible.
function watchFarm11(ctx){
 const {d,active,token}=ctx,x=d.stock11;
 let wait=30000,timer;
 const listen=()=>{if(active()&&d.storage.list)timer=setTimeout(poll,wait)};
 async function poll(){
  if(!active())return;
  if(document.hidden||!navigator.onLine||x.reading||x.syncing||x.netError||!x.loaded||expire())return listen();
  try{
   const rows=(await Promise.all(['c_','m_','b_'].map(k=>d.storage.list('decisions',prefix11+k)))).flat();
   const fresh=r=>!x.pending.has(r.id)&&(x.records.get(r.id)?.rev||0)<r.rev;
   const changed=rows.filter(r=>(/^z_n11_[cmb]_/.test(r.id))&&fresh(r));
   const incoming=await Promise.all(changed.map(r=>read11(d,r)));
   if(!active())return;
   for(const r of incoming)if(fresh(r))x.records.set(r.id,r);
   if(incoming.length){syncCycle11(d);notify11(d)}
   wait=incoming.length?30000:Math.min(90000,wait+15000);
  }catch(e){
   if(!active())return;
   if(e?.code==='permission-denied'||e?.code==='unauthenticated'){lock(denied);return}
   x.netError=true;notify11(d);
  }
  listen();
 }
 listen();
 const cleanup=token.cleanup.bind(token);
 token.cleanup=()=>{clearTimeout(timer);cleanup()};
}
// File exchange happens only in the signed-in supervisor's workspace.
// The exported sheet describes a count, never a forecast, sale or live balance.
const daftraPanel11=()=>`<section class="df-bar" aria-label="دفترة">
 <div class="df-brand"><img src="${esc7(new URL('daftra-logo.svg',deskRoot).href)}" width="83" height="30" alt="دفترة">
 <button type="button" data-daftra="help" aria-label="طريقة التصدير والاستيراد مع دفترة" title="طريقة التصدير والاستيراد" aria-haspopup="dialog">؟</button></div>
 <div class="df-actions">
  <button type="button" data-daftra="export" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6"/></svg>تصدير إلى دفترة</button>
  <button type="button" data-daftra="import" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v13m-5-5 5 5 5-5M4 14v6h16v-6"/></svg>استيراد من دفترة</button>
 </div></section>`;
function bindDaftra11(ctx,ready){
 const {d,active,token}=ctx,x=d.stock11,bar=$('#main .df-bar');
 if(!bar)return;
 const live=()=>active()&&desk===d&&!expire();
 const logo=new URL('daftra-logo.svg',deskRoot).href;
 const modal=(...args)=>modal7(ctx,...args);
 const sites=data.units.map((u,i)=>({name:u.name,title:site(i),retail:i>=5}));
 const records=()=>actual11(d,'count').filter(c=>!x.pending.has(c.id)&&c.rows?.length&&!c.rows.some(flow14.isTrial)&&
  !c.rows.some(row=>row.proposal)&&!['rejected','pending','draft','returned'].includes(c.state))
  .sort((a,b)=>b.date.localeCompare(a.date)||String(b.updated||'').localeCompare(a.updated||''));
 const title=c=>[sites.find(s=>s.name===c.location)?.title||atlas.title(c.location||c.site),c.bed&&(c.retail?'منطقة ':'حوض ')+c.bed,c.date].filter(Boolean).join(' · ');
 const stale='تغير الجرد أو دليل المنتجات. أعد المعاينة للتأكد من الكميات.';
 function guard(){
  if(!live()||!flow14||!cycle11||!x.field14||!x.loaded||x.netError||!navigator.onLine)throw Error('انتظر اكتمال مزامنة الجرد ثم حاول مجددا.');
  if(busyStock11(d))throw Error('انتظر حفظ الجرد والحركات الحالية ثم أعد المحاولة.');
 }
 async function update(){
  guard();
  if(!await readFarmMeta11(d,'c_')||!await readFarmMeta11(d))throw Error('تعذر تحديث الجرد. تحقق من الاتصال.');
  guard();
 }
 const verify=async r=>{
  await update();
  if(!records().some(c=>c.id===r.id&&c.rev===r.rev&&c.token===r.token))throw Error(stale);
 };
 async function context({site:location,bed,date}){
  const farms=await ready(),scope=sites.find(s=>s.name===location);
  if(!scope)throw Error('اختر موقع الجرد.');
  guard();
  if(!day11(date)||date>today11())throw Error('اختر تاريخ الجرد الفعلي حتى اليوم.');
  bed=clean11(bed);
  if(bed.length>34||/[/\x00-\x1f\u202a-\u202e]/.test(bed)||flow14.isTrial({site:location,bed}))throw Error('راجع اسم الموقع أو المنطقة.');
  const site=[location,bed].filter(Boolean).join(' / ');
  const catalog=scope.retail?await branchCatalog11(d,location):null;
  if(!catalog){
   await update();
   if(!await readFarmMeta11(d,'m_'))throw Error('تعذرت قراءة الحركات.');
   if(bed&&farms.getBeds(location).length&&!farms.match(location,bed))throw Error('راجع رقم الحوض.');
  }
  guard();
  const digest=await crypto.subtle.digest('SHA-256',json7(['count',d.workspaceId,match11(site),date]));
  const id=prefix11+'c_'+Array.from(new Uint8Array(digest).slice(0,20),n=>n.toString(16).padStart(2,'0')).join('');
  const raw=x.records.get(id),prior=visible11(d,raw),plan=plan11(d);
  const at=flow14.placeOf(site,'',plan);
  if(at.ambiguous||prior&&(prior.kind!=='count'||prior.date!==date||match11(prior.site)!==match11(site)||flow14.isTrial(prior)))throw Error('راجع موقع الجرد وتاريخه.');
  const known=records().filter(c=>(c.location||c.site)===location);
  const saved=known.flatMap(c=>c.rows);
  const balances=x.field14.current(location,date,false,false).filter(r=>r.key===at.key);
  const items=new Map();
  const add=r=>{
   const k=key11(r),v=items.get(k);
   if(!v)items.set(k,{...item11(r),name:r.name,localApproved:!!r.localApproved});
   const target=items.get(k);
   if(r.daftraProduct&&!target.daftraProduct)Object.assign(target,{daftraProduct:r.daftraProduct,daftraUnit:r.daftraUnit||''});
  };
  if(catalog){
   for(const p of catalog.products)add({...p,retail:true});
   for(const r of saved)if(r.retail&&items.has(key11(r)))add(r);
  }else{
   for(const r of [...saved,...catalogue11().items])if(!r.retail&&isPlant11(r))add(r);
  }
  const period=x.records.get(cycle11.cycleId)?.rev||0;
  const signature=await hashStock11([location,bed,date,catalog?.catalogId||'',raw?.rev||0,period,
   balances.map(r=>[key11(r.item),r.qty,r.held,r.base?.rev]).sort(),[...items.values()]]);
  return {id,prior,base:raw?.rev||0,signature,period,site:location,place:site,title:scope.title,retail:scope.retail,
   bed,date,unmatched:catalog?.unmatched,items:[...items.values()],key:key11,balances};
 }
 async function save(input,review,details){
  const {mergeCount,inspectRows}=await import(new URL('daftra-model.js?v=1',deskRoot).href);
  const farms=await ready(),current=await context(input);
  const {id,prior,base,site:location,place:site,bed,date,retail,period}=current;
  if(current.signature!==review.signature)throw Error(stale);
  const checked=inspectRows(details.lines,current,details.choices);
  if(!checked.ready||checked.stock.length>5000)throw Error('راجع الأصناف والكميات.');
  const fingerprint=await hashStock11(checked.stock.map(r=>[key11(r.item),r.qty,r.unit]).sort());
  const versions=priorVersions11(prior);
  if(prior&&!prior.void&&versions.some(v=>v.daftraImport?.digest===fingerprint))
   throw Error('سبق اعتماد هذه الكميات للموقع والتاريخ نفسيهما. لم يتغير الرصيد.');
  const incoming=await Promise.all(checked.stock.map(async line=>{
   const item=line.item,r=item11(item);
   if(item.localApproved)r.localApproved=true;
   if(retail&&!r.productId&&!r.localId){
    if(!r.localApproved)throw Error('راجع الأصناف الجديدة.');
    r.localId=await hashStock11(['approvedProduct',location,match11(r.name),match11(r.pot)]);
   }
   if(!retail&&!isPlant11(r)||!U.validQty(line.qty,U.area(r)))throw Error('تحقق من المقاسات والكميات.');
   return {...r,qty:line.qty,stage:'',notes:'',daftraUnit:line.unit,daftraProduct:line.product};
  }));
  const placeKey=r=>JSON.stringify([key11(r),flow14.placeOf(site,r.plot,plan11(d)).key]);
  const rows=mergeCount(prior,incoming,placeKey);
  const record={id,kind:'count',site,location,bed,date,retail,rows,versions,...farms.stamp(location,bed,rows),
   counted:'دفترة',checked:'مدير المنصة',source:'دفترة',english:'',token:uid7(),updated:new Date().toISOString(),
   daftraImport:{digest:fingerprint,count:incoming.length,ignored:checked.skipped.length,added:checked.newCount}};
  if(prior?.paperIds&&!prior.void)record.paperIds=prior.paperIds;
  const refs=sourceRefs11(prior);if(refs.length)record.sourceRefs=refs;
  guard();
  if((x.records.get(id)?.rev||0)!==base||period!==(x.records.get(cycle11.cycleId)?.rev||0))throw Error(stale);
  let saved;
  try{saved=await write11(d,record,base)}
  catch(e){if(e.message==='conflict')throw Error(stale);throw Error('تعذر تأكيد الحفظ. راجع سجل الجرد ثم أعد المحاولة.')}
  if(d.alive){
   if(!x.pending.has(id)&&(x.records.get(id)?.rev||0)<=saved.rev)x.records.set(id,saved);
   x.lastSite=site;notify11(d);x.field14?.sync(true);
  }
  return incoming.length;
 }
 const io={modal,live,sites,selected:ctx.inventorySite,records,title,verify,context,save,key:key11,describe:label11,today:today11,
  download:(csv,name)=>fileSave7(ctx,new TextEncoder().encode(csv),name),
  documents:()=>switchPage(9),help:async()=>{
   const {showHelp}=await import(new URL('daftra-help.js?v=1',deskRoot).href);if(live())showHelp(modal,logo);
  }};
 bar.onclick=async e=>{
  const btn=e.target.closest('[data-daftra]');
  if(!btn||!live()||bar.ariaBusy==='true')return;
  bar.ariaBusy='true';btn.disabled=true;
  try{
   const action=btn.dataset.daftra;
   if(action==='help')return await io.help();
   const [farms,mod]=await Promise.all([ready(),import(new URL(action==='export'?'daftra-export.js?v=1':'daftra-import.js?v=1',deskRoot).href)]);
   if(!live())return;
   guard();
   if(action==='export')mod.showExport(io);
   else mod.showImport({...io,beds:name=>farms.getBeds(name)});
  }catch(err){if(live())countError11(ctx,/[\u0600-\u06ff]/.test(err.message)?err.message:'تعذر فتح أدوات دفترة. أعد المحاولة.')}
  finally{btn.disabled=false;bar.ariaBusy='false'}
 };
}


function countActions11(){
 return `<div class="inv-actions" role="group" aria-label="أدوات الجرد">
  <button type="button" data-count-action="new" aria-haspopup="dialog"><span aria-hidden="true">＋</span>جرد جديد</button>
  <details id="invMore">
   <summary aria-label="المزيد من أدوات الجرد" title="المزيد من أدوات الجرد"><span aria-hidden="true">•••</span></summary>
   <div><button type="button" id="invFiles">مستندات الجرد</button>
    <button type="button" id="invPerformance">أداء المواقع</button>
    <button type="button" id="manageStock11" disabled>إدارة البيانات</button>
   </div>
  </details>
 </div>`;
}
function validCountScope11(farms,scope){
 return !!scope?.bed&&farms.match(scope.site,scope.bed)?.number===scope.bed;
}
function countDraft11(d){
 const model=d.form9,form=model?.s||visible11(d,d.stock11.draft)?.form;
 if(!model?.saving&&model?.approved&&model.approved===model.snapshot?.())return null;
 if(!form||model?.fresh||model?.initialSheet&&!model.saving&&model.initialSheet===JSON.stringify(form))return null;
 const filled=model?.saving||form.site||form.bed||form.mapPlot||form.counted||form.checked||form.date||form.source||
  form.rows?.some(r=>r.name||r.pot||r.qty||r.barcode||r.notes||r.plot||r.diameter||r.height||r.stage||r.spec||r.override);
 return filled?form:null;
}
function countError11(ctx,text){
 if(ctx.active())modal7(ctx,'الجرد','<p role="alert">'+esc7(text)+'</p>','inv-choose');
}
async function createWorkerLink11(ctx,farms,scope,s){
 try{
  const manager=await attachCountManager11(ctx,farms,s);
  if(ctx.active())manager.create(scope);
 }catch{countError11(ctx,'تعذر تحميل روابط الجرد. أعد المحاولة عند الاتصال.')}
}
function chooseCount11(ctx,farms,scope=null){
 const {d,active}=ctx;
 if(!active())return;
 const stale=()=>scope&&!validCountScope11(farms,scope);
 const retry=()=>countError11(ctx,'تغير الموقع أو الحوض. افتح الخريطة واختر الحوض مجددا.');
 if(stale())return retry();
 const bed=scope&&farms.match(scope.site,scope.bed);
 const title=scope?['حوض '+scope.bed,bed.name].filter(Boolean).join(' · '):'جرد جديد';
 const draft=countDraft11(d),preferred=scope?.site||ctx.inventorySite?.()||'';
 const button=(key,icon,name,detail)=>`<button type="button" data-method="${key}">${ic(icon)}<span><strong>${name}</strong><small>${detail}</small></span>${ic('arr')}</button>`;
 const box=modal7(ctx,title,`<div class="inv-methods">
  ${preferred?'<p>'+esc7(atlas.title(preferred))+'</p>':''}
  ${button('link','team','رابط للعامل',scope?'الجرد مخصص لهذا الحوض':'اختر الموقع وأرسل الرابط')}
  ${button('manual','forms9','إدخال يدوي',d.paper9?'لديك ورقة مفتوحة':draft?'متابعة المسودة الحالية':'سجل الأعداد من هذا الجهاز')}
  ${button('paper','files7','جرد ورقي',scope?'جهز ورقة لهذا الحوض':'جهز ورقة للطباعة أو أدخل نتائجها')}
  ${scope?'':'<button type="button" class="d7-text inv-links" data-method="links">إدارة الروابط السابقة</button>'}
  <div role="alert" hidden></div>
 </div>`,'inv-choose');
 const warn=(message)=>{
  const notice=box.querySelector('[role=alert]');notice.hidden=false;
  notice.innerHTML='<p>'+esc7(message)+'</p><button type="button" class="d7-primary">فتح الورقة الحالية</button>';
  notice.querySelector('button').onclick=()=>{box.close();switchPage(11)};
 };
 box.querySelector('.inv-methods').onclick=e=>{
  const key=e.target.closest('[data-method]')?.dataset.method;
  if(!key||!active()||!box.open||expire())return;
  if(stale()){box.close();retry();return}
  if(key==='link'){box.close();createWorkerLink11(ctx,farms,scope);return}
  if(key==='links'){
   box.close();
   attachCountManager11(ctx,farms).then(manager=>{if(active())manager.open('links')})
    .catch(()=>countError11(ctx,'تعذر تحميل الروابط. أعد المحاولة عند الاتصال.'));
   return;
  }
  if(d.paper9||d.form9?.saving||d.stock11.failedLocal)return warn('أكمل الورقة المفتوحة أو تحقق من حفظها أولا.');
  if(key==='paper'){
   box.close();switchPage(11,()=>{d.countPaper11={scope,preferred}});return;
  }
  const current=countDraft11(d);
  if(current&&preferred&&!scope&&current.site&&atlas.key(current.site)!==preferred){
   return warn('المسودة تخص موقعا آخر. راجعها أولا أو اختر رابطا للعامل.');
  }
  if(current&&scope&&(current.site!==scope.site||current.bed!==scope.bed||current.mapPlot||current.rows?.some(r=>r.plot))){
   return warn('المسودة المفتوحة لا تخص هذا الحوض. راجعها أولا أو اختر رابطا للعامل.');
  }
  box.close();
  switchPage(11,()=>{
   if(!current){
    // Build a fresh sheet in memory only. Persist only after the first edit.
    d.form9={s:{site:preferred,bed:scope?.bed||'',date:today11(),counted:'',checked:'',english:'',source:'',group:null,mapPlot:'',waiting:false,
     rows:[{name:'',pot:'',qty:'',barcode:'',height:'',diameter:'',notes:'',stage:'',spec:'',override:''}]},last:'',saving:false,fresh:true};
   }
  });
 };
}
function bindCountActions11(ctx,ready){
 const bar=$('.inv-actions'),badge=$('#countPending11'),waiting=$('#invWaiting');
 const {d,active}=ctx;
 const showPending=n=>{
  if(!active())return;
  waiting.hidden=n===0;
  badge.hidden=n===0;
  badge.textContent=n==null?'!':n>99?'99+':String(n);
  badge.setAttribute('aria-label',n==null?'تعذر تحديث عدد الطلبات':n+' طلب بانتظار الاعتماد');
  badge.title=badge.getAttribute('aria-label');
 };
 const open=async e=>{
  const action=e.currentTarget.dataset.countAction;
  if(!active()||bar.ariaBusy==='true')return;
  bar.ariaBusy='true';
  try{
   const farms=await ready();
   if(!active()||expire())return;
   if(action==='new')return chooseCount11(ctx,farms);
   const manager=await attachCountManager11(ctx,farms,null,showPending);
   if(active())manager.open(action);
  }catch{countError11(ctx,'تعذر فتح أدوات الجرد. تحقق من الاتصال وأعد المحاولة.')}
  finally{bar.ariaBusy='false'}
 };
 for(const button of all('#main [data-count-action]'))button.onclick=open;
 ready().then(farms=>active()&&attachCountManager11(ctx,farms,null,showPending)).catch(()=>showPending(null));
}
function inventoryNotices11(d){
 const resume=$('#invResume'),backup=$('#invBackupError');
 if(!resume||!backup)return;
 const draft=countDraft11(d);
 resume.hidden=!draft&&!d.paper9;
 const site=d.paper9?.s?.site||draft?.site;
 resume.querySelector('small').textContent=site?atlas.title(site):'';
 backup.hidden=!d.stock11.backupError;
}
async function bindFarm11(){
 const d=desk,container=$('[data-farm-home]');if(!d||!container)return;
 const more=$('#invMore'),tools=$('#manageStock11'),events=new AbortController();
 const previous=viewHandle,dialogs=document.createElement('div');
 dialogs.className='d7 inv-dialogs';$('#main').append(dialogs);
 const token={alive:true,urls:new Set(),cleanup(){
  events.abort();
  if(previous){previous.alive=false;previous.cleanup?.()}
  for(const url of this.urls)URL.revokeObjectURL(url);
  dialogs.querySelectorAll('dialog[open]').forEach(box=>box.close());
 }};
 viewHandle=token;
 const active=()=>token.alive&&d.alive&&container.isConnected,x=d.stock11;
 const ctx={container:dialogs,d,token,active,inventorySite:()=>d.inventorySite||''};
 const io=farmActions11(ctx,'inventory');
 let loading;
 const ready=()=>loading??=Promise.all([farmContext11(d),x.ready]).then(([farms])=>farms).catch(e=>{loading=null;throw e});
 bindCountActions11(ctx,ready);
 bindDaftra11(ctx,ready);
 const close=()=>{more.open=false};
 document.addEventListener('click',e=>{if(!more.contains(e.target))close()},{signal:events.signal});
 more.onkeydown=e=>{if(e.key==='Escape'){close();more.querySelector('summary').focus()}};
 more.onfocusout=e=>{if(e.relatedTarget&&!more.contains(e.relatedTarget))close()};
 $('#invResume').onclick=()=>{if(active()&&!expire())switchPage(11)};
 $('#invFiles').onclick=()=>io.go('files');
 $('#invPerformance').onclick=()=>switchPage(1,()=>{
  const n=data.units.findIndex(u=>u.name===d.inventorySite);state.scope=n<0?'all':String(n);
 });
 tools.disabled=false;
 tools.onclick=async()=>{
  if(!active()||tools.disabled||expire())return;
  close();tools.disabled=true;
  try{
   await x.ready;
   const ui=await import(new URL('stock-backup.js?v=2',deskRoot).href);
   if(active())ui.manageBackups(backupIO11(d,ctx));
  }catch{if(active())countError11(ctx,'تعذر فتح إدارة البيانات. أعد المحاولة عند الاتصال.')}
  finally{tools.disabled=false}
 };
 $('#invBackupError').onclick=()=>tools.click();
 inventoryNotices11(d);status11(d);
 try{
  const [ui,farms]=await Promise.all([import(new URL('inventory.js?v=1',deskRoot).href),ready()]);
  if(!active())return;
  const card=ui.mountInventory(container,{
   ...io,site:ctx.inventorySite,atlas,farms,building:seasonBuilding,plantId:name=>plants7().id(name),
   options:()=>locationChoices(farms.mapSite,data.units,sites11(d),ui.sameFarm).map(o=>
    ({name:o.name,title:o.unit>=5?site(o.unit):o.name==='المزرعة الرئيسية'?'الريان الرئيسية':atlas.title(o.name)})),
   failed:()=>x.failed14||x.netError,ledger:name=>x.loaded&&x.field14?x.field14.current(name,today11(),false,false):null,
   state:()=>farmState11(d),modelIO:farmIO11(),farmActions:snapshot=>farmActions11(ctx,'inventory',snapshot),
   map:openStockSite,
   select:name=>{
    d.inventorySite=name;
    ctx.manager?.then(m=>{if(active())m?.updateScope?.()}).catch(()=>{});
   }
  });
  const sources=$('#wsSources');
  if(sources){
   const items=document.createElement('button');
   items.type='button';items.id='invAllItems';items.setAttribute('aria-haspopup','dialog');
   items.onclick=()=>card.showBook('all');
   sources.querySelector('summary').after(items);
  }
  const grid=$('#stockGrid');
  if(grid)grid.onclick=e=>{
   const btn=e.target.closest('[data-farm-cell]');if(!btn)return;
   card.showBook('all',JSON.stringify([data.stock.sheets[focusSheet].name,btn.dataset.farmCell]));
  };
  d.refresh11=()=>{
   if(!active())return;
   inventoryNotices11(d);
   const book=card.refresh();
   const items=$('#invAllItems');
   if(items){
    items.hidden=!book.length;
    items.textContent='كل البنود · '+num(book.length);
    if(!grid)sources.hidden=!book.length;
   }
   if(focusSheet<2&&grid){
    d.bookStatus=new Map(book.map(r=>[r.ref,r.linked||r.site||'بانتظار تحديد المزرعة']));
    for(const btn of grid.querySelectorAll('[data-farm-cell]'))btn.textContent=d.bookStatus.get(JSON.stringify([data.stock.sheets[focusSheet].name,btn.dataset.farmCell]))||'بانتظار تحديد المزرعة';
   }
  };
  d.refresh11();watchFarm11(ctx);
 }catch{if(active())$('#invBalance').textContent='تعذر عرض الرصيد. أعد فتح الجرد عند الاتصال.'}
}
// The date, toolbars and site name can wrap at different widths. Reserve their
// measured height for scrolling to a bed, including when focus mode is active.
function trackMapHeading(token){
 const header=$('#app>header'),exit=$('#wsExit'),bar=$('.ns-map-context'),style=document.documentElement.style;
 const resize=()=>{
  if(!bar.isConnected)return;
  const top=Math.max(header.offsetHeight,exit?.offsetHeight?exit.offsetHeight+4:0);
  style.setProperty('--ns-map-top',top+'px');
  style.setProperty('--ns-map-offset',(top+bar.offsetHeight+6)+'px');
 };
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(resize):null;
 for(const node of [header,exit,bar])if(node)observer?.observe(node);
 if(!observer)window.addEventListener('resize',resize);
 resize();
 const cleanup=token.cleanup.bind(token);
 token.cleanup=()=>{
  observer?.disconnect();
  if(!observer)window.removeEventListener('resize',resize);
  style.removeProperty('--ns-map-top');style.removeProperty('--ns-map-offset');
  cleanup();
 };
}
async function farmMap(ctx){
 const {container,d,active,token}=ctx,x=d.stock11;
 trackMapHeading(token);
 const [mod,library,farms]=await Promise.all([
  import(new URL('farm-map.js?v=18',deskRoot).href),
  import(new URL('plant-library.js?v=3',deskRoot).href).catch(()=>null),
  farmContext11(d),x.ready
 ]);
 if(!active())return;
 const scope=bindLocationScope(ctx,farms,mod.sameFarm);
 const site=scope.choice.name,sketch=atlas.sites.get(site);
 if(!scope.mapped&&!sketch){showUnmappedLocation(ctx,scope,farms);return}
 const doc=farmDoc11(site);
 const stored=()=>x.records.get(doc);
 const state=()=>({...farmState11(d),plan:farms.plan(site)}),focusBed=d.focusBed;d.focusBed='';
 const map=mod.mount(container,{
  siteReport(_name,trial){scope.update(trial)},
  sketch,actions:farmActions11(ctx,'map',state),focusBed,sampleHistory:d.mapTrials??=[],
  suggestion:typeof pinSuggestion==='string'?pinSuggestion:'',
  clearSuggestion(){pinSuggestion=''},
  state,active,forms:()=>switchPage(6,()=>{d.inventorySite=site}),key:key11,canonical:item11,spec:label11,plantTitle:n=>plants7().title(n),
  modal:(title,ui)=>modal7(ctx,title,ui,'farm-editor'),
  refresh:()=>refresh11(d),photo:(name,example)=>library?.plantImage?.(name,example?[]:entries11(d,'photo'))||'',
  async save(plan,base){
   if(plan.profile.site!==site)throw Error('conflict');
   if(plan.demo||plan.zones.some(z=>z.demo||z.link?.startsWith('demo:')))throw Error('example');
   if(!active()||expire()||!x.loaded||!navigator.onLine||x.netError)throw Error('offline');
   if((stored()?.rev||0)!==base)throw Error('conflict');
   const record={id:doc,kind:'farmMap',...plan,updated:new Date().toISOString(),token:uid7()};
   try{
    const saved=await write11(d,record,base);
    if(d.alive&&(stored()?.rev||0)<=saved.rev)x.records.set(doc,saved);
    if(active())map.update();
    syncFarmLinks11(d,farms).catch(()=>{});
   }catch(e){if(e.message==='conflict')refresh11(d);throw e}
  },
  count(source){
   if(!active())return;
   if(!source.plot&&source.location===site&&farms.match(source.location,source.section)?.number===source.section){
    chooseCount11(ctx,farms,{site:source.location,bed:source.section});
    return;
   }
   // Other mapped spaces retain their original plot-specific workflow.
   const form=d.form9?.s||visible11(d,x.draft)?.form;
   if(d.paper9||d.form9?.saving||form&&(form.site||form.bed||form.counted||form.checked||form.rows?.some(r=>r.name||r.pot||r.qty||r.barcode||r.notes||r.plot||r.diameter||r.height||r.stage))){
    if(!confirm('يوجد نموذج مفتوح. هل تريد الانتقال إليه لمراجعته أولا؟'))return;
   }else{
    const {location,section,plot}=source;
    const initial={site:location,bed:section,mapPlot:plot||'',date:today11(),counted:'',checked:'',english:'',source:'',group:null,
     rows:[{name:'',pot:'',barcode:'',height:'',diameter:'',qty:'',stage:'',spec:'',override:'',notes:'',...(plot?{plot}:{})}]};
    d.form9={s:initial,last:'',saving:false};
   }
   switchPage(11);
  }
 });
 d.refresh11=()=>{
  if(!active())return;
  map.update();
  if(x.loaded&&!x.netError&&d.storage.field?.list)syncFarmLinks11(d,farms).catch(()=>{});
 };
 if(x.loaded&&d.storage.field?.list)syncFarmLinks11(d,farms).catch(()=>{});
 if(sketch){
  const files=document.createElement('details');
  files.className='atlas-attachment';
  files.innerHTML='<summary>مرفقات الخريطة</summary><span data-site-status></span><button class="action" data-add-map disabled>إضافة خريطة</button><div data-site-map></div>';
  container.append(files);siteMapSlot(ctx,site);
 }
 watchFarm11(ctx);
 const cleanup=token.cleanup.bind(token);
 token.cleanup=()=>{map.remove();cleanup()};
}
// Site-specific document keys are fixed independently of selector order and display names.
const farmDocs11=new Map([
 ['المزرعة أ','9209a7c82b304247b9fb1fd5358e0331'],
 ['المزرعة ب','13968e33d8894b46aa5144b9bda05bda'],
 ['مزرعة النورية','0ee02eea37ce4101b9c1d3735a9bb931'],
 ['مزرعة الهيج','74f682e60c0949499478c12404efab85']
]);
const farmDoc11=site=>prefix11+'b_'+(farmDocs11.get(site)||'140cc32e29b948ed880809d46dadf138');
const farmVersions11=x=>[undefined,...farmDocs11.keys()].map(site=>x.records.get(farmDoc11(site))?.rev||0).join(':');
async function farmContext11(d){
 const mod=await import(new URL('farm-plan.js?v=7',deskRoot).href);
 const plan=site=>{
  const source=atlas.sites.get(site),saved=d.stock11.records.get(farmDoc11(site));
  if(!source||saved)return mod.farmPlan(saved);
  return {version:2,profile:{site,title:atlas.title(site),mapUrl:source.url},
   zones:source.guide.map(({number,points})=>({id:'main-'+number,number,code:number,name:'',points}))};
 };
 const getBeds=site=>mod.bedGuide(plan(atlas.key(site)),atlas.key(site));
 const match=(site,bed)=>mod.bedMatch(getBeds(site),bed);
 return {plan,get mapSite(){return plan().profile.site},getBeds,match,draw(beds,selected,site){
   const a=atlas.sites.get(atlas.key(site));
   return a?atlas.svg(a,selected,beds):mod.workerSvg(beds,selected);
  },
  stamp:(site,bed,rows)=>{
   const b=match(site,bed);
   return !atlas.sites.has(atlas.key(site))&&b&&b.number===bed&&!rows.some(r=>r.plot)?{farmBedId:'main-'+b.number}:{};
  }};
}
async function syncFarmLinks11(d,farms){
 const x=d.stock11;
 if(!d.alive||!x.loaded||x.netError||!navigator.onLine||!d.storage.field?.list)return;
 const revision=farmVersions11(x);
 if(x.guideRevision===revision||x.syncingBeds)return;
 x.syncingBeds=true;
 try{
  const {service}=await import(new URL('count-desk.js?v=41',deskRoot).href);
  const active=()=>d.alive&&d===desk&&!expire();
  if(!active())return;
  const {unsynced}=await service({...photoService7(d),...farms,active}).syncBeds();
  if(!unsynced)x.guideRevision=revision;
 }finally{
  x.syncingBeds=false;
  if(d.alive&&revision!==(farmVersions11(x)))syncFarmLinks11(d,farms).catch(()=>{});
 }
}

const makeStore7=uid=>authClient.workspace(uid);
const fileTypes7=['الكل','جرد','مالية','عمالة','سجلات ورخص','عقود','خرائط','تشغيل','أخرى'];
const choose7=items=>items.map(v=>'<option>'+esc7(v)+'</option>').join('');
const formValue7=(form,name)=>form.elements.namedItem(name).value.trim();
const class7=n=>['xlsx','xls','xlsm','csv','tsv'].includes(n)?'sheet':n==='pdf'?'pdf':n==='docx'?'word':['png','jpg','jpeg','gif','webp','avif'].includes(n)?'pic':'other';
const format7=n=>'<span class="d7-type t-'+class7(n)+'">'+glyph(({sheet:'Layers3',pdf:'FileChartColumn',word:'BookOpen',pic:'ScanLine',other:'ClipboardList'})[class7(n)])+'<bdi>'+esc7(n.toUpperCase().slice(0,6)||'FILE')+'</bdi></span>';
const fold7=s=>plain(s.normalize('NFKC').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[\u200e\u200f\u2066-\u2069]/g,''));
// One manager-only library. The same encrypted photo records supply the
// dashboard, farm map and the small per-invitation field guides.
const unedited7={id:n=>n,title:n=>n,active:n=>n,rows:list=>list,hints:()=>({}),find:()=>null};
const plants7=()=>desk?.stock11?.directory||unedited7;
const turf7=n=>U.isTurf(plants7().id(n));
async function indexPlants7(d){
 const photos=entries11(d,'photo');
 if(!photos.length)return;
 const {plantIndex}=await import(new URL('plant-library.js?v=3',deskRoot).href);
 if(d.alive)d.stock11.directory=plantIndex(entries11(d,'photo'));
}
function photoService7(d){
 const x=d.stock11;
 const ready=()=>d.alive&&d===desk&&!expire()&&x.loaded&&!x.netError&&navigator.onLine;
 return {
  storage:d.storage.field,ownerKey:d.key,baseURL:deskRoot,
  localFarmNames:site=>actual11(d,'count').filter(c=>(c.location||c.site)===site)
   .flatMap(c=>c.rows.filter(r=>r.localApproved&&!r.retail).map(r=>r.name)),
  getSales:()=>actual11(d,'move').filter(m=>m.type==='sale'&&m.date<=today11()),
  photosReady:()=>x.loaded&&!x.netError,
  directory:plants7,
  getPhotos:()=>entries11(d,'photo').filter(p=>p.src&&p.liveGuide&&!p.removed),
  guidePhotos:()=>entries11(d,'photo').filter(p=>p.liveGuide),
  listedNames:()=>entries11(d,'photo').filter(p=>p.listed&&!p.removed).map(p=>p.label||p.name),
  async savePhoto(name,photo,rev,listed,{label=name,removed=false}={}){
   const hash=await crypto.subtle.digest('SHA-256',json7(['photo',d.workspaceId,name]));
   const id=prefix11+'p_'+Array.from(new Uint8Array(hash).slice(0,20),n=>n.toString(16).padStart(2,'0')).join('');
   const check=()=>{
    if(!ready())throw Error('offline');
    if(x.pending.has(id)||(x.records.get(id)?.rev||0)!==rev)throw Error('conflict');
   };
   check();
   const previous=x.records.get(id);
   let large=photo===undefined?previous?.large:undefined;
   if(photo?.jpeg){
    const batch=uid7(),key=blockId(batch,0),bytes=photo.jpeg;
    if(!bytes.length||bytes.length>partSize)throw Error('size');
    // Keep a larger, metadata-free photo out of the stock list and guest forms.
    const box=await wrap7(await d.key,'blocks',key,bytes);
    check();await d.storage.write([{kind:'blocks',id:key,box}]);
    large={id:batch,parts:1,size:bytes.length};
   }
   check();
   const src=photo===undefined?previous?.src||'':photo?.thumb||'';
   const aliases=[...new Set([...(previous?.aliases||[]),previous?.label].filter(n=>n&&n!==name&&n!==label))];
   const record={id,kind:'photo',name,label:label===name?'':label,aliases,removed,src,large,listed,
    liveGuide:photo!==undefined||!!previous?.liveGuide,updated:new Date().toISOString(),token:uid7()};
   const saved=await write11(d,record,rev);
   if(d.alive&&(x.records.get(id)?.rev||0)<=saved.rev){
    x.records.set(id,saved);
    await indexPlants7(d);
    x.field14?.sync(true);
   }
  }
 };
}
async function docs7(ctx){
 const {d,container,active}=ctx;
 container.innerHTML=`<div class="pl-tabs" role="group" aria-label="محتويات القسم">
  <button type="button" aria-controls="projectFiles" aria-pressed="true">${glyph('BookOpen')}مستندات المشروع</button>
  <button type="button" aria-controls="plantFiles" aria-pressed="false">${ic('sprout')}أسماء النباتات وصورها</button>
 </div><div id="projectFiles" class="d7"><p role="status">جار فتح المستندات…</p></div><div id="plantFiles" hidden></div>`;
 const el=container.querySelector('#projectFiles'),library=container.querySelector('#plantFiles');
 const savedView=d.documentView;d.documentView=null;
 const [docs,plants]=container.querySelectorAll('.pl-tabs button');
 let opened=false;
 const choose=async show=>{
  docs.setAttribute('aria-pressed',String(!show));plants.setAttribute('aria-pressed',String(show));
  el.hidden=show;library.hidden=!show;
  const heading=document.querySelector('#main .pagehead h1'),title=show?'أسماء النباتات وصورها':'المستندات والصور';
  if(heading)heading.textContent=title;
  document.title=title+' | مشاتل النسيم';
  const target=new URL(location.href);
  if(show){target.searchParams.set('section','documents');target.searchParams.set('library','plants')}
  else target.searchParams.delete('library');
  if(target.href!==location.href)history.replaceState(history.state,'',target);
  if(!show||opened)return;
  opened=true;library.innerHTML='<p role="status">جار فتح صور النباتات…</p>';
  try{
   const [mod]=await Promise.all([import(new URL('plant-library.js?v=3',deskRoot).href),d.stock11.ready]);
   if(!active())return;
   const api=photoService7(d),x=d.stock11;
   const names=()=>[...data.stock.sheets.flatMap(w=>w.rows.map(r=>r.name)),
    ...actual11(d,'count').flatMap(c=>c.rows.map(r=>r.name)),
    ...actual11(d,'move').map(m=>m.item?.name)];
   const resync=async()=>{
    const {service}=await import(new URL('count-desk.js?v=41',deskRoot).href);
    const manager=service({...api,...await farmContext11(d),active:()=>d.alive&&d===desk&&!expire(),groups:[{rows:catalogue11().items}]});
    return manager.syncPhotos();
   };
   d.refresh11=mod.mountLibrary({host:library,active,modal:(...args)=>modal7(ctx,...args),glyph,
    download:(bytes,name)=>fileSave7(ctx,bytes,name),read:ref=>bytes7(d,ref),names,
    records:()=>entries11(d,'photo'),ready:()=>x.loaded&&!x.netError&&navigator.onLine,
    save:api.savePhoto,resync,refresh:()=>refresh11(d)});
  }catch{
   if(active()){
    opened=false;
    library.innerHTML='<p class="d7-alert" role="alert">تعذر فتح صور النباتات. <button class="d7-text">إعادة المحاولة</button></p>';
    library.querySelector('button').onclick=()=>choose(true);
   }
  }
 };
 docs.onclick=()=>choose(false);plants.onclick=()=>choose(true);
 const url=new URL(location.href);
 if(!savedView?.seek&&url.searchParams.get('library')==='plants'){
  choose(true);
 }
 const both=await Promise.allSettled([packed7(d,'index').then(data7),load7(d,'files')]);
 if(!active())return;
 if(both[0].status==='fulfilled')d.seeds=both[0].value;
 if(both[1].status==='fulfilled')d.files=both[1].value;
 const privateError=both[1].status==='rejected',seedError=both[0].status==='rejected';
 const [docsUI]=await Promise.all([import(new URL('documents.js?v=5',deskRoot).href),d.stock11.ready]);
 const metaReady=active()&&navigator.onLine&&await readFarmMeta11(d);
 if(!active())return;
 const x=d.stock11;
 const keyOf=f=>f.seed?'source:'+f.name:'upload:'+f.id;
 const options=new Map(entries11(d,'documentMeta').map(r=>[r.fileKey,r]));
 const source=[...d.files].sort((a,b)=>b.created.localeCompare(a.created)).concat(d.seeds);
 const files=source.map(f=>{
  const meta=options.get(keyOf(f));
  return {...f,stockSource:!!f.seed&&f.cat==='جرد',cat:meta?.cat||f.cat,archived:!!meta?.archived};
 });
 const stockFile=files.find(f=>f.stockSource);
 const category=d.docCategory&&stockFile?(stockFile.archived?'الأرشيف':stockFile.cat):d.docCategory||'';d.docCategory='';
 const stop=docsUI.mountDocuments({
  el,files,categories:fileTypes7,icon:glyph,active,initialCategory:category,
  warning:(metaReady?'':'تعذر تحديث التصنيف والأرشيف. ')+(seedError?'تعذر جلب مستندات المشروع. ':'')+(privateError?'تعذر جلب مستنداتك السحابية. ':''),
  preview:f=>preview7(ctx,f),reload:()=>render(),openStock:openSheet11,sheets:data.stock.sheets,
  importStock:f=>importStock11(ctx,f),
  upload:(done,category)=>addFile7(ctx,done,category),
  async download(f){const bytes=await bytes7(d,f);if(active())fileSave7(ctx,bytes,f.name)},
  async thumbnail(f){
   const ext=suffix7(f.name);
   if(!['jpg','jpeg','png','webp','gif','avif'].includes(ext)||f.size>5*1024*1024)return '';
   const bytes=await bytes7(d,f);if(!active())return '';
   const src=URL.createObjectURL(new Blob([bytes],{type:'image/'+(ext==='jpg'?'jpeg':ext)}));
   ctx.token.urls.add(src);return src;
  },
  async saveMeta(f,{cat,archived}){
   if(!metaReady||!active()||expire()||!x.loaded||!navigator.onLine||x.netError||!fileTypes7.slice(1).includes(cat))throw Error('offline');
   const fileKey=keyOf(f),hash=await crypto.subtle.digest('SHA-256',json7(['doc-meta',d.workspaceId,fileKey]));
   const id=prefix11+'b_'+Array.from(new Uint8Array(hash).slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
   const base=options.get(fileKey)?.rev||0;
   const saved=await write11(d,{id,kind:'documentMeta',fileKey,cat,archived:!!archived,token:uid7(),updated:new Date().toISOString()},base);
   if(d.alive){x.records.set(id,saved);options.set(fileKey,saved)}
  }
 });
 if(savedView&&active()){
  if(savedView.seek)choose(false);
  if(savedView.archive)el.querySelector('[data-nd-view="archive"]')?.click();
  if(savedView.cat)Array.from(el.querySelectorAll('[data-nd-cat]')).find(b=>b.dataset.ndCat===savedView.cat)?.click();
  const input=el.querySelector('#docSearch');
  if(savedView.type)el.querySelector('#ndType').value=savedView.type;
  if(savedView.sort)el.querySelector('#ndSort').value=savedView.sort;
  input.value=savedView.query||'';input.dispatchEvent(new Event('input'));
  if(savedView.seek){input.focus({preventScroll:true});input.scrollIntoView({block:'center'})}
  else if(savedView.top!=null)window.scrollTo(0,savedView.top);
 }

 const cleanup=ctx.token.cleanup.bind(ctx.token);
 ctx.token.cleanup=()=>{stop?.();cleanup()};

}
function addFile7(ctx,done,preferred,mapSite=''){
 const {d,active}=ctx;
 const dlg=modal7(ctx,mapSite?'خريطة الموقع · '+mapSite:'رفع ملف',`<form class="d7-form" autocomplete="off">
 <label class="d7-upload">${glyph('FileSearch')}اختر من الجهاز<input type="file" required name="file"></label>
 <label>التصنيف<select name="category">${choose7(['أخرى',...fileTypes7.slice(1,-1)])}</select></label>
 <label>وصف للبحث <small>اختياري</small><input name="info" maxlength="230" placeholder="مثل رخصة المشتل الرئيسي"></label>
 <label>تاريخ الانتهاء <small>اختياري</small><input type="date" name="expiry" dir="ltr"></label>
 <p class="sub">حتى 20 ميغابايت. يحفظ الملف كما ترفعه. احجب بيانات الهوية والجواز قبل الرفع.</p>
 <span role="status"></span><button class="d7-primary" type="submit">${glyph('Check')}حفظ في المستندات</button>
 <button id="uploadReview" type="submit" class="d7-text" hidden>حفظ ومراجعة استيراد الجرد</button></form>`);
 const form=dlg.querySelector('form'),message=form.querySelector('[role=status]'),submit=form.querySelector('[type=submit]'),quit=dlg.querySelector('.d7-close');
 const fileInput=form.elements.namedItem('file'),category=form.elements.namedItem('category'),review=form.querySelector('#uploadReview');
 if(preferred&&preferred!=='الكل'&&[...category.options].some(o=>o.value===preferred))category.value=preferred;
 if(mapSite){
  fileInput.accept='image/jpeg,image/png,image/webp';category.disabled=true;
  form.elements.namedItem('info').value='خريطة '+mapSite;
  form.elements.namedItem('expiry').parentElement.hidden=true;
  form.querySelector('.sub').textContent='صورة PNG أو JPG أو WebP حتى 20 ميغابايت. تحفظ الخريطة الجديدة في المستندات وتظهر في هذا الموقع فقط. تبقى النسخ السابقة محفوظة.';
  submit.lastChild.textContent='حفظ وعرض الخريطة';
 }
 let productFile,products,branch,reading=false,uploading=false;
 const updateReview=()=>{
  if(branch){
   const linked=!!branch.value;
   if(linked)category.value='تشغيل';
   category.disabled=linked;
   review.hidden=true;
   message.textContent='';
   return;
  }
  const table=['xlsx','xls','xlsm','csv','tsv'].includes(suffix7(safeName7(fileInput.files[0]?.name||'')));
  review.hidden=!table||category.value!=='جرد';
  message.textContent=!table?'':review.hidden?'لاستيراد جداول الجرد اختر تصنيف «جرد».':'المراجعة لا تغير الرصيد حتى اعتماد الجرد.';
 };
 category.onchange=updateReview;
 fileInput.onchange=async()=>{
  if(mapSite||uploading)return;
  const file=fileInput.files[0];
  category.disabled=false;
  branch?.parentElement.remove();branch=products=productFile=null;
  reading=submit.disabled=false;
  if(!file||file.size>maximum||suffix7(safeName7(file.name))!=='csv')return updateReview();
  review.hidden=true;reading=submit.disabled=true;
  message.textContent='جار فحص الجدول…';
  try{
   const {readSheets}=await import(new URL('stock-import.js?v=2',deskRoot).href);
   const [sheet]=await readSheets(new Uint8Array(await file.arrayBuffer()),'csv');
   if(!active()||!dlg.open||file!==fileInput.files[0])return;
   const list=productList7(sheet,true);
   if(!list||data.units.length<=5)return;
   productFile=file;products=list;
   const label=document.createElement('label');
   label.textContent='عرض دليل المنتجات في الفرع';
   const hint=document.createElement('small');
   hint.textContent=' · '+list.count.toLocaleString('en-US')+' منتج · معرف المصدر '+list.source+' · دون تغيير الرصيد';
   branch=document.createElement('select');branch.name='productBranch';
   branch.append(new Option('حفظ في المستندات فقط',''));
   const store=await productStore15();
   if(!active()||!dlg.open||file!==fileInput.files[0])return;
   for(const u of data.units.slice(5)){
    if(store.branchByName(u.name)){
     try{store.validateList(u.name,list)}catch{continue}
    }else if(store.branchByName(list.source)||list.source==='الراشدية')continue;
    branch.append(new Option('فرع '+u.name,u.name));
   }
   branch.onchange=updateReview;label.append(hint,branch);
   category.parentElement.after(label);category.value='تشغيل';
  }catch{/* A CSV outside the catalogue format is still a normal document. */}
  finally{
   if(dlg.open&&file===fileInput.files[0]){reading=submit.disabled=false;updateReview()}
  }
 };
 dlg.oncancel=e=>{if(uploading)e.preventDefault()};
 form.onsubmit=async e=>{
  e.preventDefault();if(submit.disabled||reading||uploading)return;
  const file=form.elements.namedItem('file').files[0];if(!file)return;
  if(!file.size||file.size>maximum){message.textContent=file.size?'حجم الملف يتجاوز 20 ميغابايت.':'الملف فارغ.';return}
  const reviewNow=e.submitter===review&&!review.hidden;
  uploading=quit.disabled=submit.disabled=review.disabled=true;message.textContent='جار حفظ الملف…';
  try{
   const meta={cat:formValue7(form,'category'),info:formValue7(form,'info'),expiry:formValue7(form,'expiry'),title:safeName7(file.name)};
   if(branch?.value){
    const site=branch.value;
    if(productFile!==file||!products||!data.units.slice(5).some(u=>u.name===site))throw Error('catalog');
    const {count,source,version}= (await productStore15()).validateList(site,products);
    meta.products={count,source,version,site};meta.cat='تشغيل';
    meta.info ||= 'دليل منتجات فرع '+site+' · '+count.toLocaleString('en-US')+' منتج · معرف المصدر '+source;
   }
   if(mapSite){
    if(!await validSiteImage(file).catch(()=>false)){
     message.textContent='اختر صورة صالحة بصيغة PNG أو JPG أو WebP.';
     uploading=quit.disabled=submit.disabled=review.disabled=false;return;
    }
    if(!active())return;
    meta.siteMap={version:1,site:mapSite};meta.cat='خرائط';
   }
   const result=await upload7(d,file,meta,n=>{message.textContent='جار الحفظ '+num(n*100)+'%'});
   if(!active())return;
   d.files.unshift(result);
   let sync;
   if(meta.products){
    message.textContent='جار تحديث روابط الجرد…';
    try{sync=await syncRetail11(d,meta.products.site||'')}catch{sync={unsynced:1}}
   }
   if(!active())return;
   dlg.close();done(result,reviewNow);
   if(sync&&active()){
    const latest=meta.products;
    const title=(latest.sites||[latest.site]).join(' و');
    const note=sync.unsynced?'حفظ الملف وتعذر تحديث بعض الروابط. افتح روابط الجرد لإعادة المحاولة.':
     sync.updated?'تم تحديث '+num(sync.updated)+' من روابط الجرد. أعد فتح الرابط لظهور الأصناف.':'القائمة متاحة في روابط الفرع النشطة والجديدة.';
    const ok=modal7(ctx,'تم ربط المنتجات','<div class="df-content"><strong>'+esc7(title)+' · '+num(latest.count)+' منتج</strong><p>'+esc7(note)+'</p><button type="button" class="df-primary">تم</button></div>','df-dialog');
    ok.querySelector('.df-primary').onclick=()=>ok.close();
   }
  }catch(err){message.textContent=error7(err);uploading=quit.disabled=submit.disabled=review.disabled=false}
 };
}
async function preview7(ctx,f){
 const ext=suffix7(f.name),type=class7(ext);
 const dlg=modal7(ctx,f.name,`<div class="d7-preview-meta"><span>${esc7(f.cat)} · ${bi(size7(f.size))}${f.info?' · '+esc7(f.info):''}${f.expiry?' · ينتهي '+bi(esc7(f.expiry)):''}</span><button type="button" class="d7-primary" disabled>${glyph('ArrowDown')}تحميل</button></div><div class="d7-display">جار فتح الملف…</div>`,'d7-reader');
 const target=dlg.querySelector('.d7-display'),download=dlg.querySelector('button.d7-primary');
 const ok=()=>ctx.active()&&dlg.open;
 let reader,url;
 dlg.addEventListener('close',()=>{reader?.close(target);if(url){URL.revokeObjectURL(url);ctx.token.urls.delete(url)}},{once:true});
 try{
  const bytes=await bytes7(ctx.d,f);if(!ok())return;
  download.disabled=false;download.onclick=()=>fileSave7(ctx,bytes,f.name);
  if(type==='sheet'||type==='word'){
   reader=await import(new URL('reader.js?v=7',deskRoot).href);
   if(!ok())return;
   await reader.show(target,bytes,ext);
  }else if(type==='pic'||(type==='pdf'&&decoder.decode(bytes.slice(0,5))==='%PDF-')){
   const mime=type==='pdf'?'application/pdf':'image/'+(ext==='jpg'?'jpeg':ext);
   url=URL.createObjectURL(new Blob([bytes],{type:mime}));ctx.token.urls.add(url);
   const view=document.createElement(type==='pdf'?'iframe':'img');
   view.title=f.name;view.referrerPolicy='no-referrer';view.alt=f.name;view.src=url;
   view.onerror=()=>{if(ok())target.textContent='تعذرت المعاينة. يمكنك تحميل الملف.'};
   target.replaceChildren(view);
  }else if(['txt','md','json','log'].includes(ext)&&bytes.length<=1048576){
   const pre=document.createElement('pre');pre.dir='auto';pre.textContent=decoder.decode(bytes);target.replaceChildren(pre);
  }else target.textContent='المعاينة غير متاحة لهذا النوع. حمّل الملف لفتحه في تطبيقه.';
 }catch{if(ok())target.textContent=download.disabled?'تعذر فتح الملف. تحقق من الاتصال وأعد المحاولة.':'تعذرت المعاينة. يمكنك تحميل الملف.'}
}

// Keep assignments separate from the immutable source and from workshop decisions.
// The sheet and source cell identify an entry even when the table is filtered or paged.
const barDigits7=x=>String(x??'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
const barLabel7=r=>[r.name,r.pot,r.height,r.size,r.site,r.siteNo,r.bed,r.serial];
const barIcon7='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 8V3h5m10 0h5v5M2 16v5h5m10 0h5v-5M6 7v10m3-10v10m2-10v10m4-10v10m3-10v10"/></svg>';
function barCell7(r){
 const code=r.barcode||'';
 if(!desk)return code?showText(code):'—';
 return '<button type="button" class="bar7" data-bc="'+esc7(r.qtyCell)+'" aria-label="'+esc7((code?'تعديل باركود ':'إضافة باركود ')+r.name+(code?' '+code:''))+'" '+(desk.barReady?'':'disabled')+'>'+barIcon7+(code?'<bdi dir="ltr">'+esc7(code)+'</bdi>':desk.barReady?'إضافة':'…')+'</button>';
}
function barBind7(){
 if(!desk)return;
 const d=desk,w=data.stock.sheets[focusSheet],grid=$('#stockGrid'),note=$('#barNote7'),container=$('#stockRows');
 const rows=new Map(w.rows.map(r=>[r.qtyCell,r]));
 const token={alive:true,cleanup(){container.querySelector('dialog[open]')?.close()}};
 viewHandle=token;
 const active=()=>d.alive&&token.alive&&grid.isConnected;
 const byCell=new Map();
 d.stock11.barsLoaded=false;d.barReady=false;
 const redraw=()=>stockGrid(Number(grid.dataset.page||0));
 let prefix;
 async function load(){
  note.textContent='';d.stock11.barsLoaded=false;d.barReady=false;
  try{
   const hash=await crypto.subtle.digest('SHA-256',json7(['stock-v1',w.name]));
   prefix='z_'+Array.from(new Uint8Array(hash).slice(0,16),c=>c.toString(16).padStart(2,'0')).join('')+'_';
   if(!active())return;
   const list=await d.storage.list('decisions',prefix),key=await d.key;
   const items=await Promise.all(list.map(async v=>({...data7(await open7(key,'barcode',v.id,v.box,v.rev)),rev:v.rev,id:v.id})));
   if(!active())return;
   byCell.clear();
   for(const item of items){
    const row=rows.get(item.cell);
    if(!row||item.sheet!==w.name||item.id!==prefix+item.cell.toLowerCase()||JSON.stringify(item.entry)!==JSON.stringify(barLabel7(row)))throw Error('mismatch');
    byCell.set(item.cell,item);
   }
   for(const row of rows.values())row.barcode=byCell.get(row.qtyCell)?.barcode??'';
   d.barReady=true;redraw();
  }catch{
   if(!active())return;
   note.innerHTML='تعذر جلب الباركود. <button type="button" class="d7-text">إعادة المحاولة</button>';
   note.querySelector('button').onclick=load;
  }
 }
 grid.addEventListener('click',e=>{
  const b=e.target.closest('button[data-bc]');
  if(!b||!active()||!d.barReady)return;
  const cell=b.dataset.bc,r=rows.get(cell),code=r.barcode||'',id=prefix+cell.toLowerCase(),rev=byCell.get(cell)?.rev||0;
  const hint=[r.pot!=null?'الوعاء أو الوحدة '+r.pot:'',r.height,r.size,r.site,cell].filter(Boolean).join(' · ');
  const dialog=modal7({container},code?'تعديل الباركود':'إضافة باركود',
   '<form class="d7-form" autocomplete="off"><div><strong>'+esc7(r.name)+'</strong><div class="sub">'+esc7(hint)+'</div></div><label>الباركود<input name="barcode" type="text" dir="ltr" maxlength="128" autocapitalize="off" spellcheck="false" value="'+esc7(code)+'" autofocus></label><span role="status"></span><button class="d7-primary" type="submit">حفظ</button></form>');
  const form=dialog.querySelector('form'),input=form.elements.namedItem('barcode'),status=form.querySelector('[role=status]'),submit=form.querySelector('button'),exit=dialog.querySelector('.d7-close');
  input.select();
  dialog.oncancel=e=>{if(submit.disabled)e.preventDefault()};
  form.onsubmit=async ev=>{
   ev.preventDefault();if(submit.disabled||!active())return;
   const barcode=barDigits7(input.value.trim());
   if(barcode===code){dialog.close();return}
   if(/[\x00-\x1f\x7f\u200e\u200f\u202a-\u202e\u2066-\u2069]/.test(barcode)){status.textContent='راجع الرموز المدخلة.';return}
   if(!barcode&&code&&!confirm('مسح باركود هذا البند؟'))return;
   const item={sheet:w.name,cell,entry:barLabel7(r),barcode};
   submit.disabled=exit.disabled=true;status.textContent='جار الحفظ…';
   try{
    const box=await wrap7(await d.key,'barcode',id,json7(item),rev+1);
    if(!active())return;
    await d.storage.save(id,rev,box);
    if(!active())return;
    byCell.set(cell,{...item,id,rev:rev+1});r.barcode=barcode;dialog.close();redraw();
    note.textContent=barcode?'تم حفظ الباركود.':'تم مسح الباركود.';
   }catch(err){
    if(!active())return;
    submit.disabled=exit.disabled=false;
    if(err.message==='conflict'){
     submit.disabled=true;exit.disabled=false;dialog.oncancel=null;
     status.textContent='تغير الباركود من جهاز آخر. أغلق النافذة لمراجعة التعديل.';
     dialog.addEventListener('close',()=>{if(active())load()},{once:true});
    }else status.textContent=error7(err);
   }
  };
 });
 load();
}




function countSources9(){
 const sourceSheets=data.stock.sheets.slice(0,2);
 const numPad=s=>barDigits7(s).trim().replace(/٫/g,'.').replace(/(\d)\s*(?:الى|إلى|[-–])\s*(\d)/g,'$1–$2');
 const potName=val=>{
  const v=String(val??'').trim();
  if(U.productionCode(v))return U.productionCode(v);
  if(U.area({pot:v}))return U.areaUnit;
  if(/^\d+$/.test(v))return 'مركن '+v;
  if(v.includes('كيس')&&v.includes('لتر')&&v.match(/\d+/))return 'كيس '+v.match(/\d+/)[0]+' لتر';
  return v;
 };
 const cm=height11;
 const grade=v=>{
  const d=numPad(v??'').replace(/\s*بوصة$/,'');
  return /^\d+\.\d+$/.test(d)?String(Number(d)):d;
 };
 const measureOf=r=>turf7(r.name)||potName(r.pot)==='م² / m²'?'area':grade(r.size)?(cm(r.height)?'both':'diameter'):cm(r.height)?'height':r.pot?'pot':'';
 const sourceTitles=[['الشجيرات والغطاء الأرضي والصباريات','Shrubs, ground cover & cacti'],['شتلات جميع المزارع','All farms · Trees and plants']];
 const templateRow=r=>{
  const spec=measureOf(r);
  return {name:String(r.name??''),pot:spec==='area'?U.areaUnit:potName(r.pot),
   height:spec==='area'?'':cm(r.height),diameter:spec==='area'?'':grade(r.size),spec};
 };
 return {sourceSheets,sourceTitles,potName,cm,grade,measureOf,numPad,templateRow};
}

// One controller per live view. Hold it outside the map and balance cards,
// which can be redrawn independently while a review is open.
// Product identities come only from the selected branch's encrypted file or
// an explicit supervisor approval. No counts, source metadata or photos go in the link.
function branchDirectory11(source,counts,site){
 const products=source.map(p=>({...p}));
 const originals=new Map(products.map(p=>[p.productId,p]));
 const key=r=>[r.name,r.pot].filter(Boolean).map(match11).join(' ');
 const named=new Set(products.map(key)),seen=new Set(),barcodes=new Set(products.map(p=>p.barcode).filter(Boolean));
 // Current approved counts are supplied newest first. Conflicting barcodes
 // never replace the source or become the identity of another item.
 for(const c of counts){
  if(c.void||(c.location||c.site)!==site)continue;
  for(const r of c.rows){
   if(!r.retail)continue;
   if(r.productId){
    const known=originals.get(r.productId);
    if(known&&known.serial===r.serial&&r.barcode&&!known.barcode&&!barcodes.has(r.barcode)){
     known.barcode=r.barcode;barcodes.add(r.barcode);
    }
   }else if(r.localId&&!seen.has(r.localId)&&!named.has(key(r))&&(!r.barcode||!barcodes.has(r.barcode))){
    seen.add(r.localId);named.add(key(r));if(r.barcode)barcodes.add(r.barcode);
    products.push({localId:r.localId,productId:'',serial:'',barcode:r.barcode||'',name:r.name,pot:r.pot||''});
   }
  }
 }
 return products;
}
// Load both private sources for supervisor review. Storage returns only encrypted
// documents belonging to this manager's workspace. Never put this pair in a link.
async function sourceSnapshot15(d){
 await d.stock11.ready;
 const live=()=>d.alive&&d===desk&&isOpen&&!expire()&&navigator.onLine;
 if(!live())throw Error('يتطلب تحميل الدليل حساب المشرف واتصالا بالإنترنت.');
 const [store,files,ok]=await Promise.all([productStore15(),load7(d,'files'),readFarmMeta11(d)]);
 if(!ok||!live())throw Error('تعذر التحقق من أحدث مستندات الفرع.');
 const all=data.units.slice(5).map(u=>u.name),sites=Object.create(null),lists=Object.create(null),chosen=Object.create(null);
 const revisions=entries11(d,'documentMeta');
 for(const site of all){
  const key=store.branchByName(site)||site;
  if(sites[key])throw Error('تكرر اسم المشتل. راجع تعريف الفروع.');
  sites[key]=site;
  const file=store.sourceFor(site,files,revisions);
  if(file)chosen[key]=file;
 }
 // Uploaded blocks are immutable. Recheck source IDs and decisions every
 // time, but avoid downloading and parsing 2 spreadsheets on every click.
 const cache=d.catalogCache15??=new Map();
 await Promise.all(Object.entries(chosen).map(async([key,file])=>{
  const cached=cache.get(key);
  if(cached?.id===file.id&&cached.rev===file.rev){lists[key]=cached.list;return}
  const {readSheets}=await import(new URL('stock-import.js?v=2',deskRoot).href);
  const [sheet]=await readSheets(await bytes7(d,file),'csv');
  const list=productList7(sheet,true);
  if(!list||list.count!==file.products.count||list.source!==file.products.source)
   throw Error('تعذر مطابقة دليل الفرع. راجع ملف المنتجات في المستندات.');
  lists[key]=store.validateList(sites[key],list);
  if(live())cache.set(key,{id:file.id,rev:file.rev,list:lists[key]});
 }));
 if(!live())throw Error('أعد فتح دليل المنتجات.');
 const record=d.stock11.records.get(store.recordId);
 const result=store.directoryData(lists,record);
 const version=JSON.stringify([result.rev,...store.keys.map(k=>chosen[k]?.id||'')]);
 return {store,lists,chosen,sites,record,result,version};
}
async function branchCatalog11(d,site){
 const available=()=>d.alive&&d===desk&&!expire()&&navigator.onLine&&d.stock11.loaded&&!d.stock11.netError;
 if(!available()||!data.units.slice(5).some(u=>u.name===site))throw Error('تحقق من الفرع والاتصال ثم أعد المحاولة.');
 const [snapshot,countsReady,movesReady]=await Promise.all([sourceSnapshot15(d),readFarmMeta11(d,'c_'),readFarmMeta11(d,'m_')]);
 if(!available()||!countsReady||!movesReady)throw Error('تعذر التحقق من أحدث مستندات الفرع.');
 const {store,lists,chosen,result}=snapshot,key=store.branchByName(site),list=lists[key||site];
 if(key&&!list)throw Error('ارفع قائمة '+site+' في دليل المنتجات الموحد أولا.');
 const products=branchDirectory11(list?.products||[],actual11(d,'count'),site);
 const catalogId=await hashStock11([chosen[key||site]?.id||'',site,products]);
 const ids=new Set(products.map(p=>p.productId||p.localId));
 const unmatched=(d.stock11.field14?.current(site,today11(),false,false)||[])
  .filter(r=>r.item.retail&&(r.qty||r.held)&&!ids.has(r.item.productId||r.item.localId)).map(r=>r.item);
 const replacements=key?store.replacementsFor(result,key):new Map();
 return {products,catalogId,source:list?.source||'',unmatched,replacements};
}
function syncRetail11(d,site=''){
 // Keep overlapping login, upload and retry operations in order on this device.
 const run=async()=>{
  const {service}=await import(new URL('count-desk.js?v=41',deskRoot).href);
  await d.stock11.ready;
  const active=()=>d.alive&&d===desk&&!expire()&&navigator.onLine;
  const api=service({...photoService7(d),active,retailSites:data.units.slice(5).map(u=>u.name),branchCatalog:name=>branchCatalog11(d,name)});
  return api.syncRetail(site);
 };
 return d.guideQueue15=(d.guideQueue15||Promise.resolve()).then(run,run);
}
function checkGuides15(d){
 const x=d.stock11;
 if(!x.loaded||x.netError||!x.field14||x.guidesChecked15)return;
 x.guidesChecked15=true;
 syncRetail11(d).then(result=>{if(result.unsynced)x.guidesChecked15=false}).catch(()=>{x.guidesChecked15=false});
}
async function storeSources15(d,paired,shown,active){
 const {store,sites,version,chosen,lists}=await sourceSnapshot15(d);
 if(!active()||shown!==version)throw Error('تغير دليل المنتجات. حدث القائمة ثم أعد المحاولة.');
 const batch=[],added=[],key=await d.key;
 for(const kind of store.keys){
  if(!paired[kind])continue;
  const site=sites[kind];
  if(!site)throw Error('تعذر تحديد مشتل '+store.titles[kind]+' في حساب النسيم.');
  const list=store.validateList(site,paired[kind]);
  if(chosen[kind]?.products.site===site&&JSON.stringify(lists[kind])===JSON.stringify(list))continue;
  const file=store.csvFile(kind,list),id=uid7();
  if(file.size>partSize)throw Error('تجاوز حجم قائمة المشتل الحد المسموح.');
  const meta={name:file.name,title:file.name,cat:'تشغيل',size:file.size,parts:1,created:new Date().toISOString(),expiry:'',
   info:'دليل منتجات '+site+' · معرف دفترة '+list.source,products:{site,count:list.count,source:list.source,version:1}};
  batch.push(await fileBlock7(key,id,file,0),{kind:'files',id,box:await wrap7(key,'files',id,json7(meta))});
  added.push({...meta,id,rev:1});
 }
 if(!active()||expire())throw Error('أعد فتح دليل المنتجات.');
 // Both catalogues and their encrypted contents are committed atomically.
 if(batch.length){await d.storage.write(batch);d.files.unshift(...added)}
 const outcome=await syncRetail11(d).catch(()=>({unsynced:1}));
 d.stock11.guidesChecked15=!outcome.unsynced;
 return {message:outcome.unsynced?'حفظت القوائم. تعذر تحديث بعض الروابط، اضغط تحديث روابط الجرد.':
  'القوائم جاهزة. '+(outcome.updated?'عدد الروابط المحدثة '+num(outcome.updated)+'.':'الروابط النشطة محدثة.')+' تظهر الأصناف عند إعادة فتح الرابط مع الإنترنت.'};
}
async function productPanel15(ctx){
 const {d,container,active}=ctx;
 const [store,ui]=await Promise.all([productStore15(),import(new URL('product-directory.js?v=1',deskRoot).href)]);
 if(!active())return;
 let shown;
 async function load(){
  const snapshot=await sourceSnapshot15(d);
  shown=snapshot.version;return snapshot.result;
 }
 async function save(change){
  const {record,result,version}=await sourceSnapshot15(d);
  if(!active()||version!==shown)throw Error('تغيرت القوائم أو قرارات الربط. حدث الدليل وراجع الأرقام.');
  if(change.status==='approved')ui.assertCompatible(result.khayf.find(p=>p.productId===change.khayfId),result.sharai.find(p=>p.productId===change.sharaiId));
  const next=store.decidePair(result,record,change,d.actor,new Date().toISOString(),uid7());
  try{
   const saved=await write11(d,next,result.rev);
   if(!d.alive)throw Error('lock');
   d.stock11.records.set(saved.id,saved);
  }catch(e){throw Error(error7(e))}
  return load();
 }
 const importCatalog=()=>store.importDialog({active,show:(...args)=>modal7(ctx,...args),
  readSheet:async file=>{
   const {readSheets}=await import(new URL('stock-import.js?v=2',deskRoot).href);
   const sheets=await readSheets(new Uint8Array(await file.arrayBuffer()),suffix7(file.name));
   return productList7(sheets.find(s=>!s.hidden),true);
  },commit:pair=>storeSources15(d,pair,shown,active)});
 await ui.mountDirectory(container,{active,load,save,importCatalog,importLabel:'استيراد قوائم دفترة',
  setupHint:'اختر ملف الدليلين، أو حدد تصدير دفترة لكل مشتل. ترتبط قائمة الراشدية بالشرائع فقط. تتحدث الروابط النشطة بعد الحفظ.',
  sync:()=>syncRetail11(d)});
}
function approvalHistory11(d){
 const history=new Map();
 for(const record of savedEntries11(d,'count')){
  for(const version of [...(record.versions||[]),record]){
   if(version.fieldSubmission&&version.proposalDecisions){
    const localItems=(version.rows||[]).filter(r=>r.retail&&r.localId).map(({localId,name,pot,barcode})=>({localId,name,pot,barcode}));
    history.set(version.fieldSubmission,{...version.proposalDecisions,localItems});
   }
  }
 }
 return history;
}

function attachCountManager11(ctx,farms,s=null,onPending=null){
 if(ctx.manager)return ctx.manager;
 const {d,active,token}=ctx;
 ctx.manager=import(new URL('count-desk.js?v=41',deskRoot).href).then(({mountDesk})=>{
  if(!active())return;
  const linksHost=document.createElement('div');
  linksHost.hidden=true;
  const {sourceSheets,sourceTitles,templateRow}=countSources9();
  const safeRows=list=>{
   const seen=new Set(),out=[];
   for(const r of plants7().rows(list.filter(r=>!r.retail))){
    if(!isPlant11(r))continue;
    const item=item11(r),k=key11(item);
    if(seen.has(k))continue;
    seen.add(k);out.push({...item,spec:U.area(item)?'area':r.spec||'pot'});
   }
   return out;
  };
  const x=d.stock11;
  const recent=()=>{
   const seen=new Set(),list=[];
   for(const c of entries11(d,'count')){
    const site=c.location||c.site,bed=c.bed||'',k=JSON.stringify([site,bed].map(match11));
    if(c.void||!flow14||flow14.isTrial(c)||x.pending.has(c.id)||seen.has(k)||c.rows.some(r=>r.retail))continue;
    seen.add(k);list.push({site,bed,date:c.date,rows:safeRows(c.rows)});
   }
   return list;
  };
  const available=id=>{
   if(!active()||!d.alive||expire())throw Error('أعد فتح قسم الجرد.');
   if(x.pending.has(id))throw Error('انتظر مزامنة جرد الموقع قبل اعتماد نسخة أخرى.');
  };
  const stock=async sub=>{
   const site=[sub.site,sub.bed].map(clean11).filter(Boolean).join(' / ');
   const hash=await crypto.subtle.digest('SHA-256',json7(['count',d.workspaceId,match11(site),sub.date]));
   const id=prefix11+'c_'+Array.from(new Uint8Array(hash).slice(0,20),n=>n.toString(16).padStart(2,'0')).join('');
   available(id);
   const doc=await d.storage.field.readStock(id);
   const previous=doc?visible11(d,await read11(d,doc)):null;
   available(id);return {id,site,previous,baseRev:doc?.rev||0,period:x.records.get(cycle11.cycleId)?.rev};
  };
  const prepare=async(sub,{id,site,previous,baseRev,period},other)=>{
   if(!flow14||flow14.isTrial(sub)||sub.rows.some(r=>flow14.isTrial(r)||flow14.placeOf(site,r.plot,plan11(d)).ambiguous)||period!==x.records.get(cycle11.cycleId)?.rev)throw Error('راجع الموقع وأعد فتح المراجعة.');
   available(id);
   const base=baseRev,rev=base+1,key=await d.key;
   // Approval and item decisions are written in one transaction. Photos remain
   // in the submitted request only, not in the ledger or subsequent worker links.
   const farmNames=new Set(sub.retail?[]:photoService7(d).localFarmNames(sub.site).map(match11));
   const accepted=await Promise.all(sub.rows.map(async ({photo,proposal,...r})=>{
    if(!r.retail&&farmNames.has(match11(r.name)))r.localApproved=true;
    if(r.retail&&!r.productId&&!r.localId){
     if(!r.localApproved)throw Error('راجع المقترحات قبل الاعتماد.');
     r.localId=await hashStock11(['approvedProduct',sub.site,match11(r.name),match11(r.pot)]);
    }
    return {...r,notes:'',stage:'',area:!r.retail&&U.area(r)};
   }));
   const rows=[...other.map(r=>({...r,observedAt:r.observedAt||previous?.updated})),...accepted];
   const saved={kind:'count',...farms.stamp(sub.site,sub.bed,rows),id,site,location:sub.site,bed:sub.bed,date:sub.date,rows,counted:sub.worker,
    checked:'مدير المنصة',source:'',english:'',fieldSubmission:sub.id,rev,token:uid7(),updated:new Date().toISOString()};
   if(sub.retail)saved.retail=true;
   // Retain installment receipts within the same encrypted, revision-checked
   // ledger document even when a later correction replaces an individual row.
   if(sub.appliedBatches?.length)saved.appliedBatches=sub.appliedBatches;
   if(Object.keys(sub.decisions||{}).length)saved.proposalDecisions=sub.decisions;
   saved.versions=priorVersions11(previous);
   if(sourceRefs11(saved).length)saved.sourceRefs=sourceRefs11(saved);
   if(previous?.paperIds&&!previous.void)saved.paperIds=previous.paperIds;
   let bytes=await zip11(json7(saved));const blocks=[];
   if(bytes.length>16384-28){
    const batch=uid7(),parts=Math.ceil(bytes.length/partSize);
    for(let i=0;i<parts;i++){
     const name=blockId(batch,i);
     blocks.push({id:name,box:await wrap7(key,'blocks',name,bytes.slice(i*partSize,(i+1)*partSize))});
    }
    bytes=json7({long11:{id:batch,parts,size:bytes.length}});
   }
   const box=await wrap7(key,'decisions',id,bytes,rev);
   available(id);
   return {wire:{id,base,box,blocks},done(){
    if(!d.alive)return;
    if(!x.pending.has(id)&&(x.records.get(id)?.rev||0)<=rev)x.records.set(id,saved);
    x.lastSite=site;notify11(d);x.field14?.sync(true);
   }};
  };
  const stopLinks=mountDesk({...farms,host:linksHost,active,compact:true,onPending,inventorySite:ctx.inventorySite,
   farmSites:data.units.slice(0,5).map(u=>u.name),retailSites:data.units.slice(5).map(u=>u.name),branchCatalog:site=>branchCatalog11(d,site),reviewHistory:()=>approvalHistory11(d),
   onRecords:site=>switchPage(12,()=>{d.stockFocus={mode:'sheets',site:site||''}}),modal:(...args)=>modal7(ctx,...args),sites:Array.from(new Set([farms.mapSite,...sites11(d)])),get recent(){return recent()},refreshRecent:recent,
   groups:sourceSheets.map((w,i)=>({title:sourceTitles[i][0],get rows(){return safeRows(w.rows.map(templateRow))}})),
   sheet:()=>s?{site:s.site,bed:s.bed,rows:safeRows(s.rows)}:{site:'',bed:'',rows:[]},...photoService7(d),
   stock,prepare,keyOf:(r,sub)=>sub&&flow14?JSON.stringify([key11(r),flow14.placeOf([sub.site,sub.bed].filter(Boolean).join(' / '),r.plot,plan11(d)).key]):plotKey11(r)});
  const cleanup=token.cleanup.bind(token);
  token.cleanup=()=>{stopLinks?.();cleanup()};
  return stopLinks;
 }).catch(e=>{ctx.manager=null;throw e});
 return ctx.manager;
}

// Private templates. A count sheet is independent from source stock and barcode assignments.
async function forms9(ctx){
 const {d,container,active}=ctx,h=esc7;
 const intent=d.countPaper11;d.countPaper11=null;
 const meta=[['site','الموقع','Site',42],['bed','الحوض أو القسم','Bed or section',34],['date','تاريخ الجرد','Count date',10]];
 const sign=[['counted','القائم بالجرد','Counted by',42],['checked','المراجع','Checked by',42]];
 const cols=[['name','الصنف','Plant',42],['barcode','الباركود','Barcode',32],['pot','الوعاء والمقاس','Container',34],['height','الارتفاع الكلي (سم)','Height (cm)',10],['diameter','قطر الساق (بوصة)','Caliper (in)',10],['qty','العدد','Count',10],['notes','ملاحظات','Notes',58]];
 const makeRow=(plot='')=>({...Object.fromEntries(cols.map(([k])=>[k,''])),stage:'',spec:'',override:'',...(plot?{plot}:{})});
 const blank=()=>({site:'',bed:'',mapPlot:'',waiting:false,date:'',counted:'',checked:'',english:'',source:'',group:null,rows:[makeRow()]});
 const [,pc,farms]=await Promise.all([d.stock11.ready,import(new URL('paper-count.js?v=5',deskRoot).href).catch(()=>null),farmContext11(d)]);
 if(!active())return;
 if(!pc&&d.paper9){container.innerHTML='<p role="alert">تعذر فتح نموذج الورق. أعد تحميل الصفحة عند الاتصال.</p>';return}
 const initial=visible11(d,d.stock11.draft)?.form;
 const model=d.paper9??(d.form9??={s:initial?JSON.parse(JSON.stringify(initial)):blank(),saving:false,last:''});
 const s=model.s,p=s.paper;
 const label=(ar,en)=>`<span class="f9-label"><span>${ar}</span><span dir="ltr" lang="en">${en}</span></span>`;
 const printIcon='<svg aria-hidden="true" class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8V3h12v5m0 9h3V8H3v9h3"/><path d="M6 14h12v7H6zM17 11h1"/></svg>';
 const suggestions7=()=>[...new Set([U.turf,...photoService7(d).listedNames(),...data.stock.sheets.flatMap(w=>w.rows.map(r=>String(r.name??'').trim()))].map(plants7().active).filter(Boolean))];
 const names=suggestions7();

 const {sourceSheets,sourceTitles,potName,cm,grade,measureOf,numPad,templateRow}=countSources9();
 const allStock=data.stock.sheets.flatMap(w=>w.rows);
 const byNumber=(x,y)=>parseFloat(x)-parseFloat(y)||x.length-y.length;
 const unique=arr=>[...new Set(arr.filter(Boolean))];
 const isArea=r=>r.spec==='area';
 // Sale dimensions come from the plant's own current group, then from the newest
 // priced sheet that mentions it. Never merge older measurements into a preset.
 const basis={
  diameter:['الوعاء وقطر الساق','Container + caliper'],height:['الوعاء والطول','Container + height'],
  pot:['الوعاء فقط','Container only'],area:['المساحة (م²)','Area (m²)'],both:['الوعاء والقطر والطول','Container + both']
 };
 const nameKey=v=>plain(barDigits7(plants7().id(v))).replace(/\s+/g,' ').replace(/^ال/,'');
 if(!p&&d.fromWorkbook){
  const row=d.fromWorkbook,r=row.original;d.fromWorkbook=null;
  const item=row.imported?{...makeRow(),...item11(r),spec:r.spec,override:r.spec,importRef:row.ref,importName:row.book+' · '+row.cell,
    qty:r.kind==='exact'?String(r.qty):''}:
   {...makeRow(),name:String(r.name),barcode:String(r.barcode||''),pot:potName(r.pot),height:cm(r.height),diameter:grade(r.size),spec:measureOf(r),sourceCell:row.ref,sourceLabel:row.book+' · '+row.cell};
  const bed=farms.match(row.site,row.bed)?.number||(!farms.getBeds(row.site).length?row.bed||'':'');
  Object.assign(s,blank(),{site:row.site,bed,waiting:!bed&&!!farms.getBeds(row.site).length,source:row.book+' · '+row.cell,
    date:today11(),rows:[item]});
  model.last='';model.approved='';
 }
 const catalogue=new Map(),historic=new Map(),byCode=new Map();
 data.stock.sheets.forEach((sheet,group)=>{
  for(const r of sheet.rows){
   if(!r.name)continue;
   const code=barDigits7(r.barcode).trim();
   if(code)byCode.set(code,byCode.has(code)?null:r);
   if(group>1&&(r.price==null||r.price===''))continue;
   const key=nameKey(r.name),spec=measureOf(r);
   if(!key||!spec)continue;
   const map=group<2?catalogue:historic;
   if(!map.has(key))map.set(key,[]);
   const list=map.get(key);
   if(group>1&&list.length&&list[0].group!==group)continue;
   list.push({group,spec,pot:potName(r.pot),diameter:grade(r.size),height:cm(r.height)});
  }
 });
 function saleRows(name){
  const key=nameKey(name);
  if(!key)return [];
  if(catalogue.has(key))return catalogue.get(key);
  if(historic.has(key))return historic.get(key);
  // A short common name is safe only when it resolves to one current plant.
  const matches=[...catalogue.keys()].filter(x=>x.startsWith(key+' ')||x.split(' ')[0]+'ه'===key);
  return matches.length===1?catalogue.get(matches[0]):[];
 }
 const applicable=(spec,k)=>spec===k||spec==='both';
 function infer(r){
  if(turf7(r.name))return 'area';
  if(U.productionCode(r.pot))return 'pot';
  const list=saleRows(r.name);
  const exact=list.filter(x=>x.pot===r.pot),local=list.filter(x=>x.group===s.group);
  const candidates=unique((exact.length?exact:local.length?local:list).map(x=>x.spec));
  return candidates.length===1?candidates[0]:'';
 }
 const usePot=r=>r.spec!=='area'&&(!!r.spec||saleRows(r.name).length>0);
 const cleanSize=r=>({...r,diameter:applicable(r.spec,'diameter')?r.diameter:'',
  height:applicable(r.spec,'height')?r.height:'',pot:r.spec==='area'?'م² / m²':usePot(r)?r.pot:''});
 // Reopen drafts, ledgers and offline copies created before sale specs were added.
 for(const r of s.rows){
  const legacy=r.spec==null;
  for(const k of [...cols.map(c=>c[0]),'stage'])r[k]=String(r[k]??'');
  if(!Object.hasOwn(basis,r.override))r.override='';
  if(U.productionCode(r.pot))r.pot=U.productionCode(r.pot);
  if(turf7(r.name)&&(!r.pot||U.area(r))){r.name=plants7().title(U.turf);r.spec='area';r.area=true;r.override=''}
  if(!Object.hasOwn(basis,r.spec)){
   r.spec=r.pot==='م² / m²'||r.area?'area':legacy&&r.diameter&&r.height?'both':
    legacy&&r.diameter?'diameter':legacy&&r.height?'height':r.override||infer(r)||(r.pot?'pot':'');
  }
  Object.assign(r,cleanSize(r));
 }
 function changeSpec(r,next){
  if((r.spec==='area')!==(next==='area')){
   if(r.qty.trim()&&!confirm('تغيير الوحدة يمسح كمية هذا الصف. متابعة؟\nChanging units clears this quantity. Continue?'))return false;
   r.qty='';r.pot=next==='area'?'م² / m²':'';
  }
  r.spec=next;r.area=next==='area';
  if(r.area){r.stage='';r.diameter=r.height=''}
  Object.assign(r,cleanSize(r));
  return true;
 }
 function modePicker(r,i){
  if(turf7(r.name)&&isArea(r))return '';
  const options=Object.entries(basis).map(([k,[ar,en]])=>opt(k,ar+' · '+en,r.override===k)).join('');
  return '<label class="f9-cell f9-basis">'+label('مواصفة البيع','Sale specification')+
   '<select data-basis aria-label="مواصفة البيع · Sale specification '+(i+1)+'">'+
   opt('',infer(r)?'حسب الجرد · Auto':'اختر المواصفة · Choose',!r.override)+options+'</select></label>';
 }
 function productionButtons(r){
  if(!r.name.trim()||isArea(r))return '';
  return '<div class="f9-production">'+label('كيس إنتاج','Grow bag')+U.production.map(code=>'<button type="button" data-prod="'+code+'" aria-pressed="'+(r.pot===code)+'">'+U.icon(code)+code+'</button>').join('')+'</div>';
 }
 function specsFor(r,i){
  const out=[];
  if(usePot(r))out.push(field(cols[2],r,i));
  if(applicable(r.spec,'diameter'))out.push(field(cols[4],r,i));
  if(applicable(r.spec,'height'))out.push(field(cols[3],r,i));
  return out.join('');
 }
 // Only refresh the affected inputs. Keep the plant field, keyboard and caret mounted.
 function syncFields(row,r,i){
  row.dataset.spec=r.spec||'unassigned';
  row.querySelector('.f9-measures').innerHTML=specsFor(r,i);
  const ask=!r.spec&&!!r.name.trim(),target=row.querySelector(ask?'.f9-ask':'.f9-adjust');
  row.querySelector('.f9-basis')?.remove();
  target.innerHTML=modePicker(r,i);
  row.querySelector('.f9-qty').outerHTML=field(cols[5],r,i);
  row.querySelector('.f9-production')?.remove();
  row.querySelector('.g10-extra').insertAdjacentHTML('afterbegin',productionButtons(r));
  row.querySelector('.f9-stage').outerHTML=choiceField('stage','حالة النمو','Growth status',r.stage,i,40);
 }
 const summarySize=(r,paperMode=false)=>U.icon(r.pot)+[r.pot?(isArea(r)?r.pot:paperMode&&pc?pc.vesselLabel(r):potText(r.pot)):'',r.diameter?r.diameter+'″':'',r.height?r.height+' cm':''].filter(Boolean).map(v=>'<bdi dir="auto">'+h(v)+'</bdi>').join(' · ');
 const primary=sourceSheets.flatMap(w=>w.rows);
 const pots=unique(allStock.filter(r=>/^\d+$/.test(r.pot)).map(r=>String(r.pot))).sort(byNumber).map(potName);
 const bags=unique(allStock.filter(r=>/كيس/.test(r.pot)&&/لتر/.test(r.pot)).map(r=>potName(r.pot))).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 const primaryPot=unique(primary.map(r=>potName(r.pot))).filter(v=>!v.includes('²'));
 const mainGrades=unique(primary.map(r=>grade(r.size))).sort(byNumber);
 const diameters=unique([...mainGrades,...allStock.filter(r=>/^\d+(\.\d+)?\s*بوصة$/.test(r.size)).map(r=>grade(r.size))]).sort(byNumber);
 const heights=unique([...primary.map(r=>cm(r.height)),...allStock.filter(r=>/^\d+(\.\d+)?\s*(?:سم|متر)$/.test(r.height)).map(r=>cm(r.height))]).sort(byNumber);
 const choices={pot:unique([...primaryPot,...pots,...bags,...U.production,U.areaUnit]),diameter:diameters,height:heights,
 stage:['قيد النمو / Growing on','يحتاج وعاء أكبر / Pot up','جاهز للبيع / Sale ready']};
 const alt=k=>k==='pot'?'وعاء آخر / Other':'مقاس آخر / Other';
 const potText=v=>U.productionCode(v)?U.productionCode(v)+' · كيس إنتاج':v.startsWith('كيس ')?v+' · Bag':v.startsWith('مركن ')?v+' · Pot':v;
 const opt=(v,t,selected)=>`<option value="${h(v)}"${selected?' selected':''}>${h(t)}</option>`;
 const optGroup=(title,list,sel,fmt=String)=>list.length?' <optgroup label="'+h(title)+'">'+list.map(v=>opt(v,fmt(v),sel===v)).join('')+'</optgroup>':'';
 function choiceField(k,ar,en,value,i,len){
  const sel=value||'';
  const rec=s.rows[i],list=k==='stage'?[]:saleRows(rec.name);
  const matches=x=>x.spec===rec.spec&&(!rec.pot||k==='pot'||x.pot===rec.pot);
  let known=list.filter(matches);
  if(!known.length&&rec.override&&k!=='stage')known=(historic.get(nameKey(rec.name))||[]).filter(matches);
  // Prefer sizes counted at this location, then exact plant/pot matches.
  // Keep the current value and a manual entry for sizes not in the catalogue.
  const local=k==='stage'||!rec.name?[]:s.rows.filter(v=>v!==rec&&v.name&&nameKey(v.name)===nameKey(rec.name)&&matches(v));
  const common=unique([...local,...known].map(x=>x[k])).filter(v=>v!=='م² / m²');
  if(common.length&&sel&&choices[k].includes(sel)&&!common.includes(sel))common.push(sel);
  const rest=list=>common.length?[]:list;
  const other=sel!==''&&!choices[k].includes(sel)&&!common.includes(sel);
  const tag=ar+' / '+en+' · '+(i+1);
  const html=optGroup('مقاسات الصنف · Plant sizes',common,sel,k==='pot'?potText:String)+(k==='pot'?
    optGroup('أكياس إنتاج · Grow bags',U.production.filter(v=>!common.includes(v)),sel,potText)+
    optGroup('الأكثر استخداما · Common',rest(primaryPot.filter(v=>!U.productionCode(v))),sel,potText)+
    optGroup('مراكن · Pots',rest(pots.filter(v=>!primaryPot.includes(v))),sel,potText)+
    optGroup('أكياس · Bags',rest(bags.filter(v=>!primaryPot.includes(v))),sel,potText):
    rest(choices[k]).map(v=>opt(v,v,sel===v)).join(''));
  return `<div class="f9-cell f9-${k}">${label(ar,en)}<select aria-label="${h(tag)}" data-input9="${k}" dir="${['height','diameter'].includes(k)?'ltr':'rtl'}">
    ${opt('','—',!sel)}${html}${k==='stage'?'':opt('_',alt(k),other)}</select>
    ${k==='stage'?'':`<input data-free="${k}" autocomplete="off" aria-label="${h(alt(k))} · ${i+1}" placeholder="${h(alt(k))}" maxlength="${len}" dir="auto" value="${other?h(sel):''}" ${other?'':'hidden'}>`}</div>`;
 }
 function chooseValue(e){
  const el=e.target,row=el.closest('[data-idx]');
  if(!row)return;
  const i=+row.dataset.idx,r=s.rows[i];
  if(el.hasAttribute('data-basis')){
   const before=r.override;
   if(!changeSpec(r,el.value||infer(r))){el.value=before;return}
   r.override=el.value;syncFields(row,r,i);dirty();return;
  }
  const k=el.dataset.input9;if(!k||el.tagName!=='SELECT')return;
  const custom=el.parentNode.querySelector('[data-free]');
  if(custom){custom.hidden=el.value!=='_';if(el.value==='_')custom.focus()}
  const value=el.value==='_'?custom.value.trim():el.value;
  r[k]=value;
  if(k==='pot'&&U.productionCode(value)&&!r.diameter&&!r.height)r.override='';
  if(k==='pot'&&!r.override){
   const next=U.productionCode(value)&&(r.diameter||r.height)?r.spec:infer(r)||(value?'pot':'');
   if(next!==r.spec){changeSpec(r,next);syncFields(row,r,i)}
   else for(const col of [cols[3],cols[4]]){
    const cell=row.querySelector('.f9-'+col[0]);
    if(cell)cell.outerHTML=field(col,r,i);
   }
  }
  if(k==='pot')for(const b of row.querySelectorAll('[data-prod]'))b.setAttribute('aria-pressed',String(b.dataset.prod===r.pot));
  dirty();
 }
 function field([k,ar,en,len],rec,i){
  if(k==='qty'&&isArea(rec)){ar='المساحة (م²)';en='Area (m²)';len=15}
  if(choices[k])return choiceField(k,ar,en,rec[k],i,len);
  const numeric=['height','diameter','qty'].includes(k),left=numeric||k==='date'||k==='barcode';
  const a11y=ar+' / '+en+(i!=null?' · '+(i+1):'');
  return `<label class="f9-cell f9-${k}">${k==='qty'&&isArea(rec)&&!rec.folded?U.icon(U.areaUnit):''}${label(ar,en)}<input aria-label="${a11y}" type="${k==='date'?'date':'text'}" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="${len}" dir="${left?'ltr':'auto'}" data-input9="${k}" ${numeric?'inputmode="'+(k==='qty'&&!isArea(rec)?'numeric':'decimal')+'"':''} ${k==='name'?'list="plants9" placeholder="اختر أو اكتب الصنف"':''} value="${h(rec[k])}"></label>`;
 }
 const rowHasInfo=r=>p?pc.used(r):!!r.stage||cols.some(([k])=>r[k].trim()!=='');

 function rowUI(r,i){
  const id=i+1,n=`<span class="f9-num"><bdi>${id}</bdi></span>`;
  const edit=`<button type="button" data-modify="${i}" class="g10-edit" aria-label="تعديل المقاس · Edit size ${id}">${glyph('Tag')}${label('تعديل','Edit')}</button>`;
  const desc=`<button type="button" data-modify="${i}" class="g10-description">
   <strong>${h(r.name)}</strong><span>${[summarySize(r),h(r.stage),h(r.plot||'')].filter(Boolean).join(' · ')}</span></button>`;
  if(r.folded)return `<div class="f9-entry g10-compact" data-idx="${i}">${n}${desc}${field(cols[5],r,i)}${edit}</div>`;
  const ask=!r.spec&&!!r.name.trim();
  return `<div class="f9-entry f9-adaptive" data-idx="${i}" data-spec="${r.spec||'unassigned'}">
   ${n}${field(cols[0],r,i)}
   <div class="f9-measures">${specsFor(r,i)}</div><div class="f9-ask">${ask?modePicker(r,i):''}</div>
   ${field(cols[5],r,i)}
   ${r.plot!=null?field(['plot','الحوض','Bed',34],r,i):''}
   <button type="button" class="f9-remove" aria-label="حذف الصف / Remove row ${id}" title="حذف الصف / Remove row" data-remove9="${i}">×</button>
   <div class="g10-extra">
    ${productionButtons(r)}<button type="button" class="g10-split" data-split="${i}">+ ${label('مقاس آخر للصنف','Add another size')}</button>
    <button type="button" class="f9-more" data-more9="${i}" aria-expanded="${!!r.more}" aria-controls="details9-${i}">${ic('down')}${label('تفاصيل إضافية','More options')}</button>
    ${s.source?`<button type="button" data-close-row="${i}" class="g10-close">${glyph('Check')}${label('تم','Done')}</button>`:''}
   </div>
   <div id="details9-${i}" class="f9-details" ${r.more?'':'hidden'}>
    <div class="f9-adjust">${ask?'':modePicker(r,i)}</div>${field(cols[1],r,i)}
    ${choiceField('stage','حالة النمو','Growth status',r.stage,i,40)}${field(cols[6],r,i)}
   </div></div>`;
 }
 function expand10(i){
  if(!s.rows[i].folded)return;
  s.rows[i].folded=false;rows.children[i].outerHTML=rowUI(s.rows[i],i);checkGrades();
 }
 function rowAction(e){
  const b=e.target.closest('button');if(!b)return false;
  const q=b.dataset;
  if(q.prod&&U.production.includes(q.prod)){
   const row=b.closest('[data-idx]'),i=+row.dataset.idx,r=s.rows[i];
   r.pot=q.prod;r.override='';
   const spec=r.diameter?(r.height?'both':'diameter'):r.height?'height':'pot';
   changeSpec(r,spec);syncFields(row,r,i);dirty();row.querySelector('[data-input9=qty]').focus();return true;
  }
  if(q.more9!=null){
   const r=s.rows[+q.more9];r.more=!r.more;
   b.setAttribute('aria-expanded',String(r.more));$('#details9-'+q.more9).hidden=!r.more;return true;
  }
  if(q.modify!=null){expand10(+q.modify);return true}
  if(q.closeRow!=null){
   const i=+q.closeRow,r=s.rows[i];
   if(!r.name.trim()){rows.children[i].querySelector('[data-input9="name"]').focus();return true}
   r.folded=true;rows.children[i].outerHTML=rowUI(r,i);checkGrades();return true;
  }
  if(q.split!=null){
   const i=+q.split,r=s.rows[i];
   if(!r.name.trim()){rows.children[i].querySelector('[data-input9="name"]').focus();return true}
   const next={...makeRow(r.plot),name:r.name,spec:r.spec,override:r.override,pot:isArea(r)?r.pot:''};
   s.rows.splice(i+1,0,next);
   if(s.source)r.folded=true;
   redraw();dirty();rows.children[i+1].querySelector('[data-input9="pot"],.f9-ask [data-basis],[data-input9="qty"]').focus();return true;
  }
  return false;
 }


 // Bring a potential double count to the counter's attention without merging distinct batches.
 function checkGrades(){
  const seen=new Map(),repeats=new Set();
  s.rows.forEach((r,i)=>{
   if(!r.name.trim()||!r.qty.trim()||!Number(r.qty)||!(r.pot||r.diameter||r.height))return;
   const key=JSON.stringify([r.name,r.pot,r.diameter,r.height,r.stage,r.barcode,r.plot].map(v=>String(v||'').trim().toLowerCase()));
   if(seen.has(key)){
    const first=seen.get(key);
    repeats.add(i);repeats.add(first);
    for(const [index,other] of [[i,first],[first,i]]){
     const element=p?rows.querySelector('[data-idx="'+index+'"]'):rows.children[index];
     if(!element)continue;
     let warning=element.querySelector('.g10-repeat');
     if(!warning){warning=document.createElement('div');warning.className='g10-repeat';warning.setAttribute('role','status');element.append(warning)}
     const msg='نفس الصنف والمقاس في الصف '+(other+1)+'. راجع العدد. · Check row '+(other+1)+' for a duplicate.';
     if(warning.textContent!==msg)warning.textContent=msg;
    }
   }else seen.set(key,i);
  });
  rows.querySelectorAll('.g10-repeat').forEach(w=>{if(!repeats.has(+w.parentNode.dataset.idx))w.remove()});
 }


 const title9=label('أدوات الورقة والطباعة','Sheet tools and printing');
 const instruction=label('سجل كل صنف ومقاس في صف مستقل. اكتب 0 إذا لم تجد شتلات، واترك العدد فارغا إذا لم تحصها بعد.','Use a separate row for each plant and size. Enter 0 if none. Leave the count blank if not checked.');
 container.innerHTML=`<div class="inv-sheet-nav"><button type="button" id="countHome">${glyph('ChevronLeft')} العودة للجرد</button>
   ${p?'':'<button type="button" id="sheetLink11">إصدار رابط للعامل</button>'}</div><section class="f9-panel panel ${p?'pc-mode':''}">
   ${p?'<h2 class="inv-paper-heading">'+label('إدخال من الورق','Enter from paper')+'</h2>':''}
   <details class="inv-sheet-tools" id="sheetTools11">
    <summary>${ic('forms9')}${title9}${ic('down')}</summary>
    <div class="f9-actions">
     <button type="button" id="print9">${printIcon}${label('طباعة البيانات','Print / PDF')}</button>
     <button type="button" id="excel9">${glyph('ArrowDown')}${label('تحميل','Excel')}</button>
     <button type="button" id="save9">${glyph('Check')}${label('حفظ في المستندات','Save to files')}</button>
    </div>
   ${p?'':pc?pc.bar(label,printIcon,glyph('ClipboardList')):'<p role="alert">أعد تحميل الصفحة عند الاتصال لتجهيز ورقة جرد مرقمة.</p>'}
   <div class="g10-preset" ${p?'hidden':''}>
    <button type="button" id="from10">${glyph('ListFilter')}${label('العد من آخر جرد','Count from last inventory')}${ic('arr')}</button>
    <span>${label('الأسماء والمقاسات جاهزة والعدد فارغ','Names and sizes only. Counts left blank.')}</span>
   </div>
   </details>
   <div class="mv11-line mv11-formline">${networkBar11()}<button type="button" id="nextQty11" title="الانتقال إلى العدد الفارغ التالي" hidden><bdi dir="ltr"></bdi> التالي</button><button type="button" class="d7-text" data-tab="12">حركة المخزون ${ic('arr')}</button></div>
   <datalist id="siteOptions11"></datalist>
   <div id="source10" ${p?'class="pc-source"':''}></div>
   <div id="notice9" role="status" aria-live="polite"></div>
   <form id="count9" autocomplete="off" novalidate>
    <div class="f9-meta">${meta.map(m=>field(m,s)).join('')}</div>
    <div id="farmCountPicker" hidden></div>
    <datalist id="plants9">${names.map(n=>`<option value="${h(n)}"></option>`).join('')}</datalist>
    ${p?'<datalist id="pcTypes"><option value="M">مركن · Pot</option><option value="K">كيس · Bag</option><option value="P">كيس إنتاج · Grow bag</option></datalist><datalist id="pcProduction"><option value="8"></option><option value="25"></option></datalist><datalist id="pcSizes">'+unique(choices.pot.map(pot=>pc.vessel({pot}).size)).sort(byNumber).map(v=>opt(v,v,false)).join('')+'</datalist>'+pc.navigation(p,label):''}
    <div class="f9-grid">
     <div id="rows9"></div>
    </div>
    ${p?pc.footer(label):''}
    <div class="f9-line"><button type="button" id="add9" ${p?'hidden':''}><span aria-hidden="true">+</span>${label('إضافة صف','Add row')}</button>
     <div id="bags10" class="f9-sum" hidden></div>
     <div id="area10" class="f9-sum" hidden>${label('المساحة (م²)','Area (m²)')} <bdi></bdi></div><div class="f9-sum" aria-live="polite">${label('عدد الشتلات','Plant count')} <bdi id="sum9"></bdi></div>
    </div>
    <div class="f9-sign">${sign.map(m=>field(m,s)).join('')}</div>
    <div class="mv11-approve"><button class="d7-primary" type="button" id="approve11">${glyph('ClipboardCheck')}${label('اعتماد الجرد','Confirm count')}</button><span>رصيد نهاية اليوم</span></div>
    <div class="f9-bottom"><div class="f9-instructions">${instruction}</div><button type="button" id="reset9">${glyph('RotateCcw')}${p?label('العودة لورقة الجرد','Back to forms'):label('ورقة جديدة','New sheet')}</button></div>
   </form>
  </section><div id="paper9" aria-hidden="true"></div>`;
 const rows=$('#rows9'),notice=$('#notice9'),save=$('#save9'),paper=$('#paper9'),form=$('#count9');
 const clean=()=>({
  ...Object.fromEntries([...meta,...sign].map(([k])=>[k,s[k].trim()])),
  source:s.source,english:s.english,...(p?{paperCode:p.code}:{}),
  rows:s.rows.filter(rowHasInfo).map(cleanSize).map(r=>({...Object.fromEntries(cols.map(([k])=>[k,r[k].trim()])),spec:r.spec,stage:r.stage||'',...(r.sourceCell?{sourceCell:r.sourceCell,sourceLabel:r.sourceLabel}:{}),...(r.importRef?{importRef:r.importRef,importInfo:r.importInfo,importName:r.importName}:{}),...(p?{line:r.line,paperCode:p.code,vessel:pc.vessel(r)}:{}),...(r.plot?.trim()?{plot:r.plot.trim()}:{}),area:isArea(r)}))
 });
 model.snapshot=()=>JSON.stringify(clean());
 const legalCount=(v,area=false)=>!v.trim()||(area?/^\d{1,10}(?:\.\d{1,4})?$/:/^\d{1,10}$/).test(v.trim());
 function summary(){
  const vals=s.rows.filter(r=>!isArea(r)).map(r=>r.qty.trim()).filter(Boolean);
  $('#sum9').textContent=vals.length&&vals.every(v=>legalCount(v))?num(vals.reduce((t,n)=>t+Number(n),0)):'—';
  checkGrades();
  const totals=U.totals(s.rows.filter(r=>U.productionCode(r.pot)&&U.validQty(r.qty)));
  const bags=U.production.filter(k=>totals.bags[k]);
  const bagBox=$('#bags10'),badge=bags.map(k=>U.icon(k)+'<bdi dir="ltr">'+k+' · '+num(totals.bags[k])+'</bdi>').join(' ');
  if(bagBox.innerHTML!==badge)bagBox.innerHTML=badge;
  bagBox.hidden=!badge;
  const areas=s.rows.filter(isArea).map(r=>r.qty.trim()).filter(Boolean);
  $('#area10').hidden=!s.rows.some(isArea);
  $('#area10 bdi').textContent=areas.length&&areas.every(v=>legalCount(v,true))?areas.reduce((t,n)=>t+Number(n),0).toLocaleString('en-US',{maximumFractionDigits:4}):'—';
  const total=s.rows.filter(rowHasInfo),filled=total.filter(r=>r.qty.trim()&&legalCount(r.qty,isArea(r)));
  $('#prog10').textContent=s.source?num(filled.length)+' / '+num(total.length):'';
  save.disabled=model.saving||model.last===JSON.stringify(clean());
  $('#reset9').disabled=model.saving;
  $('#approve11').disabled=model.saving||!!(p&&approvedPaper(p.id));
  const jump=$('#nextQty11');
  jump.hidden=!s.source;
  jump.disabled=filled.length===total.length;
  jump.querySelector('bdi').textContent=num(filled.length)+' / '+num(total.length);
  if(p){
   if(approvedPaper(p.id))for(const el of form.querySelectorAll('input'))el.readOnly=true;
   const {sum,mismatch,metres,hasArea}=pc.total(s,p.page);
   $('#pcArea').hidden=!hasArea;$('#pcArea bdi').textContent=U.fmt(metres);
   $('#pcSum').textContent=num(sum);
   $('#pcMismatch').hidden=!mismatch;
   $('#pcWritten').setAttribute('aria-invalid',String(mismatch));
   for(const el of rows.children){
    const r=s.rows[+el.dataset.idx];
    el.dataset.state=!rowHasInfo(r)?'empty':pc.validate(r,true)?'editing':'done';
   }
  }
 }
 function dirty(){
  delete model.initialSheet;
  if(!model.saving)notice.replaceChildren();
  summary();
  if(!p)return draft11(d,s);
  if(approvedPaper(p.id))return;
  // Keep each numbered entry independent of the normal, unnumbered form.
  const x=d.stock11,id=pc.draftId(p.id);
  const draft={kind:'paperEntry',id,form:JSON.parse(JSON.stringify(s)),writer:x.writer??=uid7(),parent:model.base,rev:model.rev};
  queue11(d,draft).then(r=>{model.base=r.token;model.rev=r.rev}).catch(()=>{});
 }
 function status(ar,en,err=false){
  notice.classList.toggle('f9-err',err);
  notice.innerHTML=label(h(ar),h(en));
 }
 function redraw(){
  form.classList.toggle('g10-loaded',!!s.source);
  $('#source10').innerHTML='<span>'+h(s.source)+'</span><span><bdi id="prog10" dir="ltr"></bdi>'+(s.source?' تم تسجيلها · Counted':'')+'</span>';
  $('#source10').hidden=!s.source;
  if(p){
   const start=p.page*p.capacity;
   rows.innerHTML=s.rows.slice(start,start+p.capacity).map((r,i)=>pc.rowHTML(r,start+i,label)).join('');
   $('#pcPage').value=String(p.page);
   $('#pcWritten').value=p.checks[p.page]||'';
   for(const b of form.querySelectorAll('[data-turn]'))b.disabled=+b.dataset.turn===1?p.page+1>=p.pages:!p.page;
  }else rows.innerHTML=s.rows.map(rowUI).join('');
  summary()
 }
 function goPaper(page){
  if(!p||page<0||page>=p.pages||page===p.page)return;
  p.page=page;redraw();
  form.querySelector('.pc-nav').scrollIntoView({block:'start'});
 }
 function reveal(i){
  if(!p){expand10(i);return rows.children[i]}
  goPaper(Math.floor(i/p.capacity));
  return rows.querySelector('[data-idx="'+i+'"]');
 }
 if(p){
  for(const b of form.querySelectorAll('[data-turn]'))b.onclick=()=>goPaper(p.page+Number(b.dataset.turn));
  $('#pcPage').onchange=e=>goPaper(Number(e.target.value));
  $('#pcWritten').oninput=e=>{
   const val=barDigits7(e.target.value).replace(/[০-৯]/g,c=>String(c.charCodeAt(0)-2534)).replace(/[,،٬\s]/g,'');
   p.checks[p.page]=e.target.value=val;dirty();
  };
 }
 form.onsubmit=e=>e.preventDefault();
 form.oninput=e=>{
  const t=e.target,k=t.dataset.input9||t.dataset.free;if(!k||t.tagName==='SELECT')return;
  const row=t.closest('[data-idx]'),rec=row?s.rows[+row.dataset.idx]:s;
  if(['height','diameter','pot','potSize','barcode','qty'].includes(k)){
   const v=barDigits7(t.value).replace(/[০-৯]/g,c=>String(c.charCodeAt(0)-2534)).replace(/٫/g,'.');
   if(v!==t.value){const a=t.selectionStart;t.value=v;t.setSelectionRange(a,a)}
  }
  if(p&&row){
   if(k==='pot'||k==='potSize'){
    const field=row.querySelector('[data-input9=potSize]');
    const type=row.querySelector('[data-input9=pot]');
    if(!field||!type)return;
    const v=pc.updateVessel(rec,type.value,field.value);
    field.setAttribute('list',v.type==='P'?'pcProduction':'pcSizes');
    dirty();return;
   }
   if(k==='name'&&turf7(t.value)!==isArea(rec)&&(turf7(t.value)||turf7(rec.name))){
    const next=turf7(t.value)?'area':'pot';
    if(!changeSpec(rec,next)){t.value=rec.name;return}
    rec.name=t.value=next==='area'?plants7().title(U.turf):t.value;
    rec.diameter=rec.height=rec.barcode='';delete rec.vessel;
    const updated=document.createElement('div');
    updated.innerHTML=pc.rowHTML(rec,+row.dataset.idx,label);
    const replacement=updated.firstElementChild;
    replacement.querySelector('.pc-name').replaceWith(t.closest('.pc-name'));
    replacement.querySelector('.pc-name small')?.remove();
    row.replaceWith(replacement);dirty();t.focus({preventScroll:true});return;
   }
   if(k==='name'&&rec.name!==t.value&&rec.barcode){
    rec.barcode='';row.querySelector('.pc-name small')?.remove();
   }
   if(k==='qty'&&/^\d{1,3}([,٬]\d{3})+$/.test(t.value))t.value=t.value.replace(/[,٬]/g,'');
   rec[k]=t.value;rec.spec=pc.spec(rec);
   if(k==='qty')t.setAttribute('aria-invalid',String(!legalCount(rec.qty,isArea(rec))));
   dirty();return;
  }
  if(k==='name'){
   const previous=rec.name,changed=nameKey(previous)!==nameKey(t.value);
   rec.name=t.value;
   if(changed){
    const next=infer({...rec,pot:''});
    if(!changeSpec(rec,next)){t.value=rec.name=previous;return}
    if(next!=='area')rec.pot='';
    else if(turf7(rec.name))rec.name=t.value=plants7().title(U.turf);
    rec.barcode='';const oldBar=row.querySelector('[data-input9=barcode]');if(oldBar)oldBar.value='';
    rec.override='';rec.diameter='';rec.height='';
    syncFields(row,rec,+row.dataset.idx);
   }
  }else{
   if(k==='site'||k==='bed')s.waiting=false;
   if((k==='site'||k==='bed')&&s.mapPlot&&rec[k]!==t.value)s.mapPlot='';
   rec[k]=k==='pot'&&U.productionCode(t.value)?U.productionCode(t.value):t.value;
   if(k==='site')rec[k]=atlas.key(t.value);
   if(k==='site'||k==='bed')showFarmBeds();
   if(k==='pot'&&!rec.override&&rec.pot){
    const next=infer(rec);
    if(next!==rec.spec&&next){changeSpec(rec,next);syncFields(row,rec,+row.dataset.idx)}
   }
   if(k==='barcode'&&!rec.name.trim()&&byCode.has(rec.barcode.trim())){
    const hit=byCode.get(rec.barcode.trim());
    if(hit&&plants7().active(hit.name)&&changeSpec(rec,measureOf(hit))){
     Object.assign(rec,{name:plants7().active(hit.name),pot:potName(hit.pot),height:cm(hit.height),diameter:grade(hit.size),override:''});
     Object.assign(rec,cleanSize(rec));
     row.querySelector('[data-input9="name"]').value=rec.name;
     syncFields(row,rec,+row.dataset.idx);
    }
   }
  }
  if(k==='qty')t.setAttribute('aria-invalid',String(!legalCount(rec[k],isArea(rec))));
  dirty();
 };
 form.onchange=e=>{
  if(!p)return chooseValue(e);
  const t=e.target,row=t.closest('[data-idx]'),k=t.dataset.input9;
  if(row&&(k==='pot'||k==='potSize')){
   const r=s.rows[+row.dataset.idx],type=row.querySelector('[data-input9=pot]'),size=row.querySelector('[data-input9=potSize]');
   if(!size||!type)return;
   const v=pc.updateVessel(r,type.value,size.value);
   type.value=v.type;size.value=v.size;
  }
  if(row&&['diameter','height'].includes(k)){
   const r=s.rows[+row.dataset.idx],value=k==='diameter'?grade(t.value):cm(t.value);
   if(t.value!==value){r[k]=t.value=value;r.spec=pc.spec(r);dirty()}
  }
 };
 const add=()=>{
  s.rows.push(makeRow(s.mapPlot));rows.insertAdjacentHTML('beforeend',rowUI(s.rows.at(-1),s.rows.length-1));
  rows.lastElementChild.querySelector('[data-input9=name]').focus();
 };
 $('#add9').onclick=add;
 form.onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing||e.target.localName!=='input')return;
  e.preventDefault();const key=e.target.dataset.input9;
  const row=e.target.closest('[data-idx]');
  if(p&&row&&(key==='qty'||key==='notes')){
   const i=+row.dataset.idx;
   if((i+1)%p.capacity===0){$('#pcWritten').focus();return}
   const next=s.rows[i+1];
   reveal(i+1).querySelector('[data-input9="'+(next.name?'qty':'name')+'"]').focus();return;
  }
  if(row&&(key==='qty'||key==='notes')){
    const dest=row.nextElementSibling;
    if(dest)dest.querySelector(s.source?'[data-input9=qty]':'[data-input9=name]').focus();else if(!s.source)add();else e.target.blur();
    return;
  }
  if(row&&key==='barcode'){row.querySelector('[data-input9="qty"]').focus();return}
  const inputs=Array.from(form.querySelectorAll('input,select')).filter(f=>!f.closest('[hidden]'));
  inputs[inputs.indexOf(e.target)+1]?.focus();
 };
 rows.onclick=e=>{
  if(rowAction(e))return;
  const b=e.target.closest('button[data-remove9]');if(!b)return;
  const i=+b.dataset.remove9;
  if(rowHasInfo(s.rows[i])&&!confirm('حذف هذا الصف؟\nRemove this row?'))return;
  s.rows.splice(i,1);if(!s.rows.length)s.rows.push(makeRow(s.mapPlot));
  redraw();dirty();
 };
 $('#reset9').onclick=()=>{
  if(model.saving)return;
  if(p){leavePaper();return}
  const current=clean();
  if((current.rows.length||[...sign,...meta].some(([k])=>current[k]))&&JSON.stringify(current)!==model.last&&JSON.stringify(current)!==model.approved&&
   !confirm('مسح البيانات الحالية وبدء جرد جديد؟\nClear this sheet and start a new count?'))return;
  Object.assign(s,blank());model.last='';
  form.querySelectorAll('.f9-sign input,.f9-meta input').forEach(f=>f.value='');
  siteInput.value='';bedInput.value='';showFarmBeds();
  redraw();dirty();form.querySelector('input').focus();
 };
 function isValid(archive=false,approve=false){
  for(const [i,r] of s.rows.entries()){
   if(!rowHasInfo(r))continue;
   if(p){
    const error=pc.validate(r,approve);
    if(error){problem11('الصف '+(i+1)+' · '+error[1],reveal(i).querySelector('[data-input9="'+error[0]+'"]'));return false}
    continue;
   }
   if(archive&&r.name.trim()&&!r.spec){
    expand10(i);
    status('الصف '+(i+1)+' · اختر مواصفة البيع لهذا الصنف.','Row '+(i+1)+' · Choose the sale specification.',true);
    rows.children[i].querySelector('[data-basis]').focus();return false;
   }
   if(U.invalidProduction(r.pot)||(!isArea(r)&&U.area({pot:r.pot}))){
    expand10(i);status('راجع الوعاء. أكياس الإنتاج P8 وP25، وللمساحة اختر الإنجيلة.','Check the container or unit.',true);return false;
   }
   const error=!legalCount(r.qty,isArea(r))?isArea(r)?['qty','أدخل المساحة بالمتر المربع.','Enter area in square metres.']:['qty','أدخل عددا صحيحا من 0 فأكثر.','Use a whole number of 0 or more.']:
    archive&&!r.name.trim()&&!r.barcode.trim()?['name','أدخل اسم الشتلة أو الباركود.','Enter a plant name or barcode.']:null;
   if(error){
    expand10(i);const t=rows.children[i].querySelector('[data-input9="'+error[0]+'"]');
    status('الصف '+(i+1)+' · '+error[1],'Row '+(i+1)+' · '+error[2],true);
    t.focus();t.setCustomValidity(error[1]+' / '+error[2]);t.reportValidity();t.setCustomValidity('');return false;
   }
  }
  if(archive&&!s.rows.some(rowHasInfo)){
   status('أضف صنفا لحفظ الجرد.','Add a plant to save the sheet.',true);rows.querySelector('input').focus();return false;
  }
  return true;
 }
 const filename=o=>['جرد النباتات',safeName7(o.source||''),safeName7(o.site),safeName7(o.bed),o.date].filter(Boolean).join(' - ')+'.xlsx';
 $('#excel9').onclick=()=>{
  if(!isValid())return;
  try{const o=clean();fileSave7(ctx,inventoryBook9({...o,options:choices}),filename(o))}
  catch{status('تعذر إنشاء الملف.','Could not create the workbook.',true)}
 };
 save.onclick=async()=>{
  if(model.saving||!isValid(true))return;
  const o=clean(),id=JSON.stringify(o);
  if(model.last===id)return;
  model.saving=true;summary();status('جار الحفظ…','Saving…');
  try{
   const f=new File([inventoryBook9({...o,options:choices})],filename(o),{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
   const meta={cat:'جرد',info:[o.site,o.bed,o.date].filter(Boolean).join(' · '),title:f.name,expiry:''};
   const fileJob=fileJob11(f,meta,new Uint8Array(await f.arrayBuffer()));
   await queue11(d,fileJob);
   if(navigator.onLine)await Promise.race([flush11(d),new Promise(ok=>setTimeout(ok,4500))]);
   if(!d.alive)return;
   model.last=id;
   if(d.stock11.pending.has(fileJob.id)){
    if(active())status('حفظ الملف على الجهاز. يرفع تلقائيا عند الاتصال.','Saved on device. Upload pending.');
    return;
   }
   if(active()){
    if(JSON.stringify(clean())===id)status('تم الحفظ في المستندات.','Saved to files.');
    else status('تم حفظ النسخة السابقة. التعديلات الأخيرة لم تحفظ.','Earlier version saved. Latest edits are unsaved.');
    notice.insertAdjacentHTML('beforeend','<button class="d7-text" type="button">فتح المستندات · Open documents</button>');
    notice.querySelector('button').onclick=()=>switchPage(9);
   }
  }catch(error){if(active())status(error7(error),'Could not save. Download Excel to keep a copy.',true)}
  finally{model.saving=false;if(active())summary();else if(d.alive&&d.onForm9)d.onForm9()}
 };
 d.onForm9=()=>{if(active())summary()};
 function standardPrint(){
  if(!active())return;
  if(p)drawPaper(s);else prefilledPaper(clean());
 }

 const stamp=w=>w.update.replace(/^آخر (?:تحديث|تعديل)\s*/,'').replace(/\s+-\s+/,' ').replace('اغسطس','أغسطس').replace('اكتوبر','أكتوبر');
 const sizes=w=>plants7().rows(w.rows).map(r=>{
  // Only transfer identification and measurement fields, never old counts, prices or notes.
  const row=cleanSize({...makeRow(),...templateRow(r),folded:true});
  return {...row,area:isArea(row)};
 });
 let printPreset=null;
 function endPrint(){printPreset=null}
 function printLayout(){
  if(!active())return;
  if(printPreset?.paper){drawPaper(printPreset);return}
  if(printPreset)prefilledPaper(printPreset);else standardPrint();
 }
 function drawPaper(doc){
  paper.innerHTML=pc.printHTML(doc,label);
  const img=document.querySelector('#app .mast .brand img');
  if(img?.naturalWidth)paper.querySelectorAll('canvas').forEach(c=>c.getContext('2d').drawImage(img,0,0,c.width,c.height));
 }
 function printCopy(doc){
  printPreset=pc.makeForm(doc);
  if(approvedPaper(doc.id)){
   const count=entries11(d,'count').find(c=>!c.void&&c.paperIds?.includes(doc.id));
   const rows=count.rows.filter(r=>r.paperCode===doc.code&&r.line);
   if(!rows.length)return status('تغير الجرد المعتمد لهذا الموقع. راجع حركة المخزون.','Review the updated stock count.',true);
   const draft=visible11(d,d.stock11.records.get(pc.draftId(doc.id)))?.form;
   Object.assign(printPreset,{site:count.location||doc.site,bed:count.bed||'',date:count.date,counted:draft?.counted||count.counted,checked:draft?.checked||count.checked});
   for(const row of rows)Object.assign(printPreset.rows[row.line-1],row);
  }
  printLayout();window.print();
 }
 const approvedPaper=id=>entries11(d,'count').some(c=>!c.void&&c.paperIds?.includes(id));
 function paperRecords(){
  const x=d.stock11;
  return entries11(d,'paper').map(doc=>{
   const entryId=pc.draftId(doc.id),draft=visible11(d,x.records.get(entryId))?.form;
   const site=[draft?.site||doc.site,draft?.bed||doc.bed].filter(Boolean).join(' / ');
   return {doc,site,approved:approvedPaper(doc.id),started:!!draft,local:x.pending.has(doc.id)||x.pending.has(entryId)};
  });
 }
 function openPaper(doc){
  if(!active()||model.saving||approvedPaper(doc.id))return;
  const entry=visible11(d,d.stock11.records.get(pc.draftId(doc.id)));
  const copy=entry?JSON.parse(JSON.stringify(entry.form)):pc.makeForm(doc);
  d.paper9={s:copy,last:'',saving:false,base:entry?.token,rev:entry?.rev||0};
  switchPage(11);
 }
 async function leavePaper(target=11){
  if(model.saving)return;
  await d.stock11.chain;
  if(!active())return;
  if(d.stock11.failedLocal){
   status('تعذر حفظ التعديلات. احتفظ بالصفحة مفتوحة وحمل Excel.','Could not save. Download Excel to keep a copy.',true);
   return;
  }
  d.paper9=null;switchPage(target);
 }
 $('#countHome').onclick=()=>p?leavePaper(6):switchPage(6);
 if(p)$('#pcBack').onclick=()=>leavePaper();
 if(pc&&!p){
  $('#paperPrint').onclick=()=>setup10(true);
  $('#paperEnter').onclick=()=>pc.openRegister({modal:(...args)=>modal7(ctx,...args),list:paperRecords,active,
   refresh:()=>refresh11(d),open:openPaper,print:printCopy,blank:()=>setup10(true,true)});
 }
 function prefilledPaper(o){
  const packs=[],groups=[];
  let seq=0,tone=false;
  for(const row of o.rows){
   if(!o.source||!groups.length||groups.at(-1)[0].name!==row.name){groups.push([]);tone=!tone}
   groups.at(-1).push({...row,num:++seq,tone});
  }
  let pack=[];
  for(const group of groups){
   if(pack.length&&pack.length+group.length>14){packs.push(pack);pack=[]}
   for(const item of group){if(pack.length===14){packs.push(pack);pack=[]}pack.push(item)}
  }
  if(pack.length||!packs.length)packs.push(pack);
  const head=([k,a,b])=>`<div>${label(a,b)}<bdi dir="${k==='date'?'ltr':'auto'}">${h(o[k])}</bdi></div>`;
  const useBar=!o.rows.length||o.rows.some(r=>r.barcode);
  const printColumns=part=>[
   ['name','الصنف','Plant',useBar?22:26],
   ...(useBar?[['barcode','الباركود','Barcode',17]]:[]),
   ['spec','مواصفات البيع','Sale specifications',useBar?29:34],
   ['qty',part.some(r=>r.area)?'الكمية الفعلية':'العدد الفعلي',part.some(r=>r.area)?'Actual qty':'Actual count',useBar?14:17],
   ['notes','ملاحظات','Notes',19]
  ];
  const fmt=(r,k)=>{
   const v=r[k]||'';
   if(k==='spec'){
    if(r.area)return pc?pc.codeChoices(r,true):U.icon(U.areaUnit)+'<b>المساحة · Area (m²)</b>';
    const pot=r.pot||'';
    const container=pc?(pot||(!r.diameter&&!r.height)?pc.codeChoices(r,true):''):pot?U.icon(pot)+'<bdi dir="auto">'+h(pot)+'</bdi>':'';
    const dims=[r.diameter?h(r.diameter)+'″':'',r.height?h(r.height)+' cm':''].filter(Boolean);
    return [container,dims.length?'<bdi dir="ltr"><b>'+dims.join(' · ')+'</b></bdi>':''].filter(Boolean).join(' · ');
   }
   if(k==='notes')return [r.plot,r.stage,v].filter(Boolean).map(t=>'<span>'+h(t)+'</span>').join(' · ');
   if(k==='qty'&&r.area)return `<bdi dir="ltr">${h(v)}</bdi> <small>m²</small>`;
   return `<bdi dir="${['barcode','qty'].includes(k)?'ltr':'auto'}" class="${v.length>30?'f9-long':''}">${h(v)}</bdi>`;
  };
  paper.innerHTML=packs.map((part,p)=>{const columns=printColumns(part);return `<section class="f9-sheet g10-paper" dir="rtl">
   <div class="f9-paper-title"><div><canvas width="180" height="180"></canvas><img class="brand-name" src="/services/alnaseem/brand.svg" alt="مشاتل بساتين النسيم الزراعية · Basaten Alnaseem Nurseries Agricultural"></div>
   <h2>${label('جرد النباتات','Plant inventory')}</h2><div class="f9-page">${label('الصفحة','Page')}<bdi dir="ltr">${p+1} / ${packs.length}</bdi></div></div>
   ${o.source?`<div class="g10-reference"><span>مرجع المقاسات · ${h(o.source)}</span><span dir="ltr" lang="en">${h(o.english||'')}</span></div>`:''}
   <div class="f9-paper-meta">${meta.map(head).join('')}</div>
   ${pc?pc.keyHTML:''}
   <table><colgroup><col style="width:5%">${columns.map(c=>`<col style="width:${c[3]*95/columns.reduce((n,v)=>n+v[3],0)}%">`).join('')}</colgroup>
    <thead><tr><th>#</th>${columns.map(([k,a,b])=>`<th class="p10-${k}">${label(a,b)}</th>`).join('')}</tr></thead>
    <tbody>${(o.source?part:Array.from({length:14},(_,i)=>part[i]||{num:p*14+i+1})).map(r=>`<tr class="${r.tone?'g10-toned':''}"><th scope="row">${r.num}</th>${columns.map(([k])=>`<td class="p10-${k}">${fmt(r,k)}</td>`).join('')}</tr>`).join('')}
    ${o.source?`<tr class="g10-spare"><th>+</th>${columns.map(([k])=>`<td class="p10-${k}">${k==='spec'&&pc?pc.codeChoices():''}</td>`).join('')}</tr>`:''}</tbody></table>
   <div class="f9-guidance">${pc?label(pc.tickHint,'Mark the chosen circle with ✓.'):''}${o.source?label('عد كل نبتة مرة. أضف المقاس الجديد في صف (+). اكتب 0 للمقاس غير الموجود.','Count each plant once. Add missing sizes in (+). Write 0 if absent.'):instruction}</div>
   <div class="f9-paper-sign">${sign.map(head).join('')}</div>
  </section>`}).join('');
  const img=document.querySelector('#app .mast .brand img');
  if(img?.naturalWidth)paper.querySelectorAll('canvas').forEach(c=>c.getContext('2d').drawImage(img,0,0,c.width,c.height));
 }
 $('#from10').onclick=()=>setup10(false);
 function setup10(printMode,unlisted=false,scope=null,preferred=''){
  if(model.saving)return;
  const list=[],seen=new Set(),addChoice=(key,title,rows,extra={})=>list.push({key,title,rows,...extra});
  const fromCount=r=>{
   const row={...makeRow(),...item11(r),plot:r.plot||'',area:!!r.area||isArea(r),folded:true,...(printMode&&r.vessel?{vessel:r.vessel}:{})};
   row.spec=row.area?'area':row.diameter?(row.height?'both':'diameter'):row.height?'height':'pot';
   return row;
  };
  const current=scope?[]:s.rows.filter(r=>r.name.trim()).map(fromCount);
  if(printMode)addChoice('blank','ورقة فارغة',[]);
  if(printMode&&!unlisted&&current.length)addChoice('current','أصناف النموذج المفتوح',current,{site:s.site,bed:s.bed});
  if(!unlisted){
   for(const c of entries11(d,'count')){
    if(scope&&(c.location!==scope.site||c.bed!==scope.bed))continue;
    const key=match11(c.site);
    if(c.void||!flow14||flow14.isTrial(c)||d.stock11.pending.has(c.id)||seen.has(key)||!c.rows?.length)continue;
    seen.add(key);
    addChoice(c.id,'آخر جرد معتمد · '+c.site+' · '+c.date,plants7().rows(c.rows).map(fromCount),{site:c.location||c.site,bed:c.bed||''});
   }
   sourceSheets.forEach((w,i)=>addChoice('group'+i,sourceTitles[i][0]+' · '+stamp(w),sizes(w),{group:i,english:sourceTitles[i][1]}));
  }
  const first=printMode&&current.length&&!unlisted&&!preferred?'current':list[0].key;
  const dialog=modal7(ctx,unlisted?'إدخال ورقة بلا رقم':printMode?'تجهيز ورقة الجرد':'العد من آخر جرد',`<div class="g10-setup">
   <div class="pc-setup">
    ${printMode&&!scope&&!unlisted&&pc?'<button type="button" id="enterPrinted11" class="d7-text">إدخال من ورقة مطبوعة '+ic('arr')+'</button>':''}
    <label ${unlisted?'hidden':''}>محتوى الورقة<select id="pcSource">${list.map(o=>opt(o.key,o.title,o.key===first)).join('')}</select></label>
    <div class="pc-meta" ${printMode?'':'hidden'}>
     <label>الموقع<input id="pcSite" dir="auto" list="siteOptions11" maxlength="42" placeholder="اسم المزرعة"></label>
     <label>الحوض أو القسم<input id="pcBed" dir="auto" maxlength="34" placeholder="اختياري"></label>
     <label>تاريخ الجرد<input id="pcDate" dir="ltr" type="date"></label>
    </div>
    <label id="pcPagesLabel" hidden>عدد الصفحات<input type="number" id="pcPages" min="1" max="50" step="1" value="1" dir="ltr"></label>
    ${printMode&&!unlisted?'<p>تطبع الورقة بالعربية والإنجليزية معا. '+pc.tickHint+' استخدم رقم النموذج عند نقل الأعداد.</p>':''}
    ${printMode?pc.keyHTML:''}
   </div>
   <div class="g10-filters" id="filters10"></div>
   <div class="g10-summary" aria-live="polite"><strong id="count10"></strong><span id="pages10"></span></div>
   <div id="preview10"></div>
   <div class="pc-error" role="alert"></div>
   <div class="g10-controls"><button id="blankPrint10" class="${printMode?'d7-primary':'d7-text'}">${unlisted?glyph('ClipboardList')+'بدء الإدخال':printIcon+'طباعة والعدد فارغ'}</button>
    <button id="digital10" class="d7-primary" ${printMode?'hidden':''}>${glyph('ClipboardList')}العد هنا</button></div></div>`,'g10-modal pc-setup-modal');
  const q=t=>dialog.querySelector(t);
  if(q('#enterPrinted11'))q('#enterPrinted11').onclick=()=>{dialog.close();$('#paperEnter').click()};
  let chosen,rawRows=[],selected=[],previewPage=0;
  function group(){
   chosen=list.find(o=>o.key===q('#pcSource').value);rawRows=chosen.rows;
   q('#pcPagesLabel').hidden=chosen.key!=='blank';
   if(scope){
    q('#pcSite').value=scope.site;q('#pcBed').value=scope.bed;
    q('#pcSite').readOnly=q('#pcBed').readOnly=true;
   }else{
    if(chosen.site!=null||!q('#pcSite').value)q('#pcSite').value=chosen.site??(preferred||s.site);
    if(chosen.bed!=null||!q('#pcBed').value)q('#pcBed').value=chosen.bed??(preferred?'':s.bed);
   }
   setFilters('');refresh();
  }
  function setFilters(name){
   const part=rawRows.filter(r=>!name||r.name===name);
   const filter=(k,a,b,list,fmt=String)=>list.length?`<label>${label(a,b)}<select data-filter10="${k}"><option value="">الكل · All</option>${list.map(v=>opt(v,fmt(v),k==='name'&&v===name)).join('')}</select></label>`:'';
   const values=k=>unique(part.filter(r=>!r.area).map(r=>r[k]));
   q('#filters10').innerHTML=filter('name','الصنف','Plant',unique(rawRows.map(r=>r.name)).sort((a,b)=>a.localeCompare(b,'ar')))+
      filter('pot','الوعاء','Container',values('pot'),potText)+
      filter('diameter','قطر الساق','Caliper (in)',values('diameter').sort(byNumber))+
      filter('height','الارتفاع (سم)','Height (cm)',values('height').sort(byNumber));
  }
  function preview(){
   const slice=selected.slice(previewPage*5,previewPage*5+5);
   const pages=Math.ceil(selected.length/5);
   q('#preview10').innerHTML=selected.length?`<table><thead><tr><th>${label('اسم الشتلة','Plant')}</th><th>${label('مواصفات البيع','Sale specifications')}</th><th>${label('الكمية','Qty')}</th></tr></thead>
    <tbody>${slice.map(r=>`<tr><td>${h(r.name)}</td><td>${summarySize(r,printMode)}</td><td>${r.area?'m²':''}</td></tr>`).join('')}</tbody></table>
    ${pages>1?`<div class="g10-page"><button data-step10="-1" ${previewPage===0?'disabled':''}>السابق</button><bdi dir="ltr">${previewPage*5+1} – ${previewPage*5+slice.length} / ${selected.length}</bdi><button data-step10="1" ${previewPage+1===pages?'disabled':''}>التالي</button></div>`:''}`:'<div class="d7-empty">لا توجد بنود مطابقة · No matches</div>';
  }
  function refresh(){
   q('.pc-error').textContent='';
   const blank=chosen.key==='blank',n=Number(q('#pcPages').value);
   const filters=Array.from(dialog.querySelectorAll('[data-filter10]'));
   selected=rawRows.filter(r=>filters.every(f=>!f.value||r[f.dataset.filter10]===f.value));
   previewPage=0;
   const valid=!blank||Number.isInteger(n)&&n>=1&&n<=50;
   q('#count10').textContent=blank?valid?num(n*pc.capacity)+' صف فارغ':'اختر من 1 إلى 50 صفحة':'البنود '+num(selected.length)+' · الأصناف '+num(new Set(selected.map(r=>r.name)).size);
   q('#pages10').textContent=!valid?'':printMode?'A4 · الصفحات '+num(pc.pageCount(selected,n)):'الأعداد السابقة مخفية';
   q('#blankPrint10').disabled=q('#digital10').disabled=!valid||!blank&&!selected.length;
   if(blank)q('#preview10').innerHTML=pc.previewHTML();
   else preview();
  }
  dialog.onclick=e=>{
   const btn=e.target.closest('button');if(!btn)return;
   if(btn.dataset.step10){previewPage+=+btn.dataset.step10;preview()}
  };
  q('#pcSource').onchange=group;
  q('#pcPages').oninput=refresh;
  q('#filters10').onchange=e=>{if(e.target.dataset.filter10==='name')setFilters(e.target.value);refresh()};
  const pack=()=>({
   site:scope?.site??q('#pcSite').value.trim(),bed:scope?.bed??q('#pcBed').value.trim(),date:printMode?q('#pcDate').value:s.date.trim(),
   counted:s.counted.trim(),checked:s.checked.trim(),
   group:chosen.group??null,source:chosen.title,english:chosen.english||'',
   rows:selected.map(r=>({...r}))
  });
  q('#blankPrint10').onclick=async()=>{
   const btn=q('#blankPrint10');
   if(btn.disabled||!active())return;
   if(scope&&!validCountScope11(farms,scope)){q('.pc-error').textContent='تغير الحوض. افتح الخريطة مجددا.';return}
   const o=pack();
   if(!pc){dialog.close();printPreset=o;prefilledPaper(o);window.print();return}
   const doc=pc.snapshot({id:prefix11+'s_'+uid7(),code:pc.newCode(entries11(d,'paper')),date:today11(),
    site:o.site,bed:o.bed,countDate:printMode?o.date:'',source:o.source,rows:o.rows,blankPages:Number(q('#pcPages').value)});
   const controls=[...dialog.querySelectorAll('select,button,input')].filter(el=>!el.disabled);
   controls.forEach(el=>el.disabled=true);dialog.oncancel=e=>e.preventDefault();
   try{
    await queue11(d,doc);
   }catch{
    if(!active())return;
    controls.forEach(el=>el.disabled=false);dialog.oncancel=null;
    q('.pc-error').textContent='تعذر حفظ النموذج على الجهاز. تحقق من المساحة ثم أعد المحاولة.';return;
   }
   if(!active())return;
   dialog.close();
   if(unlisted){openPaper(doc);return}
   status('نموذج '+doc.code+' جاهز. افتح «إدخال من الورق» لاسترجاعه أو إعادة طباعته.','Sheet '+doc.code+' is ready. Use Enter from paper to open or reprint it.');
   printCopy(doc);
  };
  q('#digital10').onclick=()=>{
   if(!selected.length)return;
   const o=clean();
   if(o.rows.length&&model.last!==JSON.stringify(o)&&model.approved!==JSON.stringify(o)&&!confirm('استبدال الصفوف غير المحفوظة بصفوف فارغة العدد؟\nReplace unsaved rows with blank counts?'))return;
   const doc=pack();dialog.close();Object.assign(s,{mapPlot:''},doc);model.last='';notice.replaceChildren();
   for(const [k] of [...meta,...sign])form.querySelector('[data-input9="'+k+'"]').value=(k==='site'?atlas.title(s[k]):s[k])||'';
   showFarmBeds();printPreset=null;redraw();draft11(d,s);$('#rows9 input[data-input9=qty]')?.focus();
  };
  group();
 }



 // Approval is explicit. Neither a partially entered count nor a spreadsheet export changes stock.
 const btnApprove=$('#approve11');
 function problem11(msg,el){
  status(msg,'',true);el?.focus();el?.scrollIntoView({block:'center'});
  if(el){el.setCustomValidity(msg);el.reportValidity();el.setCustomValidity('')}
 }
 const mapBox=form.querySelector('#farmCountPicker'),siteInput=form.querySelector('[data-input9=site]'),bedInput=form.querySelector('[data-input9=bed]');
 let previousPicker='';
 function showFarmBeds(){
  if(p)return;
  if(s.rows.some(r=>r.plot)){mapBox.hidden=true;previousPicker='';return}
  const site=clean11(s.site),beds=farms.getBeds(site),selected=farms.match(site,s.bed);
  const key=JSON.stringify([site,farms.mapSite,selected?.number,s.waiting,beds]);
  if(key===previousPicker)return;previousPicker=key;
  mapBox.hidden=!!site&&!beds.length;
  if(mapBox.hidden){mapBox.replaceChildren();return}
  if(!site){
   mapBox.innerHTML=`<button type="button" data-pick-site class="d7-text">${ic('pin')} اختيار ${h(atlas.title(farms.mapSite))} · ${num(farms.getBeds(farms.mapSite).length)} حوض</button>`;
   return;
  }
  const text=b=>['حوض '+b.number,b.name].filter(Boolean).join(' · ');
  mapBox.innerHTML=`<details ${!selected&&!s.waiting?'open':''}><summary>${ic('pin')} ${num(beds.length)} حوض · ${s.waiting?'ساحة الانتظار · تغيير':selected?h(text(selected))+' · تغيير الحوض':'اختر الحوض من الخريطة أو القائمة'}</summary>
   <div class="fc-body"><div class="fc-map">${farms.draw(beds,selected?.number||'',site)}</div>
    <div class="fc-choices"><button type="button" data-waiting-bed aria-pressed="${!!s.waiting}">ساحة الانتظار · دون حوض</button>${beds.map(b=>`<button type="button" data-bed-number="${h(b.number)}" aria-pressed="${b.number===selected?.number}">${h(text(b))}</button>`).join('')}</div>
   </div></details>`;
 }
 mapBox.onclick=mapBox.onkeydown=e=>{
  const b=e.target.closest('[data-pick-site],[data-bed-number],[data-waiting-bed]');
  if(!b||model.saving||e.type==='keydown'&&(!['Enter',' '].includes(e.key)||b.matches('button')))return;
  e.preventDefault();
  const n=b.dataset.bedNumber||'';
  if(n&&!farms.getBeds(s.site).some(row=>row.number===n))return;
  if((s.site||s.bed)&&s.bed!==n&&s.rows.some(r=>r.qty?.trim())&&!confirm('تغيير حوض الجرد لكل البنود المدخلة؟'))return;
  s.site=b.hasAttribute('data-pick-site')?farms.mapSite:atlas.key(s.site);siteInput.value=atlas.title(s.site);
  s.bed=bedInput.value=n;s.mapPlot='';s.waiting=b.hasAttribute('data-waiting-bed');
  showFarmBeds();dirty();
  if(n)mapBox.querySelector('summary')?.focus({preventScroll:true});
 };
 function siteChoices(){
  const dl=$('#siteOptions11');if(!dl||!active())return;
  showFarmBeds();
  dl.innerHTML=Array.from(new Set([farms.mapSite,...sites11(d).filter(t=>!t.includes(' / '))])).map(atlas.title).map(t=>'<option value="'+h(t)+'"></option>').join('');
  container.querySelector('.pc-modal[open]')?.dispatchEvent(new Event('paper-refresh'));
  if(p&&approvedPaper(p.id))summary();
 }
 form.querySelector('[data-input9=site]').setAttribute('list','siteOptions11');
 siteChoices();d.refresh11=()=>{
  siteChoices();
  const suggestions=container.querySelector('#plants9');
  if(suggestions)suggestions.innerHTML=suggestions7().map(n=>`<option value="${h(n)}"></option>`).join('');
 };
 function recordApproval(){
  if(model.saving||!isValid(true,true))return;
  if(p){
   if(approvedPaper(p.id))return status('سبق اعتماد هذا النموذج.','This sheet has already been approved.',true);
   if(d.stock11.pending.get(pc.draftId(p.id))?.conflict)return status('راجع تعارض مسودة الورقة في حركة المخزون.','Resolve the draft conflict first.',true);
   for(let i=0;i<p.pages;i++){
    if(!pc.total(s,i).mismatch)continue;
    goPaper(i);return problem11('راجع مجموع الشتلات في الصفحة '+(i+1)+' مع الورقة.', $('#pcWritten'));
   }
  }
  const o=clean(),today=today11();
  if(!clean11(o.site))return problem11('حدد موقع الجرد.',form.querySelector('[data-input9=site]'));
  if(!day11(o.date)||o.date>today)return problem11('أدخل تاريخ الجرد حتى اليوم.',form.querySelector('[data-input9=date]'));
  const items=o.rows;
  if(!flow14||flow14.isTrial(o)||items.some(r=>flow14.isTrial(r)))return problem11('راجع اسم الموقع والحوض. التجارب السابقة للقراءة فقط.',siteInput);
  const withSource=items.filter(r=>r.importRef||r.sourceCell);
  if(withSource.length&&(!d.stock11.loaded||busyStock11(d)||d.stock11.netError||!navigator.onLine))return problem11('انتظر مزامنة البنود المرتبطة بالمستندات.',siteInput);
  const references=withSource.map(r=>r.importRef||r.sourceCell);
  if(new Set(references).size!==references.length||actual11(d,'count').some(c=>sourceRefs11(c).some(ref=>references.includes(ref))))return problem11('سبق ربط بند من هذا المستند بالجرد. راجع الجرد المعتمد.',siteInput);
  const plan=plan11(d),balances=d.stock11.field14?.current()||[];
  for(const r of items.filter(r=>r.importRef)){
   const batch=imports11(d).find(g=>g.rows.some(i=>i.importRef===r.importRef));
   const source=batch?.rows.find(i=>i.importRef===r.importRef),info=r.importInfo;
   const placed=entries11(d,'workbookSite').find(t=>t.ref===r.importRef);
   if(!source||(placed?.site??batch.site)!==o.site||(source.spec?key11(r)!==key11(source):match11(source.name)!==match11(r.name)))
    return problem11('تغير موقع أو مواصفة البند عن المستند. راجع بيانات الاستيراد.',siteInput);
   if(info?.mode==='add'){
    const cur=importPosition11(o.site,o.bed,r,balances,plan);
    if(cur?.unconfirmed||info.site!==o.site||info.bed!==o.bed||o.date!==today11()||info.on!==o.date||info.opening!==(cur?.qty??null)||info.stamp!==(cur?.base?.updated||'')||Number(r.qty)!==U.round((cur?.qty||0)+Number(info.qty)))return problem11('تغير الرصيد أو الموضع أو مجموع الدفعة. راجع البند من أوراق الجرد.',siteInput);
   }
  }
  for(const r of items.filter(row=>row.sourceCell)){
   const link=entries11(d,'workbookSite').find(t=>t.ref===r.sourceCell);
   const sheet=sourceSheets.find(w=>w.rows.some(t=>JSON.stringify([w.name,t.qtyCell])===r.sourceCell));
   const raw=sheet?.rows.find(t=>JSON.stringify([sheet.name,t.qtyCell])===r.sourceCell);
   if(!raw||key11(r)!==key11({name:raw.name,pot:turf7(raw.name)?U.areaUnit:potName(raw.pot),diameter:grade(raw.size),height:cm(raw.height)}))
    return problem11('تغير الصنف أو مقاسه عن بند المستند. استخدم صفا جديدا لجرد صنف مختلف.',rows.querySelector('[data-input9=name]'));
   if((link?.site??raw.site)!==o.site)return problem11('راجع موقع البند في أوراق الجرد الحالية.',siteInput);
   if(entries11(d,'count').some(c=>!c.void&&sourceRefs11(c).includes(r.sourceCell)&&(c.date!==o.date||c.site!==[o.site,o.bed].filter(Boolean).join(' / '))))return problem11('سبق اعتماد هذا البند. راجع الجرد المعتمد.',siteInput);
  }
  for(const [i,r] of s.rows.entries()){
   if(!rowHasInfo(r))continue;
   if(!isPlant11(r)||!r.qty.trim()){
    const el=p||!isPlant11(r)?reveal(i):rows.children[i];
    return problem11(!isPlant11(r)?'راجع الصنف والوعاء.':isArea(r)?'أدخل المساحة بالمتر المربع.':'العدد فارغ. أدخل 0 فقط بعد التأكد من عدم وجود الشتلة.',el.querySelector('[data-input9="'+(!isPlant11(r)?'name':'qty')+'"]'));
   }
  }
  const mapped=farms.getBeds(o.site).length>0&&!items.some(r=>r.plot);
  const chosen=mapped?farms.match(o.site,o.bed):null;
  if(mapped&&!chosen&&!p&&(!s.waiting||clean11(o.bed))){
   showFarmBeds();mapBox.querySelector('details')?.setAttribute('open','');
   return problem11('اختر الحوض أو حدد ساحة الانتظار للجرد دون حوض.',bedInput);
  }
  if(mapped&&!o.bed)o.site=atlas.sites.has(o.site)?o.site:farms.mapSite;
  if(chosen){
   o.site=atlas.sites.has(o.site)?o.site:farms.mapSite;o.bed=chosen.number;
   s.site=o.site;siteInput.value=atlas.title(s.site);s.bed=bedInput.value=o.bed;
  }
  const site=[o.site,o.bed].map(clean11).filter(Boolean).join(' / ');
  const x=d.stock11;
  const prior=entries11(d,'count').find(c=>match11(c.site)===match11(site)&&c.date===o.date);
  const matchGrade=r=>JSON.stringify([key11(r),flow14.placeOf(site,r.plot,plan).key]);
  const included=new Set(items.map(matchGrade));
  if(items.some(r=>flow14.placeOf(site,r.plot,plan).ambiguous))return problem11('راجع رقم الحوض أو اختر ساحة الانتظار. لا يمكن إسناد الكمية لحوض غير مطابق.',bedInput);
  const other=prior&&!prior.void?prior.rows.filter(r=>!included.has(matchGrade(r))).map(r=>({...r,observedAt:r.observedAt||prior.updated})):[];
  const overwritten=prior&&!prior.void?prior.rows.length-other.length:0;
  const full=[...other,...items];
  const already=prior&&!prior.void;
  const paperIds=[...(already&&prior.paperIds||[]),...(p?[p.id]:[])];
  const emptyPages=p?Array.from({length:p.pages},(_,i)=>i).filter(i=>!s.rows.slice(i*p.capacity,(i+1)*p.capacity).some(rowHasInfo)):[];
  const seenGrades=new Set(),hasDuplicate=items.some(r=>{
   const key=matchGrade(r);if(seenGrades.has(key))return true;
   seenGrades.add(key);return false;
  });
  const overlapping=items.filter(r=>!r.importInfo&&importPosition11(o.site,o.bed,r,balances,plan));
  const allowAdd=!p&&overlapping.length&&o.date===today11()&&!hasDuplicate&&!items.some(r=>r.importInfo)&&overlapping.every(r=>!importPosition11(o.site,o.bed,r,balances,plan)?.unconfirmed);
  const dialog=modal7(ctx,'اعتماد الجرد',`<div class="mv11-confirm">
   <strong>${h(site)}${chosen?.name?' · '+h(chosen.name):''} · <bdi dir="ltr">${h(o.date)}</bdi></strong>
   ${mapped&&!chosen?'<p>سيظهر هذا الجرد في ساحة الانتظار حتى تحديد الحوض.</p>':''}
   ${p?'<p>رقم النموذج <bdi dir="ltr">'+h(p.code)+'</bdi> · عدد الصفحات '+num(p.pages)+'</p>':''}
   ${emptyPages.length?'<p class="mv11-risk">تأكد أن هذه الصفحات خالية في الورقة أيضا · '+emptyPages.map(i=>i+1).join('، ')+'</p>':''}
   <div class="mv11-detail"><span>البنود <b>${num(items.length)}</b></span><span>${U.totalLabel(items)}</span></div>
   <p>يشمل العدد حركات اليوم حتى وقت الاعتماد بتوقيت السعودية. تضاف الحركات اللاحقة تلقائيا.</p>
   ${o.rows.some(isArea)?'<p>المساحات منفصلة عن عدد الشتلات.</p>':''}
   ${items.some(r=>r.importInfo)?'<p>طريقة الاستيراد · '+(items.some(r=>r.importInfo?.mode==='add')?'دفعات مستقلة، المجموع يشمل الرصيد السابق':'إعادة عد، الكمية تحل محل الرصيد السابق')+'</p>':''}
   ${allowAdd?'<label>لديك '+num(overlapping.length)+' بند برصيد سابق<select id="merge11"><option value="replace">إعادة عد · الكمية المدخلة هي الرصيد الجديد</option><option value="add">دفعة مستقلة · إضافة إلى الرصيد الحالي</option></select></label><p id="merged11"></p>':''}
   ${hasDuplicate?'<p class="mv11-risk">توجد مقاسات مكررة في الحوض نفسه. ستجمع كمياتها.</p>':''}
   ${already?'<p class="mv11-risk">يوجد جرد لهذا الموقع والتاريخ. ستستبدل الكميات المتطابقة في الحوض نفسه ('+num(overwritten)+') وتبقى بقية البنود.</p>':''}
   <div role="alert"></div>
   <button class="d7-primary" id="confirm11">${glyph('ClipboardCheck')}${already?'تحديث الجرد':'اعتماد الجرد'}</button></div>`);
  const ok=dialog.querySelector('#confirm11'),close=dialog.querySelector('.d7-close');
  const mode=dialog.querySelector('#merge11');
  const merged=()=>mode?.value==='add'?items.map(r=>{
   const prev=importPosition11(o.site,o.bed,r,balances,plan)?.qty||0;
   return {...r,priorQty:prev,addedQty:r.qty,qty:String(U.round(prev+Number(r.qty)))};
  }):items;
  if(mode){
   mode.onchange=()=>{dialog.querySelector('#merged11').textContent='إجمالي البنود المحددة بعد الاعتماد · '+U.totalLabel(merged())};
   mode.onchange();
  }
  dialog.oncancel=e=>{if(ok.disabled)e.preventDefault()};
  ok.onclick=async()=>{
   if(ok.disabled||!active())return;
   model.saving=true;ok.disabled=close.disabled=true;summary();
   try{
    const hash=await crypto.subtle.digest('SHA-256',json7(['count',d.workspaceId,match11(site),o.date]));
    const id=prefix11+'c_'+Array.from(new Uint8Array(hash).slice(0,20),n=>n.toString(16).padStart(2,'0')).join('');
    if(!active())return;
    const raw=x.records.get(id);
    if(x.pending.has(id)||prior?.token!==visible11(d,raw)?.token||(p&&approvedPaper(p.id)))throw Error('changed');
    if(mode?.value==='add'||withSource.length){
     await refresh11(d);
     if(!active()||!navigator.onLine||x.netError||x.reading||busyStock11(d)||prior?.token!==visible11(d,x.records.get(id))?.token||
      actual11(d,'count').some(c=>sourceRefs11(c).some(ref=>references.includes(ref))))throw Error('changed');
     const now=x.field14.current();
     for(const row of items){
      const old=importPosition11(o.site,o.bed,row,balances,plan),fresh=importPosition11(o.site,o.bed,row,now,plan11(d));
      if(old?.qty!==fresh?.qty||old?.unconfirmed!==fresh?.unconfirmed||old?.held!==fresh?.held)throw Error('changed');
     }
    }
    const picked=merged().map(row=>linkedBatch11(row,importPosition11(o.site,o.bed,row,balances,plan)));
    if(picked.some(r=>!U.validQty(String(r.qty),U.area(r))))throw Error('changed');
    const r={...o,...farms.stamp(o.site,o.bed,full),kind:'count',id,rev:raw?.rev||0,site,location:o.site,rows:[...other,...picked],versions:priorVersions11(prior),source:already&&other.length&&prior.source!==o.source?'':o.source};
    const refs=sourceRefs11(r);
    if(refs.length)r.sourceRefs=refs;
    if(paperIds.length)r.paperIds=paperIds;
    await queue11(d,r);
    if(!active())return;
    model.approved=JSON.stringify(o);x.lastSite=site;
    dialog.close();
    status('سجل الجرد في حركة المخزون.','Count recorded.');
    notice.insertAdjacentHTML('beforeend','<button id="openMv11" type="button" class="d7-text" data-tab="12">حركة المخزون '+ic('arr')+'</button>');
    if(mapped)notice.insertAdjacentHTML('beforeend','<button type="button" class="d7-text" data-tab="14">خريطة المزرعة '+ic('pin')+'</button>');
    notice.scrollIntoView({block:'center'});
   }catch(e){
    dialog.querySelector('[role=alert]').textContent=e.message==='changed'?'انتظر مزامنة الجرد السابق وراجعه ثم أعد الاعتماد.':'تعذر حفظ الجرد على الجهاز. احتفظ بالصفحة مفتوحة وحمل Excel.';
    ok.disabled=close.disabled=false;
   }finally{model.saving=false;if(active())summary()}
  };
 }
 btnApprove.onclick=recordApproval;
 $('#nextQty11').onclick=()=>{
  const i=s.rows.findIndex(r=>rowHasInfo(r)&&(!r.qty.trim()||!legalCount(r.qty,isArea(r))));
  if(i>=0){
   const target=(p?reveal(i):rows.children[i]).querySelector('[data-input9=qty]');
   target.focus({preventScroll:true});target.scrollIntoView({block:'center'});
  }
 };
 for(const [k] of [...meta,...sign])form.querySelector('[data-input9="'+k+'"]').value=(k==='site'?atlas.title(s[k]):s[k])||'';
 status11(d);


 const cleanup=ctx.token.cleanup;
 ctx.token.cleanup=function(){window.removeEventListener('beforeprint',printLayout);window.removeEventListener('afterprint',endPrint);d.onForm9=null;cleanup.call(this)};
 window.addEventListener('beforeprint',printLayout);window.addEventListener('afterprint',endPrint);
 $('#print9').onclick=()=>{
  if(pc&&!p&&!s.rows.some(r=>r.qty.trim()))return setup10(true);
  if(!isValid())return;printPreset=null;printLayout();window.print();
 };
 redraw();if(!p)printLayout();
 if(model.fresh){model.initialSheet=JSON.stringify(s);delete model.fresh}

 // Manager tools and the paper language selector are independent of a new
 // or partially filled sheet. Never transmit counts, prices or notes in a URL.
 const loadPart=path=>import(new URL(path,deskRoot).href);
 let stopLanguage;
 loadPart('sheet-language.js?v=23').then(({mountSheet})=>{
  if(active())stopLanguage=mountSheet({container,active});
 }).catch(()=>{});
 if(!p)$('#sheetLink11').onclick=()=>createWorkerLink11(ctx,farms,null,s);
 if(intent&&pc&&!p)setup10(true,false,intent.scope,intent.preferred);
 const baseCleanup=ctx.token.cleanup;
 ctx.token.cleanup=function(){
  if(typeof stopLanguage==='function')stopLanguage();
  baseCleanup.call(this);
 };

}

// Client-side XLSX download. Only known numeric fields use <v>; all other entries are literal text.
function inventoryBook9(s){
 const rows=s.rows||[],n=Math.max(14,rows.length),last=4+n;
 const main='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships',pkg='http://schemas.openxmlformats.org/package/2006';
 const xml=v=>String(v).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g,'').replace(/_x[\da-f]{4}_/gi,t=>'_x005F_'+t.slice(1)).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\r/g,'&#13;');
 const cell=(ref,v,style=3)=>{
  const c=`<c r="${ref}" s="${style}"`;
  if(v==null||v==='')return c+'/>';
  return typeof v==='number'&&Number.isFinite(v)?`${c}><v>${v}</v></c>`:`${c} t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
 };
 const row=(i,height,cells)=>`<row r="${i}" ht="${height}" customHeight="1">${cells}</row>`;
 const iso=String(s.date||''),ms=Date.parse(iso+'T00:00:00Z');
 const date=Number.isFinite(ms)&&iso>='1900-03-01'&&new Date(ms).toISOString().slice(0,10)===iso?ms/86400000+25569:iso;
 const columns='ABCDEFGHI',headers=['#','الصنف\nPlant','الباركود\nBarcode','الوعاء والمقاس\nContainer / size','الارتفاع (سم)\nHeight (cm)','قطر الساق (بوصة)\nStem Ø (in)','العدد\nCount','ملاحظات\nNotes','حالة النمو\nGrowth status'];
 const areaLabel='م² / m²',dynamicUnit=s.options?.pot?.includes(areaLabel);
 const areaOf=U.area;
 const uses=(r,key)=>!areaOf(r)&&(!r.spec||r.spec==='both'||r.spec===key);
 const showHeight=!rows.length||rows.some(r=>uses(r,'height'));
 const showDiameter=!rows.length||rows.some(r=>uses(r,'diameter'));
 if(rows.some(areaOf)||dynamicUnit){
  headers[3]='الوعاء أو الوحدة\nContainer / unit';
  headers[6]=rows.length&&rows.every(areaOf)?'المساحة (م²)\nArea (m²)':'الكمية\nQty';
 }
 // Keep merged headings anchored in visible columns when E or F is hidden.
 const meta=(i,a,b,c,d)=>row(i,32,cell('A'+i,a,2)+cell('C'+i,b)+cell('D'+i,c,2)+cell('G'+i,d));
 const source=String(s.source||'').trim();
 let content=row(1,source?52:38,cell('A1','جرد النباتات | Plant inventory'+(source?'\n'+source:''),source?9:1)+cell('G1','التاريخ\nDate',2)+cell('H1',date,6))+
  meta(2,'الموقع\nSite',s.site,'الحوض أو القسم\nBed or section',s.bed)+
  meta(3,'القائم بالجرد\nCounted by',s.counted,'المراجع\nChecked by',s.checked)+
  row(4,40,headers.map((v,j)=>cell(columns[j]+'4',v,4)).join(''));
 const parts={},breaks=[],validations=[],definitions=[],whole=[],decimal=[];
 const available={D:[],E:[],F:[],I:[]};
 for(let i=0;i<n;i++){
  const r=rows[i]||{},index=i+5;
  const area=areaOf(r),height=showHeight&&uses(r,'height'),diameter=showDiameter&&uses(r,'diameter');
  if(!area)available.D.push(index);
  if(height)available.E.push(index);
  if(diameter)available.F.push(index);
  available.I.push(index);
  const q=String(r.qty??'').trim().replace(/[٠-٩۰-۹]/g,t=>String(t.charCodeAt(0)&15)).replace('٫','.');
  if(q&&(!(area?/^(?:\d+\.?\d*|\.\d+)$/:/^\d+$/).test(q)||q.replace('.','').length>15))throw RangeError('invalid-count');
  (area?decimal:whole).push(index);
  const values=[r.line||i+1,r.name,r.barcode==null?'':String(r.barcode),area?areaLabel:r.pot,height?r.height:'',diameter?r.diameter:'',q===''?'':Number(q),[r.plot,r.notes].filter(Boolean).join(' · '),r.stage];
  const styles=[2,3,5,3,height?3:11,diameter?3:11,dynamicUnit?10:area?8:7,3,3];
  content+=row(index,35,values.map((v,j)=>cell(columns[j]+index,v,styles[j])).join(''));
  if(i&&i%14===0)breaks.push(`<brk id="${i+4}" min="0" max="16383" man="1"/>`);
 }
 // Excel uses workbook-scoped names to reference lists on a second sheet.
 const refs=(col,numbers)=>{
  const ranges=[];
  for(let i=0;i<numbers.length;i++){
   const a=numbers[i];
   while(numbers[i+1]===numbers[i]+1)i++;
   ranges.push(col+a+(a===numbers[i]?'':':'+col+numbers[i]));
  }
  return ranges.join(' ');
 };
 const lists=[['D','pot','Containers'],['E','height','Heights'],['F','diameter','Calipers'],['I','stage','Stages']].map(([col,key,name])=>({
  col,name:'Choices_'+name,values:[...new Set((s.options?.[key]||[]).map(v=>String(v??'').trim()).filter(Boolean))]
 })).filter(l=>l.values.length&&available[l.col].length);
 const hasLists=lists.length>0;
 if(hasLists){
  lists.forEach(({name,col,values},j)=>{
   const c=columns[j];
   definitions.push(`<definedName name="${name}">'الخيارات'!$${c}$2:$${c}$${values.length+1}</definedName>`);
   validations.push(`<dataValidation type="list" allowBlank="1" showDropDown="0" showErrorMessage="0" sqref="${refs(col,available[col])}"><formula1>${name}</formula1></dataValidation>`);
  });
  let options=row(1,38,lists.map((l,j)=>cell(columns[j]+1,headers[columns.indexOf(l.col)],4)).join(''));
  const length=Math.max(...lists.map(l=>l.values.length));
  for(let i=0;i<length;i++)options+=row(i+2,30,lists.map((l,j)=>l.values[i]==null?'':cell(columns[j]+(i+2),l.values[i],3)).join(''));
  parts['xl/worksheets/sheet2.xml']=`<worksheet xmlns="${main}"><dimension ref="A1:${columns[lists.length-1]}${length+1}"/><sheetViews><sheetView workbookViewId="0" rightToLeft="1"/></sheetViews><cols><col min="1" max="${lists.length}" width="32" customWidth="1"/></cols><sheetData>${options}</sheetData></worksheet>`;
 }
 // Keep G in sync with D when the user changes units in Excel. Use general
 // number formatting so that an edited area is never rounded to a count.
 if(dynamicUnit){
  validations.push(`<dataValidation type="custom" allowBlank="1" showErrorMessage="1" errorStyle="stop" error="أدخل عددًا صحيحًا أو مساحة غير سالبة / Use whole counts or nonnegative areas." sqref="G5:G${last}"><formula1>OR(G5="",AND(ISNUMBER(G5),G5&gt;=0,OR($D5="${areaLabel}",G5=INT(G5))))</formula1></dataValidation>`);
 }else for(const [type,numbers,msg] of [['whole',whole,'أدخل عددا صحيحا غير سالب / Use a nonnegative whole number.'],['decimal',decimal,'أدخل مساحة غير سالبة / Use a nonnegative area.']]){
  if(!numbers.length)continue;
  validations.push(`<dataValidation type="${type}" operator="greaterThanOrEqual" allowBlank="1" showErrorMessage="1" errorStyle="stop" error="${msg}" sqref="${refs('G',numbers)}"><formula1>0</formula1></dataValidation>`);
 }
 parts['xl/worksheets/sheet1.xml']=`<worksheet xmlns="${main}"><sheetPr><pageSetUpPr fitToPage="0"/></sheetPr><dimension ref="A1:I${last}"/>
 <sheetViews><sheetView workbookViewId="0" rightToLeft="1" showGridLines="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="B5" sqref="B5"/></sheetView></sheetViews>
 <sheetFormatPr defaultRowHeight="15"/><cols>${[5.5,21,25,20,13,16,15,19,22].map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"${(i===4&&!showHeight)||(i===5&&!showDiameter)?' hidden="1"':''}/>`).join('')}</cols>
 <sheetData>${content}</sheetData>
 <mergeCells count="8">${['A1:F1','H1:I1','A2:B2','D2:F2','G2:I2','A3:B3','D3:F3','G3:I3'].map(ref=>`<mergeCell ref="${ref}"/>`).join('')}</mergeCells>
 <dataValidations count="${validations.length}">${validations.join('')}</dataValidations>
 <printOptions horizontalCentered="1"/><pageMargins left="0.28" right="0.28" top="0.35" bottom="0.42" header="0.15" footer="0.18"/>
 <pageSetup paperSize="9" orientation="landscape" scale="80"/><headerFooter><oddFooter>&amp;C&amp;P / &amp;N</oddFooter></headerFooter>
 ${breaks.length?`<rowBreaks count="${breaks.length}" manualBreakCount="${breaks.length}">${breaks.join('')}</rowBreaks>`:''}</worksheet>`;
 const xf=(font,fill,fmt=0)=>`<xf xfId="0" numFmtId="${fmt}" fontId="${font}" fillId="${fill}" borderId="1" applyFont="1" applyFill="1" applyAlignment="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>`;
 parts['xl/styles.xml']=`<styleSheet xmlns="${main}"><numFmts count="2"><numFmt numFmtId="164" formatCode="yyyy-mm-dd"/><numFmt numFmtId="165" formatCode='General" m²"'/></numFmts>
 <fonts count="5">${['163E31','085238','12543B','FFFFFF','085238'].map((color,i)=>`<font><name val="Arial"/><sz val="${i===1?15:i===4?12:10}"/><color rgb="FF${color}"/>${i?'<b/>':''}</font>`).join('')}</fonts>
 <fills count="6"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${['E7F3EB','10583F','FAF7E9','E8EDEC'].map(color=>`<fill><patternFill patternType="solid"><fgColor rgb="FF${color}"/><bgColor indexed="64"/></patternFill></fill>`).join('')}</fills>
 <borders count="2"><border/><border>${['left','right','top','bottom'].map(side=>`<${side} style="thin"><color rgb="FFA6BBAF"/></${side}>`).join('')}</border></borders>
 <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
 <cellXfs count="12"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>${xf(1,0)+xf(2,2)+xf(0,0)+xf(3,3)+xf(0,0,49)+xf(0,0,164)+xf(2,4,3)+xf(2,4,165)+xf(4,0)+xf(2,4)+xf(0,5)}</cellXfs>
 <cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
 parts['xl/workbook.xml']=`<workbook xmlns="${main}" xmlns:r="${rel}"><bookViews><workbookView activeTab="0"/></bookViews><sheets><sheet name="الجرد" sheetId="1" r:id="rId1"/>${hasLists?'<sheet name="الخيارات" sheetId="2" state="hidden" r:id="rId3"/>':''}</sheets>
 <definedNames><definedName name="_xlnm.Print_Titles" localSheetId="0">'الجرد'!$1:$4</definedName><definedName name="_xlnm.Print_Area" localSheetId="0">'الجرد'!$A$1:$I$${last}</definedName>${definitions.join('')}</definedNames>
 </workbook>`;
 const links=items=>`<Relationships xmlns="${pkg}/relationships">${items.map(([k,v],i)=>`<Relationship Id="rId${i+1}" Type="${rel}/${k}" Target="${v}"/>`).join('')}</Relationships>`;
 parts['_rels/.rels']=links([['officeDocument','xl/workbook.xml']]);
 parts['xl/_rels/workbook.xml.rels']=links([['worksheet','worksheets/sheet1.xml'],['styles','styles.xml'],...(hasLists?[['worksheet','worksheets/sheet2.xml']]:[])]);
 parts['[Content_Types].xml']=`<Types xmlns="${pkg}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${[['workbook','sheet.main'],['styles','styles'],['worksheets/sheet1','worksheet'],...(hasLists?[['worksheets/sheet2','worksheet']]:[])].map(([path,t])=>`<Override PartName="/xl/${path}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.${t}+xml"/>`).join('')}</Types>`;
 // Fixed internal ASCII paths, uncompressed UTF-8 XML and a ZIP32 central directory.
 const enc=new TextEncoder(),local=[],directory=[];
 let offset=0;
 const le=(v,n=4)=>Array.from({length:n},(_,i)=>(v>>>(i*8))&255);
 for(const [name,part] of Object.entries(parts)){
  const bytes=enc.encode('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+part);
  let crc=-1;for(const byte of bytes){crc^=byte;for(let k=0;k<8;k++)crc=(crc>>>1)^(crc&1?0xedb88320:0)}
  const fields=[20,0,0,0,0,0,0,0,33,0,...le(~crc),...le(bytes.length),...le(bytes.length),...le(name.length,2),0,0];
  const path=enc.encode(name),record=new Uint8Array([80,75,3,4,...fields,...path]);
  local.push(record,bytes);directory.push(80,75,1,2,20,0,...fields,...le(0),...le(0),0,0,...le(offset),...path);
  offset+=record.length+bytes.length;
 }
 const count=le(local.length/2,2);
 const out=new Uint8Array(offset+directory.length+22);let p=0;
 for(const chunk of local){out.set(chunk,p);p+=chunk.length}
 out.set(directory,p);out.set([80,75,5,6,0,0,0,0,...count,...count,...le(directory.length),...le(offset),0,0],p+directory.length);
 return out;
}



// All inventory days use the nursery's local calendar. Counts close at day end.
const today11=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const clean11=s=>barDigits7(s??'').normalize('NFC').replace(/[\u200e\u200f\u061c\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
const match11=s=>clean11(s).toLowerCase();
const measure11=s=>clean11(s).replace(/٫/g,'.').replace(/\s*(?:إلى|الى|[-–])\s*/g,'–').split('–').map(x=>/^\d+(\.\d+)?$/.test(x)?String(Number(x)):x).join('–');
const vessel11=v=>U.productionCode(v)||clean11(v).replace(/^(?:مركن\s*)?(\d+)$/,'مركن $1').replace(/^كيس\s*(\d+)\s*لتر$/,'كيس $1 لتر');
const height11=v=>{
 const s=measure11(v);
 return /^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?\s*متر$/.test(s)?s.replace(/\s*متر$/,'').split('–').map(n=>String(Math.round(Number(n)*10000)/100)).join('–'):measure11(s.replace(/\s*سم$/,''));
};
const item11=r=>r.retail?{
 retail:true,name:clean11(r.name),pot:clean11(r.pot),diameter:'',height:'',barcode:String(r.barcode||''),
 productId:String(r.productId||''),serial:String(r.serial||''),...(r.localId?{localId:r.localId}:{})
}:U.area(r)?
 {name:U.isTurf(r.name)?U.turf:clean11(r.name),pot:U.areaUnit,diameter:'',height:'',barcode:clean11(r.barcode),area:true,spec:'area'}:
 {name:clean11(r.name),pot:vessel11(r.pot),diameter:measure11(clean11(r.diameter).replace(/\s*(?:بوصة|″)$/,'')),height:height11(r.height),barcode:clean11(r.barcode)};
const key11=r=>{
 const v=item11(r);
 if(v.retail)return JSON.stringify(v.productId?['retail',v.productId]:['retail-new',match11(v.name),match11(v.pot)]);
 return JSON.stringify([plants7().id(v.name),v.pot,v.diameter,v.height].map(match11));
};
const plotKey11=r=>JSON.stringify([key11(r),match11(r.plot||'')]);
const label11=r=>r.retail?[r.pot,r.productId&&'رقم المنتج '+r.productId,r.serial&&'التسلسلي '+r.serial,r.barcode&&'الباركود '+r.barcode].filter(Boolean).join(' · ')||'صنف محلي':U.area(r)?'م²':[U.productionCode(r.pot)?'كيس إنتاج '+U.productionCode(r.pot):r.pot,r.diameter?r.diameter+'″':'',r.height?r.height+' سم':''].filter(Boolean).join(' · ');
const day11=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
let flow14,cycle11;
const types11={production:'إنتاج',purchase:'شراء',return:'مرتجع عميل',issue:'صرف داخلي',hold:'حجز',release:'فك حجز',adjustUp:'تسوية زيادة',adjustDown:'تسوية نقص',growth:'نمو',sale:'بيع',loss:'تالف',transfer:'نقل',in:'إضافة',repot:'تغيير وعاء'};
const isPlant11=r=>r&&!!clean11(r.name)&&(U.area(r)?!r.diameter&&!r.height:!U.invalidProduction(r.pot)&&!/متر مربع|م²|m²/i.test(r.pot||''));
const qty11=(r,n)=>n==null?'—':U.fmt(n)+(U.area(r)?' م²':'');
function valid11(m,today){
 if(!Object.hasOwn(types11,m.type))return 'حدد نوع الحركة.';
 if(!clean11(m.site)||clean11(m.site).length>80)return 'حدد موقع الشتلات.';
 if(!day11(m.date)||m.date>today)return 'حدد تاريخا حتى اليوم.';
 if(!isPlant11(m.item))return 'اختر صنف الشتلة ومقاسها.';
 if(U.area(m.item)){
  if(['growth','repot'].includes(m.type))return 'هذه الحركة للشتلات فقط.';
  if(!U.validQty(String(m.qty),true)||+m.qty<=0)return 'أدخل المساحة بالمتر المربع أكبر من صفر.';
 }else if(!Number.isSafeInteger(+m.qty)||+m.qty<=0||+m.qty>9999999999)return 'أدخل عددا صحيحا أكبر من صفر.';
 if(['adjustUp','adjustDown','issue','loss'].includes(m.type)&&!clean11(m.note))return 'اكتب السبب.';
 if(m.type==='transfer'&&(!clean11(m.toSite)||(match11(m.toSite)===match11(m.site)&&(!clean11(m.toPlot)||match11(m.plot)===match11(m.toPlot)))))return 'للنقل داخل الموقع حدد حوض وصول مختلفا.';
 if(['growth','repot'].includes(m.type)){
  const a=item11(m.item),b=m.toItem&&item11(m.toItem);
  if(U.area(b))return 'لا يمكن تحويل الشتلات إلى مساحة.';
  if(!isPlant11(b)||match11(plants7().id(a.name))!==match11(plants7().id(b.name)))return 'اختر المقاس الجديد للصنف نفسه.';
  if(m.type==='repot'){
   if(!a.pot||!b.pot||match11(a.pot)===match11(b.pot))return 'اختر وعاء مختلفا.';
   if(a.diameter!==b.diameter||a.height!==b.height)return 'تغيير الوعاء يحافظ على مقاس النبتة.';
  }else{
   let up=false;
   for(const k of ['diameter','height']){
    if(a[k]===b[k])continue;
    const bounds=x=>x.split('–').map(e=>e!==''?Number(e):NaN);
    const x=bounds(a[k]),y=bounds(b[k]);
    if(!a[k]||!b[k])continue;
    if(![...x,...y].every(n=>Number.isFinite(n)&&n>0)||y[0]<x[0]||y.at(-1)<x.at(-1))return 'راجع المقاس الجديد. يجب أن يزداد الطول أو قطر الساق.';
    if(y[0]>=x.at(-1)&&y.at(-1)>x.at(-1))up=true;
   }
   if(!up)return 'للنمو اختر قطرا أو طولا أكبر. لتغيير الوعاء فقط اختر «تغيير وعاء».';
  }
 }
 return '';
}
const plan11=d=>flow14?.farmPlan(d.stock11.records.get(farmDoc11()));
const busyStock11=d=>[...d.stock11.pending.values()].some(r=>['count','move'].includes(r.kind));
function savedEntries11(d,k){
 const x=d.stock11;
 return entries11(d,k).map(r=>x.pending.has(r.id)?x.prior.get(r.id):r).filter(Boolean);
}
function actual11(d,k){return savedEntries11(d,k).filter(r=>!r.void&&flow14&&!flow14.isTrial(r))}
function guard11(d,m){
 const x=d.stock11;
 if(!x.loaded||!flow14||busyStock11(d))return 'انتظر اكتمال مزامنة الجرد والحركات ثم أعد المحاولة.';
 return flow14.guard({counts:actual11(d,'count'),moves:actual11(d,'move'),plan:plan11(d),key:key11,canonical:item11},m);
}
const applies11=(m,site,plan)=>!site||flow14&&(flow14.inScope(m.site,site,m.plot,plan)||m.type==='transfer'&&
 (flow14.inScope(m.toSite,site,m.toPlot,plan)||m.receipts?.some(a=>flow14.inScope(m.toSite,site,a.plot,plan))));
// Local queue is sealed with the signed-in owner's existing key. Neither keys nor
// session tokens go into IndexedDB. Only authenticated foreground sessions sync it.
const prefix11='z_n11_';
function deviceDB11(uid){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('alnaseem-counts-1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('sealed');
  req.onerror=req.onblocked=()=>reject(Error('local'));
  req.onsuccess=()=>{
   const db=req.result;
   db.onversionchange=()=>db.close();
   const id=uid+'/',range=IDBKeyRange.bound(id,id+'\uffff');
   const op=(mode,job)=>new Promise((ok,no)=>{
    const tx=db.transaction('sealed',mode);
    const result=job(tx.objectStore('sealed'));
    tx.oncomplete=()=>ok(result?.result);tx.onabort=tx.onerror=()=>no(Error('local'));
   });
   resolve({
    list:()=>op('readonly',s=>s.getAll(range)),
    put:(key,v)=>op('readwrite',s=>s.put(v,id+key)),
    ack:(key,token,rev)=>op('readwrite',s=>{
     const r=s.get(id+key);
     r.onsuccess=()=>{
      if(!r.result||r.result.token!==token)return;
      if(r.result.current)s.put({...r.result,sent:rev},id+key);
      else s.delete(id+key);
     };
    }),close:()=>db.close()
   });
  };
 });
}
async function zip11(bytes,decode=false){
 if(!decode&&(!window.CompressionStream||bytes.length<1400))return bytes;
 return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(
  decode?new DecompressionStream('gzip'):new CompressionStream('gzip')
 )).arrayBuffer());
}
async function read11(d,x){
 const key=await d.key;
 let bytes=await open7(key,'decisions',x.id,x.box,x.rev);
 if(bytes[0]===123){
  const meta=data7(bytes);
  if(meta.long11)bytes=await bytes7(d,{...meta.long11,seed:false});
 }
 if(bytes[0]===31)bytes=await zip11(bytes,true);
 return {...data7(bytes),id:x.id,rev:x.rev};
}
async function write11(d,r,base,taskBlocks=null){
 const key=await d.key,rev=base+1;
 let bytes=await zip11(json7(r));
 if(bytes.length>16384-28){
  const id=uid7(),parts=Math.ceil(bytes.length/partSize),batch=[];
  for(let i=0;i<parts;i++){
   const name=blockId(id,i);
   batch.push({id:name,kind:'blocks',box:await wrap7(key,'blocks',name,bytes.slice(i*partSize,(i+1)*partSize))});
  }
  if(!d.alive)throw Error('lock');
  if(taskBlocks)taskBlocks.push(...batch);
  else await d.storage.write(batch);
  bytes=json7({long11:{id,parts,size:bytes.length}});
 }
 const box=await wrap7(key,'decisions',r.id,bytes,rev);
 if(!d.alive)throw Error('lock');
 if(taskBlocks)await d.storage.feedback.saveTask(r.id,base,box,taskBlocks);
 else await d.storage.save(r.id,base,box);
 return {...r,rev};
}
async function hashStock11(value){
 const bytes=await crypto.subtle.digest('SHA-256',json7(value));
 return Array.from(new Uint8Array(bytes).slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
}
function syncCycle11(d){
 const x=d.stock11,mark=x.records.get(cycle11.cycleId);
 if(!mark||mark.rev===x.cycleRevision)return;
 x.cycleRevision=mark.rev;
 if(!x.pending.size){
  x.draft=visible11(d,x.records.get(x.draft?.id)||x.draft);
  x.draftId=x.draft?.id;x.lastSite='';
  d.form9=d.paper9=d.fromWorkbook=null;
 }
 d.mapTrials?.splice?.(0);
 x.field14?.mark();
}
function backupIO11(d,ctx){
 const x=d.stock11;
 const active=()=>d.alive&&desk===d&&(!ctx||ctx.active())&&!expire();
 const ready=()=>!!(active()&&navigator.onLine&&x.loaded&&x.field14&&!x.failedLocal&&!x.netError&&!x.reading&&!x.writing&&!x.pending.size);
 const snapshot=()=>{
  const records=['count','move','paper','paperEntry','draft','workbookSite','importSheet'].flatMap(kind=>entries11(d,kind));
  const today=today11();
  const balances=[...x.field14.current('',today),...x.field14.current('',today,false,true)].map(({base,baseRow,baseRows,...r})=>({...r,date:base?.date}));
  return {records,balances,today};
 };
 const refresh=async()=>{
  await x.chain;
  if(!ready())throw Error('انتظر اكتمال مزامنة الجرد.');
  await refresh11(d);
 };
 const put=async(r,base)=>{
  if(!ready())throw Error('تغيرت حالة المزامنة. أعد المحاولة.');
  const saved=await write11(d,r,base);x.records.set(r.id,saved);return saved;
 };
 const storePayload=async payload=>{
  const bytes=await zip11(json7(payload)),id=uid7(),parts=Math.ceil(bytes.length/partSize),key=await d.key;
  for(let i=0;i<parts;i+=8){
   if(!active())throw Error('أعد فتح الجرد.');
   const batch=[];
   for(let j=i;j<Math.min(parts,i+8);j++){
    const name=blockId(id,j);
    batch.push({id:name,kind:'blocks',box:await wrap7(key,'blocks',name,bytes.slice(j*partSize,(j+1)*partSize))});
   }
   await d.storage.write(batch);
  }
  return {id,parts,size:bytes.length};
 };
 const loadPayload=async ref=>{
  let data=await bytes7(d,ref);if(data[0]===31)data=await zip11(data,true);
  return data7(data);
 };
 const changed=()=>{syncCycle11(d);x.backupError=false;notify11(d);x.field14?.publishIfDirty()};
 return {active,ready,snapshot,session:x,modal:(...args)=>modal7(ctx,...args),download:(bin,name)=>fileSave7(ctx,bin,name),
  ...cycle11.cycleIO({active,ready,snapshot,session:x,refresh,get:()=>x.records,put,storePayload,loadPayload,changed,uid:uid7,hash:hashStock11,today:today11})};
}
async function daily11(d){
 const x=d.stock11,day=today11();
 if(x.backupDay===day||x.savingBackup||!d.alive||document.hidden||!backupIO11(d).ready())return;
 x.savingBackup=true;
 try{
  const ui=await import(new URL('stock-backup.js?v=2',deskRoot).href);
  const io=backupIO11(d);await ui.autoBackup(io);
  if(io.list().some(r=>r.today===day))x.backupDay=day;
  x.backupError=false;
 }catch{x.backupError=true;x.backupFailure=Date.now()}
 finally{x.savingBackup=false;if(d.alive&&desk===d)inventoryNotices11(d)}
}
const retry11=e=>['unavailable','deadline-exceeded','unknown','cancelled','aborted','internal','auth/network-request-failed'].includes(e?.code)||e?.message==='Failed to fetch'||(e?.name==='TypeError'&&/Load failed|importing a module script failed|failed to fetch dynamically imported module/i.test(e.message));
function networkBar11(){
 return '<button type="button" class="sync11" data-sync11 aria-live="polite" title="تحديث ومزامنة">'+glyph('RotateCcw')+'<span>جار التحقق…</span></button>';
}
function status11(d){
 if(!d.alive||desk!==d)return;
 const x=d.stock11,bad=x.badLocal||x.failedLocal,hold=x.pending.size;
 const conflict=[...x.pending.values()].some(r=>r.conflict);
 const disconnected=navigator.onLine===false||x.netError;
 const msg=x.failedLocal?'تعذر الحفظ على الجهاز · احتفظ بالصفحة مفتوحة':x.badLocal?'الحفظ على الجهاز غير متاح':conflict?'تعارض في الحفظ · راجع الحركات':x.writing?'جار الحفظ…':hold?
   (disconnected?'محفوظ على الجهاز · سيرفع عند الاتصال':x.syncing?'جار الرفع…':'محفوظ على الجهاز'):
   !x.loaded&&!disconnected?'جار التحديث…':disconnected?'دون اتصال · الحفظ على الجهاز':'تمت المزامنة';
 workspace?.sync(msg,bad||conflict?'error':disconnected||hold||x.writing||!x.loaded?'wait':'ok');
 for(const b of all('[data-sync11]')){
  b.dataset.net=bad||conflict?'error':disconnected||hold||x.writing||!x.loaded?'wait':'ok';
  b.querySelector('span').textContent=msg;
  b.onclick=()=>{if(conflict&&state.tab!==12)switchPage(12);else refresh11(d)};
 }
}
// Project only locations, confirmed stock and bed geometry. No members,
// document links, sales, grants, financial reports or pending edits.
function saveDeviceCopy(d){
 if(!isOpen||!data||!device?.trusted()||desk!==d)return;
 const x=d?.stock11;
 if(d&&(!d.alive||!navigator.onLine||!x.loaded||!x.lastSync||x.lastSync===device.savedAt||
  !x.field14||x.reading||x.netError||x.failed14||x.failedLocal||x.badLocal||busyStock11(d)))return;
 try{
  const snapshot={sites:data.units.map(u=>u.name),at:x?.lastSync||new Date().toISOString(),inventory:!!d};
  if(d){
   const plan=plan11(d);
   snapshot.mainSite=plan.profile.site;
   snapshot.beds=plan.zones.filter(z=>z.number&&z.id==='main-'+z.number&&!z.demo&&!z.readOnly)
    .map(({number,name,points})=>({number,name:name||'',points}));
   const balances=x.field14.current('',today11(),false,false);
   snapshot.review=0;snapshot.rows=[];
   for(const r of balances){
    if(r.trial)continue;
    if(!r.confirmed||r.ambiguous||!r.item?.name||!Number.isFinite(r.qty)){snapshot.review++;continue}
    snapshot.rows.push({site:r.location||r.site,bed:[r.section,r.plot].filter(Boolean).join(' / '),
     name:r.item.name,spec:label11(r.item),qty:r.qty,held:r.held,area:U.area(r.item)});
   }
  }
  device.save(snapshot);
 }catch{/* A local copy cannot block the live stock workflow. */}
}
function notify11(d,redraw=true){
 if(!d.alive||desk!==d)return;
 status11(d);
 saveDeviceCopy(d);
 if(redraw)d.refresh11?.();
 d.refreshTasks?.();
}
function start11(d){
 const x=d.stock11={records:new Map(),pending:new Map(),prior:new Map(),chain:Promise.resolve(),writing:0,loaded:false,netError:!navigator.onLine};
 x.ready=(async()=>{
  try{
   x.db=await deviceDB11(d.uid);
   for(const stored of await x.db.list()){
    const r=data7(await open7(await d.key,'local11',stored.token,stored.box));
    if(stored.sent)r.rev=stored.sent;
    if(stored.current)x.draft=r;
    if(!stored.sent)x.pending.set(r.id,r);
    if(r.kind!=='file')x.records.set(r.id,r);
   }
  }catch{x.badLocal=true}
  if(!d.alive){x.db?.close();return}
  notify11(d);
 })();
 x.ready.then(()=>refresh11(d));
 const setup=async()=>{
  if(!d.alive||x.field14||x.loading14)return;
  x.loading14=true;
  try{
   const mod=await import(new URL('move/desk.js?v=10',deskRoot).href);
   if(!d.alive)return;
   flow14=mod;
   x.field14=mod.manager({
    active:()=>d.alive&&desk===d&&!expire(),storage:d.storage.field,owner:d.key,stock:x,root:deskRoot,
    entries:k=>entries11(d,k),get:id=>visible11(d,x.records.get(id)),saved:k=>savedEntries11(d,k),plan:()=>plan11(d),guard:m=>guard11(d,m),siteNames:()=>sites11(d),catalog:catalogue11,key:key11,canonical:item11,
    types:types11,valid:valid11,uid:uid7,refresh:()=>refresh11(d),changed:()=>notify11(d),
    async pack(r){
     const key=await d.key;
     let bytes=await zip11(json7(r));const blocks=[];
     if(bytes.length>16384-28){
      const batch=uid7(),parts=Math.ceil(bytes.length/partSize);
      for(let i=0;i<parts;i++){
       const name=blockId(batch,i);
       blocks.push({id:name,box:await wrap7(key,'blocks',name,bytes.slice(i*partSize,(i+1)*partSize))});
      }
      bytes=json7({long11:{id:batch,parts,size:bytes.length}});
     }
     const box=await wrap7(await d.key,'decisions',r.id,bytes,r.rev);
     return {id:r.id,base:r.rev-1,box,blocks};
    }
   });
   notify11(d);x.field14.sync(true);daily11(d);
   checkGuides15(d);
  }catch{if(d.alive){x.failed14=true;notify11(d)}}
  finally{x.loading14=false}
 };
 x.setup14=setup;setup();
 const back=()=>{if(d.alive){x.netError=!navigator.onLine;notify11(d);if(navigator.onLine)refresh11(d)}};
 const vis=()=>{if(!document.hidden&&d.alive&&!expire()&&navigator.onLine)refresh11(d)};
 const watch=setInterval(()=>{
  if(!d.alive||document.hidden||expire()||!navigator.onLine)return;
  if(x.netError)refresh11(d);
  else if(x.pending.size)flush11(d);
  else if(!x.backupError||Date.now()-(x.backupFailure||0)>300000)daily11(d);
 },14000);
 window.addEventListener('online',back);window.addEventListener('offline',back);
 document.addEventListener('visibilitychange',vis);
 x.stop=()=>{
  x.field14?.stop();clearInterval(watch);clearTimeout(x.timer);
  window.removeEventListener('online',back);window.removeEventListener('offline',back);document.removeEventListener('visibilitychange',vis);
  x.chain.finally(()=>x.db?.close());
 };
}
async function refresh11(d){
 const x=d.stock11;
 await x.ready;
 if(!d.alive||!navigator.onLine||x.reading)return;
 x.reading=true;
 try{
  const rows=await d.storage.list('decisions',prefix11);
  const decoded=await Promise.all(rows.filter(y=>y.id.startsWith(prefix11)).map(y=>{
   const cached=x.records.get(y.id);
   return cached&&cached.rev===y.rev&&!x.pending.has(y.id)?cached:read11(d,y);
  }));
  if(!d.alive)return;
  for(const r of decoded){
   const old=x.records.get(r.id);
   if(!x.pending.has(r.id)&&(!old||old.rev<=r.rev))x.records.set(r.id,r);
   else if(x.pending.has(r.id)&&['count','move'].includes(r.kind)&&(x.prior.get(r.id)?.rev||0)<=r.rev)x.prior.set(r.id,visible11(d,r));
  }
  syncCycle11(d);
  await indexPlants7(d);
  if(!d.alive)return;
  x.loaded=true;x.netError=false;x.lastSync=new Date().toISOString();
 }catch(e){
  if(!d.alive)return;
  if(e?.code==='permission-denied'||e?.code==='unauthenticated'){lock(denied);return}
  x.netError=true;
 }finally{x.reading=false;notify11(d)}
 if(d.alive){
  if(!x.field14)x.setup14?.();
  else if(!x.netError)x.field14.sync(true);
  flush11(d);daily11(d);
  checkGuides15(d);
 }
}
const isDraft11=r=>r.kind==='draft'||r.kind==='paperEntry';
function queue11(d,record){
 const x=d.stock11;
 const r={...record,rev:record.rev||0,token:uid7(),updated:new Date().toISOString()};
 x.writing++;status11(d);
 const job=x.chain.then(async()=>{
  await x.ready;
  const current=r.kind==='draft',key=current?'current':r.id;
  if(current&&x.draft?.id===r.id)r.rev=x.draft.rev||0;
  if(current&&x.draft)r.parent=x.draft.token;
  if(r.kind==='paperEntry'){
   const last=x.records.get(r.id);
   if(last&&(last.token===r.parent||last.writer===r.writer)){
    r.rev=last.rev||0;r.parent=last.token;
   }
  }
  if(!x.db)throw Error('local');
  const box=await wrap7(await d.key,'local11',r.token,json7(r));
  await x.db.put(key,{box,token:r.token,current});
  if(current)x.draft=r;
  if(!x.pending.has(r.id)&&x.records.has(r.id)&&['move','count'].includes(r.kind))x.prior.set(r.id,visible11(d,x.records.get(r.id)));
  x.pending.set(r.id,r);
  if(r.kind!=='file')x.records.set(r.id,r);
  x.failedLocal=false;
  return r;
 });
 x.chain=job.catch(()=>{x.failedLocal=true});
 return job.finally(()=>{
  x.writing--;notify11(d,!isDraft11(r));
  if(!d.alive)return;
  if(isDraft11(r)){clearTimeout(x.timer);x.timer=setTimeout(()=>flush11(d),1800)}
  else flush11(d);
 });
}
async function sendFile11(d,r){
 // Same encrypted bytes and stable object IDs on every retry. A lost response
 // can be reconciled by checking the existing file manifest.
 const {file,parts}=r;
 if(r.retried){
  const files=await load7(d,'files');
  if(files.some(f=>f.id===r.id)){d.files=files;return}
 }
 r.retried=true;
 const batch=[];
 for(let i=0;i<parts.length;i++){
  const id=blockId(r.id,i);
  batch.push({kind:'blocks',id,box:await wrap7(await d.key,'blocks',id,raw(parts[i]))});
 }
 batch.push({kind:'files',id:r.id,box:await wrap7(await d.key,'files',r.id,json7(file))});
 if(!d.alive)throw Error('lock');
 try{await d.storage.write(batch)}
 catch(e){
  if(e.code!=='permission-denied')throw e;
  if(!(await load7(d,'files')).some(f=>f.id===r.id))throw e;
 }
 d.files=[{...file,id:r.id,rev:1},...d.files.filter(f=>f.id!==r.id)];
}
async function flush11(d){
 const x=d.stock11;
 if(!d.alive||!navigator.onLine)return;
 if(x.syncing)return x.syncing;
 x.syncing=(async()=>{
  await x.ready;
  for(;;){
   if(!d.alive||!navigator.onLine||expire())break;
   const r=[...x.pending.values()].filter(r=>!r.conflict).sort((a,b)=>isDraft11(a)-isDraft11(b))[0];
   if(!r)break;
   let saved;
   try{
    if(r.kind==='file'){await sendFile11(d,r);saved={rev:1}}
    else{
     const latest=x.records.get(r.id);
     const base=Math.max(r.rev||0,latest?.token===r.token?latest.rev||0:0);
     try{saved=await write11(d,r,base)}
     catch(e){
      if(e.message!=='conflict')throw e;
      const row=(await d.storage.list('decisions',r.id)).find(a=>a.id===r.id);
      if(!row)throw e;
      const remote=await read11(d,row);
      if(remote.token===r.token)saved=remote;
      else if(isDraft11(r)&&(remote.token===r.parent||remote.writer===r.writer&&remote.updated<r.updated)){
       saved=await write11(d,r,remote.rev);
      }else{
       if(x.pending.get(r.id)?.token===r.token){
        r.conflict=true;r.remote=remote;x.prior.set(r.id,remote);
        x.records.set(r.id,remote);
       }
       continue;
      }
     }
    }
    await x.db.ack(r.kind==='draft'?'current':r.id,r.token,saved.rev);
    const pending=x.pending.get(r.id);
    if(pending?.token===r.token){
     x.pending.delete(r.id);x.prior.delete(r.id);
     if(r.kind!=='file')x.records.set(r.id,saved);x.lastSync=new Date().toISOString();
     if(['move','count'].includes(r.kind))x.field14?.mark();
     if(r.kind==='draft')x.draft=saved;
    }else if(pending)pending.rev=saved.rev;
    x.netError=false;
   }catch(e){
    if(d.alive&&['permission-denied','unauthenticated'].includes(e.code)){lock(denied);return}
    x.netError=true;break;
   }
  }
 })().finally(()=>{x.syncing=null;notify11(d);x.field14?.publishIfDirty()});
 status11(d);return x.syncing;
}
function draft11(d,form){
 const x=d.stock11;
 if(!x.draftId)x.draftId=x.draft?.id||prefix11+'d_'+uid7();
 if(!x.writer)x.writer=uid7();
 const obj=JSON.parse(JSON.stringify(form));
 queue11(d,{id:x.draftId,kind:'draft',writer:x.writer,form:obj}).catch(()=>{});
}
function fileJob11(file,opts,bytes){
 const parts=[];
 for(let i=0;i<bytes.length;i+=partSize){
  const end=Math.min(bytes.length,i+partSize);
  let str='';
  for(let j=i;j<end;j+=8192)str+=String.fromCharCode(...bytes.subarray(j,Math.min(j+8192,end)));
  parts.push(btoa(str));
 }
 return {kind:'file',id:uid7(),parts,file:{...opts,name:safeName7(file.name),size:file.size,parts:parts.length,created:new Date().toISOString()}};
}

function entry11(ctx,opt){
 const h=esc7,type=opt.type,growing=type==='growth',repot=type==='repot',change=growing||repot,transfer=type==='transfer';
 const siteField=(field,title,value='')=>`<label>${title}<input name="${field}" list="entry11-sites" maxlength="80" placeholder="اختر أو اكتب الموقع" value="${h(value)}"></label>`;
 const dialog=modal7(ctx,opt.title,`<form autocomplete="off" novalidate>
  <fieldset>
   <div class="en11-places">${siteField('site',transfer?'من موقع':'الموقع',opt.site||'')}${transfer?siteField('toSite','إلى موقع'):''}</div>
   <datalist id="entry11-sites">${Array.from(new Set(opt.sites||[])).filter(Boolean).map(s=>'<option value="'+h(s)+'"></option>').join('')}</datalist>
   <div>
    <label for="entry11-plant">الصنف</label>
    <div class="en11-find">${glyph('SearchCheck')}<input name="plant" id="entry11-plant" type="text" enterkeyhint="search" placeholder="اسم الشتلة أو الباركود" maxlength="128" spellcheck="false" autocapitalize="off"><button type="button" data-en-clear aria-label="تغيير الصنف" hidden>×</button></div>
    <div class="en11-chips en11-names" data-en-list></div>
   </div>
   <div data-en-from hidden></div>
   <div data-en-dest hidden></div>
   <div class="en11-pair" data-after-plant>
    <label><span data-qty-title>العدد</span><input name="qty" type="text" inputmode="numeric" dir="ltr" enterkeyhint="done" pattern="[0-9]+" placeholder="—"></label>
    <label>التاريخ<input type="date" name="date" dir="ltr" max="${h(opt.today)}" value="${h(opt.today)}"></label>
   </div>
   <div class="en11-places" data-after-plant><label>الحوض<input name="plot" maxlength="34" value="${h(opt.plot||'')}" placeholder="عند وجود أحواض"></label>${transfer?'<label>إلى حوض<input name="toPlot" maxlength="34"></label>':''}</div>
   ${['issue','loss','adjustUp','adjustDown'].includes(type)?'<label>السبب<input name="note" maxlength="160" required></label>':`<details class="en11-note"><summary>ملاحظة <small>اختياري</small></summary><input aria-label="ملاحظة" name="note" maxlength="160"></details>`}
  </fieldset>
  <div class="en11-bottom"><div role="alert"></div>
   <button type="submit" class="d7-primary">${glyph('Check')}<span>اعتماد الحركة</span></button>
  </div>
 </form>`,'entry11');
 const q=sel=>dialog.querySelector(sel),form=q('form'),f=n=>form.elements.namedItem(n);
 const alert=q('[role=alert]'),search=f('plant'),suggest=q('[data-en-list]'),from=q('[data-en-from]'),dest=q('[data-en-dest]'),clear=q('[data-en-clear]'),save=q('[type=submit]'),close=q('.d7-close');
 const photos=[];let processing=0;
 if(flow14)q('fieldset').append(flow14.choosePhotos(photos,flow14.photoAr,()=>{},n=>{processing+=n;save.disabled=!!processing||locked}));
 const showFields=on=>{
  for(const e of form.querySelectorAll('[data-after-plant],.m-photo,.en11-note'))e.hidden=!on;
  f('note').closest('label,details').hidden=!on;
  save.hidden=!on;
 };
 const text=v=>clean11(v),norm=v=>text(v).toLowerCase().replace(/[أآإٱ]/g,'ا').replace(/[ًٌٍَُِّْـ]/g,'').replace(/\s+/g,' ');
 const allowed=r=>r&&r.name&&(!change||(!U.area(r)&&!turf7(r.name)));
 function setMeasure(surface){
  const el=f('qty');
  if(el.inputMode!==(surface?'decimal':'numeric'))el.value='';
  el.inputMode=surface?'decimal':'numeric';el.maxLength=surface?15:10;
  if(surface)el.removeAttribute('pattern');else el.pattern='[0-9]+';
  q('[data-qty-title]').textContent=surface?'المساحة (م²)':'العدد';
 }
 const items=(opt.items||[]).filter(allowed);
 const names=[...new Set(items.map(r=>r.name))],limits={pot:34,height:10,diameter:10};
 const make=item11;
 let name='',item=null,toItem=null,grades=[],destGrades=[],locked=false,matches=[],count=8;
 const byGrade=list=>[...new Map([...list].reverse().map(r=>[key11(r),r])).values()].reverse();
 const prompt=(msg,el)=>{alert.textContent=msg;if(el)el.focus()};
 const customName=()=>!turf7(search.value)&&text(search.value).length<=42&&text(search.value)&&!names.some(n=>norm(n)===norm(search.value));
 function found(){
  showFields(false);
  const term=norm(search.value),code=text(search.value);
  clear.hidden=!search.value;
  const codes=code?items.filter(r=>r.barcode&&text(r.barcode)===code):[];
  const exact=byGrade(codes);
  if(exact.length===1&&!items.some(r=>r.barcode&&text(r.barcode)!==code&&text(r.barcode).startsWith(code))&&!names.some(n=>norm(n).startsWith(term))){select(exact[0].name,exact[0]);return}
  matches=names.filter(n=>!term||norm(n).includes(term)||(turf7(n)&&U.turfPlant.aliases.some(a=>norm(a).includes(term)))||codes.some(r=>r.name===n));
  if(term)matches.sort((a,b)=>Number(norm(b)===term)-Number(norm(a)===term)||Number(norm(b).startsWith(term))-Number(norm(a).startsWith(term)));
  suggest.hidden=false;
  suggest.innerHTML=matches.slice(0,count).map((n,i)=>`<button type="button" data-en-name="${i}">${turf7(n)?U.icon(U.areaUnit):''}${h(n)}</button>`).join('')+
   (matches.length>count?'<button type="button" class="en11-other" data-en-more>المزيد</button>':'')+
   (customName()?`<button type="button" class="en11-other" data-en-add>+ إضافة «${h(text(search.value))}»</button>`:'')+
   (!matches.length&&!customName()?'<span class="en11-muted">تحقق من الاسم أو الباركود.</span>':'');
 }
 const title=which=>which==='to'?(repot?'الوعاء الجديد':'المقاس الجديد'):repot?'الوعاء الحالي':growing?'المقاس السابق':'المقاس';
 const group=which=>which==='from'?from:dest;
 function choices(which,list,value){
  const host=group(which),key=which==='from'?'size':'to';
  host.hidden=false;
  host.innerHTML=`<div class="en11-head">${title(which)}</div><div class="en11-chips en11-sizes" role="group" aria-label="${title(which)}">${list.map((r,i)=>`<button type="button" data-en-${key}="${i}" aria-pressed="${!!value&&key11(value)===key11(r)}">${U.icon(r.pot)}${h(label11(r)||'دون مقاس')}</button>`).join('')}<button class="en11-other" type="button" data-en-other="${which}" aria-pressed="false">+ ${repot?'وعاء آخر':'مقاس آخر'}</button></div><div class="en11-custom" hidden></div>`;
  if(!list.length)edit(which);
  else if(value)compact(host);
 }
 function compact(host){
  const box=host.querySelector('.en11-sizes');
  box.classList.add('en11-compact');
  box.insertAdjacentHTML('beforeend','<button type="button" data-en-expand>تغيير</button>');
  box.scrollTop=0;
 }
 function target(){
  toItem=null;dest.hidden=true;dest.replaceChildren();
  if(!change||!item)return;
  destGrades=grades.filter(r=>key11(r)!==key11(item)&&!valid11({type,site:text(f('site').value)||'موقع',toSite:'',item,toItem:r,qty:1,date:opt.today,note:''},opt.today));
  choices('to',destGrades,null);
 }
 function select(n,record){
  showFields(true);
  name=n;
  grades=byGrade(items.filter(r=>r.name===name));
  if(record&&!grades.some(r=>key11(r)===key11(record)))grades.unshift(record);
  item=record?make(record):grades.length===1?make(grades[0]):null;
  suggest.hidden=true;clear.hidden=false;search.value=n;search.readOnly=true;
  setMeasure(U.area(item));
  if(U.area(item)){
   from.hidden=false;from.innerHTML=U.icon(U.areaUnit)+' م²';dest.hidden=true;toItem=null;return;
  }
  choices('from',grades,item);
  target();
 }
 const fieldName=(which,k)=>which==='from'?k:'to'+k[0].toUpperCase()+k.slice(1);
 function edit(which){
  const host=group(which),panel=host.querySelector('.en11-custom'),to=which==='to';
  host.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',String(b.hasAttribute('data-en-other'))));
  const fields=to&&repot?['pot']:['pot','diameter','height'];
  const labels={pot:'الوعاء',diameter:'قطر الساق (بوصة)',height:'الارتفاع الكلي (سم)'};
  panel.hidden=false;
  panel.innerHTML=fields.map(k=>{
   const initial=to&&!repot?item[k]:'',all=[...new Set([...(opt.choices?.[k]||[]),...grades.map(r=>r[k]),initial])].filter(v=>v&&!/²|متر مربع/.test(v));
   const input=fieldName(which,k);
   return `<div><label for="en11-${input}">${labels[k]}</label><select id="en11-${input}" name="${input}" dir="${k==='pot'?'rtl':'ltr'}"><option value="">—</option>${all.map(v=>`<option value="${h(v)}"${v===initial?' selected':''}>${h(U.productionCode(v)?'كيس إنتاج '+v:v)}</option>`).join('')}<option value="_">أخرى</option></select><input hidden data-en-free="${input}" aria-label="${labels[k]} مخصص" dir="auto" maxlength="${limits[k]}" placeholder="اكتب هنا"></div>`;
  }).join('');
  if(to)toItem=null;
  else {item=null;toItem=null;dest.hidden=true;dest.replaceChildren()}
 }
 function custom(which){
  const host=group(which),read=k=>{
   const el=f(fieldName(which,k));if(!el)return '';
   const v=el.value==='_'?text(host.querySelector('[data-en-free="'+el.name+'"]').value):el.value;
   return v.replace(/٫/g,'.').replace(/(\d)\s*(?:الى|إلى|[-–])\s*(\d)/g,'$1–$2');
  };
  const r=which==='to'&&repot?{...item,pot:read('pot'),barcode:''}:{name,pot:read('pot'),diameter:read('diameter'),height:read('height'),barcode:''};
  if(!r.pot&&!r.diameter&&!r.height)return null;
  const match=grades.find(g=>key11(r)===key11(g));
  return match?make(match):r;
 }
 function choose(which,i){
  const host=group(which),key=which==='from'?'size':'to';
  host.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed',String(b.getAttribute('data-en-'+key)===i)));
  const panel=host.querySelector('.en11-custom');panel.hidden=true;panel.replaceChildren();
  compact(host);
  if(which==='from'){item=make(grades[+i]);target()}
  else toItem=make(destGrades[+i]);
 }
 function reset(){
  name='';item=toItem=null;count=8;setMeasure(false);
  from.replaceChildren();dest.replaceChildren();from.hidden=dest.hidden=true;
  search.readOnly=false;search.value='';found();search.focus();
 }
 form.onclick=e=>{
  const b=e.target.closest('button');if(!b||locked||b.type==='submit')return;
  alert.textContent='';
  const d=b.dataset;
  if(d.enClear!=null)reset();
  if(d.enMore!=null){count+=24;found()}
  if(d.enName!=null)select(matches[+d.enName]);
  if(d.enAdd!=null&&customName())select(text(search.value));
  if(d.enExpand!=null||b.closest('.en11-compact')){
   const box=b.closest('.en11-compact');
   box.classList.remove('en11-compact');
   box.querySelector('[data-en-expand]').remove();
   box.querySelector('[aria-pressed=true]').focus({preventScroll:true});
   return;
  }
  if(d.enSize!=null)choose('from',d.enSize);
  if(d.enTo!=null)choose('to',d.enTo);
  if(d.enOther)edit(d.enOther);
 };
 form.oninput=e=>{
  const el=e.target;
  if(locked)return;
  alert.textContent='';
  if(el===search){count=8;found();return}
  if(el===f('qty')||el.dataset.enFree||el.name==='site'||el.name==='toSite'){
   const val=barDigits7(el.value).replace(/٫/g,'.');
   if(val!==el.value){const pos=el.selectionStart;el.value=val;el.setSelectionRange(pos,pos)}
  }
  if(el.dataset.enFree){
   if(dest.contains(el))toItem=custom('to');else {item=custom('from');target()}
  }
 };
 form.onchange=e=>{
  const el=e.target;if(locked||el.tagName!=='SELECT')return;
  const free=el.parentElement.querySelector('input');
  free.hidden=el.value!=='_';if(!free.hidden)free.focus();
  if(dest.contains(el))toItem=custom('to');else {item=custom('from');target()}
 };
 search.onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing||locked)return;
  e.preventDefault();
  if(search.readOnly)return;
  const exact=byGrade(items.filter(r=>r.barcode&&text(r.barcode)===text(search.value)));
  if(exact.length===1){select(exact[0].name,exact[0]);return}
  if(matches.length===1||matches.length&&norm(matches[0])===norm(search.value))select(matches[0]);
  else suggest.querySelector('button')?.focus();
 };
 dialog.oncancel=e=>{if(locked)e.preventDefault()};
 form.onsubmit=async e=>{
  e.preventDefault();if(locked||processing||!dialog.open||!ctx.active())return;
  const site=text(f('site').value),toSite=transfer?text(f('toSite').value):'',date=f('date').value,amount=text(f('qty').value);
  const pick=host=>host.querySelector('.en11-custom:not([hidden]) select')||host.querySelector('button');
  if(!site)return prompt('حدد الموقع.',f('site'));
  if(transfer&&!toSite)return prompt('حدد موقع الوصول.',f('toSite'));
  if(!name)return prompt('اختر الصنف.',search);
  if(!item)return prompt('اختر المقاس.',pick(from));
  if(change&&!toItem)return prompt(repot?'اختر الوعاء الجديد.':'اختر المقاس الجديد.',pick(dest));
  for(const el of form.querySelectorAll('[data-en-free]:not([hidden])')){
   if(!text(el.value))return prompt('اكتب المقاس أو اختره من القائمة.',el);
  }
  if(!U.validQty(amount,U.area(item))||Number(amount)<=0)return prompt(U.area(item)?'أدخل المساحة بالمتر المربع أكبر من صفر.':'أدخل عددا صحيحا أكبر من صفر.',f('qty'));
  if(!date||date>opt.today)return prompt('اختر تاريخا حتى اليوم.',f('date'));
  if((U.area(item)&&!item.area&&!item.spec)||U.area(toItem)||U.invalidProduction(item.pot)||U.invalidProduction(toItem?.pot))return prompt('راجع وحدة الصنف ومقاس الوعاء.');
  const move={type,site,toSite,item,toItem,photos,qty:Number(amount),date,note:f('note').value.trim(),
   plot:text(f('plot').value),toPlot:transfer?text(f('toPlot').value):'',at:new Date().toISOString(),worker:'المدير'};
  if(transfer&&match11(site)!==match11(toSite)){
   const plan=plan11(ctx.d),source=flow14.placeOf(site,move.plot,plan),dest=flow14.placeOf(toSite,move.toPlot,plan);
   if(source.location!==plan.profile.site||dest.location!==source.location)move.receipts=[];
  }
  const err=valid11(move,opt.today);
  if(err)return prompt(err);
  const textLabel=save.lastElementChild;
  locked=true;q('fieldset').disabled=save.disabled=close.disabled=true;
  alert.textContent='';textLabel.textContent='جار الحفظ…';
  try{await opt.save(move);if(dialog.open)dialog.close()}
  catch(error){
   if(!dialog.open)return;
   locked=false;q('fieldset').disabled=save.disabled=close.disabled=false;
   textLabel.textContent='اعتماد الحركة';prompt(error?.message||'تعذر الحفظ. حاول مجددا.');
  }
 };
 if(allowed(opt.item))select(opt.item.name,opt.item);else found();
 return dialog;
}


function visible11(d,r){return d.stock11.pending.get(r?.id)===r?r:r&&cycle11.visible(d.stock11.records,r)}
const entries11=(d,kind)=>Array.from(d.stock11.records.values()).filter(r=>r.kind===kind).map(r=>visible11(d,r)).filter(Boolean).sort((a,b)=>(b.date||'').localeCompare(a.date||'')||b.updated.localeCompare(a.updated));
const sites11=d=>Array.from(new Set([d.stock11.lastSite,...actual11(d,'count').map(x=>x.site),...actual11(d,'move').flatMap(x=>[x.site,x.toSite]),...data.units.map(u=>u.name)].filter(v=>v&&!flow14?.isTrial(v))));
const icons11={production:'Trees',purchase:'PackageOpen',return:'RotateCcw',issue:'ArrowUpLeft',hold:'Tag',release:'Check',adjustUp:'TrendingUp',adjustDown:'TrendingDown',growth:'Sprout',sale:'Store',loss:'Leaf',transfer:'MapPinned',repot:'Layers3',in:'PackageOpen',diff:'ChartNoAxesCombined'};
const metrics11=[['growth','النمو'],['sale','المباع'],['loss','التالف'],['diff','الفروقات']];
function metricsUI11(d,r,full){
 const x=d.stock11;
 return '<div class="mv11-k">'+metrics11.map(([k,title])=>{
  const diff=k==='diff',unread=!x.loaded||!flow14;
  const n=unread?null:r[k],hint=diff?(unread?'بانتظار الاتصال':(r.matched||r.areas.matched)?(r.missing?'جزئية · غير مقارن '+num(r.missing):'آخر جردين'):(r.pairs?'لا بنود مشتركة':'يلزم جردان')):(k==='growth'?'انتقال لمقاس أكبر':'');
  const value=!hint&&n!=null?'<span dir="rtl">'+num(n)+' <small>شتلة</small></span>':num(n);
  return `<button type="button" data-k11="${k}" ${full?'':'data-tab="12"'}><span>${glyph(icons11[k])}${title}</span><bdi dir="ltr">${value}</bdi>${hint?'<small>'+hint+'</small>':''}${!unread&&(r.areas[k]>0||diff&&r.areas.diff!=null)?'<small class="mv11-area">'+U.icon(U.areaUnit)+' '+U.fmt(r.areas[k])+' م²</small>':''}</button>`;
 }).join('')+'</div>';
}
function report11(d,site='',from=today11().slice(0,8)+'01',to=today11(),trial=false){
 return flow14?.reconcile({moves:savedEntries11(d,'move'),counts:savedEntries11(d,'count'),plan:plan11(d),site,from,to,trial,key:key11,canonical:item11})||{areas:{},rows:[]};
}
function stockBand11(d,site=''){
 const x=d.stock11;
 if(!x.loaded||!x.field14)return '<small>بانتظار مزامنة الأرصدة</small>';
 const s=flow14.totals(x.field14.current(site,today11()));
 const labels=[['الموجود',s.qty],['المحجوز',s.held],['المتاح',s.available],...(s.area!=null?[['المساحة م²',s.area]]:[])];
 return '<button type="button" class="ns-ledger" data-ledger><span><strong>الرصيد الفعلي المعتمد</strong><small>'+esc7(site||'كل المواقع')+' · '+today11()+'</small></span>'+
  (s.qty==null&&s.area==null?'<span>بانتظار جرد معتمد</span>':labels.map(([t,n])=>'<span><small>'+t+'</small><bdi>'+U.fmt(n)+'</bdi></span>').join(''))+
  (s.review.length?'<span class="ns-issue">للمراجعة · '+num(s.review.length)+' خارج الإجمالي</span>':'')+
  '<span>تفاصيل الرصيد ←</span></button>';
}
function goBalance11(d,site='',name='',traceKey='',trial=false){
 d.stockFocus={site,name,traceKey,trial};switchPage(12);
}
function badge11(){
 if(!desk)return '';
 return `<section class="panel mv11-band" id="stockPulse11"><div class="mv11-line"><button class="mv11-link" data-tab="12">حركة المخزون ${ic('arr')}</button><button class="mv11-link" data-tab="2">${ic('globe')} ذكاء السوق</button>${networkBar11()}</div><div class="mv11-kbox"></div></section>`;
}
function band11(){
 const d=desk,el=$('#stockPulse11 .mv11-kbox');if(!d||!el)return;
 el.onclick=e=>{if(e.target.closest('[data-ledger]'))return goBalance11(d);const b=e.target.closest('[data-k11]');if(b)d.focusMetric=b.dataset.k11};
 const draw=()=>{if(d.alive&&el.isConnected){
  const balance=stockBand11(d),metrics=metricsUI11(d,report11(d),false);
  if(!el.querySelector('.ns-count-breakdown'))el.innerHTML='<div class="ns-count-total"></div><details id="nsCounts" class="ns-count-breakdown"><summary>تفاصيل الحركة هذا الشهر '+ic('down')+'</summary><div></div></details>';
  el.querySelector('.ns-count-total').innerHTML=balance;
  el.querySelector('.ns-count-breakdown>div').innerHTML=metrics;
  status11(d);
 }};
 d.refresh11=draw;draw();
}
function catalogue11(){
 const {sourceSheets,cm,potName,grade}=countSources9();
 const allStock=data.stock.sheets.flatMap(w=>w.rows);
 const byNumber=(x,y)=>parseFloat(x)-parseFloat(y)||x.length-y.length;
 const unique=arr=>[...new Set(arr.filter(Boolean))];
 const primary=sourceSheets.flatMap(w=>w.rows);
 const pots=unique(allStock.filter(r=>typeof r.pot==='number').map(r=>String(r.pot))).sort(byNumber).map(potName);
 const bags=unique(allStock.filter(r=>/كيس/.test(r.pot)&&/لتر/.test(r.pot)).map(r=>potName(r.pot))).sort((a,b)=>Number(a.match(/\d+/)[0])-Number(b.match(/\d+/)[0]));
 const primaryPot=unique(primary.map(r=>potName(r.pot))).filter(v=>!v.includes('²'));
 const mainGrades=unique(primary.map(r=>grade(r.size))).sort(byNumber);
 const diameters=unique([...mainGrades,...allStock.filter(r=>/^\d+(\.\d+)?\s*بوصة$/.test(r.size)).map(r=>grade(r.size))]).sort(byNumber);
 const heights=unique([...primary.map(r=>cm(r.height)),...allStock.filter(r=>/^\d+(\.\d+)?\s*(?:سم|متر)$/.test(r.height)).map(r=>cm(r.height))]).sort(byNumber);
 const choices={pot:unique([...primaryPot,...pots,...bags,...U.production,U.areaUnit]),diameter:diameters,height:heights,
 stage:['قيد النمو / Growing on','يحتاج وعاء أكبر / Pot up','جاهز للبيع / Sale ready']};

 const items=primary.map(r=>item11({name:r.name,pot:U.isTurf(r.name)?U.areaUnit:potName(r.pot),diameter:grade(r.size),height:cm(r.height),barcode:r.barcode})).filter(isPlant11);
 if(!items.some(r=>U.isTurf(r.name)))items.push(item11({name:U.turf,pot:U.areaUnit}));
 const directory=plants7(),visible=directory.rows(items);
 if(desk)for(const name of photoService7(desk).listedNames()){
  if(!visible.some(r=>r.name===name))visible.push(item11({name,pot:turf7(name)?U.areaUnit:''}));
 }
 return {items:visible,directory,choices:{...choices,pot:choices.pot.filter(v=>v!=='م² / m²')}};
}
async function barCatalogue11(d){
 const out=[];
 for(const w of data.stock.sheets.slice(0,2)){
  const digest=await crypto.subtle.digest('SHA-256',json7(['stock-v1',w.name]));
  const prefix='z_'+Array.from(new Uint8Array(digest).slice(0,16),c=>c.toString(16).padStart(2,'0')).join('')+'_';
  const bars=await d.storage.list('decisions',prefix);
  if(!d.alive)return;
  for(const b of bars){
   const info=data7(await open7(await d.key,'barcode',b.id,b.box,b.rev));
   const r=w.rows.find(e=>e.qtyCell===info.cell);
   if(r&&info.sheet===w.name&&JSON.stringify(barLabel7(r))===JSON.stringify(info.entry))out.push([r,info.barcode]);
  }
 }
 if(!d.alive)return;
 for(const [r,code] of out)r.barcode=code||'';
}
function showForm11(d,c,copy){
 const model=d.form9,current=model?.s||visible11(d,d.stock11.draft)?.form;
 if(current?.rows.some(r=>r.qty||r.name||r.barcode)&&!confirm('فتح الورقة مكان النموذج الحالي؟ تأكد من حفظ ما تحتاجه.'))return;
 const {site,location,bed,counted,checked,date,rows,source,english}=c;
 const group=rows.map(r=>({...r,...(copy?{sourceCell:undefined,sourceLabel:undefined,importRef:undefined,importInfo:undefined,importName:undefined}:{}),qty:copy?'':String(r.qty??''),stage:copy?'':r.stage||'',notes:copy?'':r.notes||'',folded:true}));
 if(copy){
  for(const r of group){delete r.line;delete r.paperCode}
  const keys=new Set(group.map(key11));
  for(const m of (flow14?.legs(actual11(d,'move'))||[])){
   if(m.void||!(flow14?flow14.after(m,c):m.date>date))continue;
   for(const {item:it,delta} of flow14.affects(m,site,plan11(d))){
    if(delta>0&&!keys.has(key11(it))){
     keys.add(key11(it));group.push({...item11(it),qty:'',notes:'',stage:'',folded:true});
    }
   }
  }
 }
 const s={site:location||site||'',bed:bed||'',waiting:!bed&&!copy,counted:copy?'':counted||'',checked:copy?'':checked||'',date:copy?today11():date||'',rows:group,source:source||'',english:english||''};
 d.paper9=null;d.form9={s,last:'',saving:false};
 draft11(d,s);switchPage(11);
}
function confirmVoid11(ctx,r){
 const {d}=ctx;
 const isMove=r.kind==='move',h=esc7;
 const modal=modal7(ctx,isMove?'إلغاء الحركة':'إلغاء اعتماد الجرد',
  `<div class="mv11-confirm"><b>${h(r.site)} · ${h(r.date)}</b><p>${isMove?h(types11[r.type]+' · '+r.item.name+' · '+label11(r.item)+' · '+qty11(r.item,r.qty)):'يلغى جرد هذا الموقع لهذا اليوم بكامل بنوده. يعاد حساب الأرصدة من الجرد السابق.'}</p>
  <p>يبقى السجل محفوظا بعلامة «ملغى».</p><span role="alert"></span><button class="d7-primary">تأكيد الإلغاء</button></div>`);
 const ok=modal.querySelector('.d7-primary');
 ok.onclick=async()=>{
  if(ok.disabled)return;
  ok.disabled=true;
  try{
   if(r.kind==='move'||r.kind==='count'){
    if(!navigator.onLine||d.stock11.reading)throw Error();
    await refresh11(d);
    if(!ctx.active()||d.stock11.netError||[...d.stock11.pending.values()].some(x=>['count','move'].includes(x.kind)))throw Error();
    const mod=await import(new URL('farm-plan.js?v=7',deskRoot).href);
    const issue=mod.cancellationError(farmState11(d),farmIO11(),r);
    if(issue){modal.querySelector('[role=alert]').textContent=issue;ok.disabled=false;return}
   }
   if(!ctx.active()||d.stock11.pending.has(r.id)||visible11(d,d.stock11.records.get(r.id))?.token!==r.token)throw Error();
   await queue11(d,{...r,void:true});modal.close();
  }catch{modal.querySelector('[role=alert]').textContent='تحقق من المزامنة ثم أعد المحاولة.';ok.disabled=false}
 };
}
async function movement11(ctx){
 const {d,active,container}=ctx,x=d.stock11,h=esc7;
 await x.ready;if(!active())return;
 const today=today11(),first=today.slice(0,8)+'01';
 const focus=d.stockFocus;d.stockFocus=null;
 let selected=focus?.site||'',from=first,to=today,mode=focus?.mode==='sheets'?'sheets':d.focusMetric?'recent':'balance',filter='',find=match11(focus?.name||''),showChanges=true,limit=20,flash='',trial=!!focus?.trial,traceKey=focus?.traceKey;
 const records=(k,saved=false)=>(saved?savedEntries11(d,k):entries11(d,k)).filter(r=>flow14&&flow14.isTrial(r.form||r)===trial);
 const allowed=c=>c.rows.filter(r=>(flow14.isTrial(c)||flow14.isTrial(r))===trial&&flow14.inScope(c.site,selected,r.plot,plan11(d),c));

 const el=document.createElement('div');el.className='mv11';
 container.replaceChildren(el);
 el.innerHTML=`<section class="panel m14-links">
   <div class="mv11-line"><h2>حركة المخزون</h2>${networkBar11()}</div>
   <div class="ns-switch" role="group" aria-label="نوع البيانات"><button data-scope11="actual">فعلي</button><button data-scope11="trial">تجريبي سابق</button><small id="trial11"></small></div>
   <div id="links14">جار التحميل…</div>
   <div id="flash11" role="status"></div><div id="conflict11"></div></section>
  <section id="ship14" class="panel" hidden></section>
  <section class="panel mv11-list">
   <div class="mv11-tabs">${[['recent','السجل'],['balance','الأرصدة'],['diff','الفروقات'],['sheets','الجرد']].map(([k,t])=>'<button data-mode11="'+k+'">'+t+'</button>').join('')}</div>
   <details class="m14-filters"><summary>بحث وتصفية</summary>
   <div class="mv11-filter"><select id="site11" aria-label="تصفية الموقع"></select>
   <select id="range11" aria-label="الفترة"><option value="month">هذا الشهر</option><option value="day">اليوم</option><option value="prev">الشهر الماضي</option><option value="all">كل الفترات</option><option value="custom">فترة محددة</option></select></div>
   <div id="custom11" hidden><label>من<input type="date" max="${today}" value="${first}" id="start11"></label><label>إلى<input type="date" max="${today}" value="${today}" id="end11"></label></div>
   <div class="mv11-filter"><input type="search" id="find11" placeholder="بحث بالصنف أو الموقع" aria-label="بحث في الحركات">
   <select id="kind11" aria-label="نوع الحركة"><option value="">كل الحركات</option>${Object.entries(types11).map(([k,t])=>'<option value="'+k+'">'+t+'</option>').join('')}<option value="void">الملغاة</option></select>
   <select id="diff11" aria-label="بنود المقارنة" hidden><option value="changes">للمراجعة</option><option value="all">جميع البنود</option></select></div>
   </details>
   <div id="insights14" hidden></div>
   <div id="results11"></div>
   <details class="m14-filters" id="more14"><summary>مؤشرات الحركة</summary><div id="metrics11"></div></details>
  </section>`;
 const q=s=>el.querySelector(s),result=q('#results11');
 q('#find11').value=focus?.name||'';
 if(selected||find)q('.m14-filters').open=true;
 const stamp=r=>h(r.site)+' · <bdi dir="ltr">'+h(r.date)+'</bdi>';
 const statusTag=r=>r.void?'ملغى':x.pending.has(r.id)?'بانتظار الرفع':r.receipts?(flow14?.openQty(r)>0?'قيد النقل':'مستلم'):'';
 const act=(k,t,id)=>trial&&['repeat','copy','void','draft'].includes(k)?'':`<button class="d7-text" data-do11="${k}" data-r11="${h(id)}">${t}</button>`;
 const match=(...terms)=>!find||match11(terms.join(' ')).includes(find);
 const empty=t=>'<div class="mv11-empty">'+t+'</div>';
 const more=n=>n>limit?'<button class="d7-text" data-more11>عرض المزيد · '+num(n-limit)+'</button>':'';
 function rowMove(r){
  const path=r.toItem?label11(r.item)+' ← '+label11(r.toItem):label11(r.item);
  return `<details class="mv11-event"><summary><i data-tone="${r.type}">${glyph(icons11[r.type])}</i><span><strong>${h(types11[r.type])} · ${h(r.item.name)}</strong><small>${U.icon(r.item.pot)}${h(path)}</small><small>${stamp(r)}${r.plot?' · حوض '+h(r.plot):''}${r.toSite?' ← '+h(r.toSite):''}${r.toPlot?' · حوض '+h(r.toPlot):''}</small>${r.worker?'<small>'+h(r.worker)+' · '+h(flow14?.clock(r.at)||'')+'</small>':''}</span><span><bdi>${qty11(r.item,r.qty)}</bdi><small>${statusTag(r)}</small></span>${ic('down')}</summary>
  <div class="mv11-detail">${r.photos?.length||r.photoIds?.length||r.receipts?.some(v=>v.photoIds?.length||v.photos?.length)?'<button class="d7-text" data-flow14="photos" data-id="'+h(r.id)+'">عرض الصور</button>':''}${r.original?'<small>عدله المشرف · الكمية الأصلية '+qty11(r.item,r.original.qty)+'</small>':''}${r.note?'<span>'+h(r.note)+'</span>':''}${(r.receipts||[]).map(a=>'<span>استلم '+h(a.worker)+' · '+qty11(r.item,a.qty)+' · '+h(a.date)+' · '+h(a.plot)+' '+h(a.note)+'</span>').join('')}${act('repeat','حركة مماثلة',r.id)}${!r.void&&!x.pending.has(r.id)?act('void','إلغاء الحركة',r.id):''}</div></details>`;
 }
 const parts={...types11,incoming:'إضافة',received:'نقل وارد',sent:'نقل صادر',growthOut:'نمو خارج المقاس',growthIn:'نمو داخل المقاس',repotIn:'تغيير وعاء وارد',repotOut:'تغيير وعاء صادر',loss:'تالف',sale:'مباع'};
 function compareRow(r){
  const delta=r.delta;
  return `<details class="mv11-event"><summary><span><strong>${h(r.item.name)}</strong><small>${h(label11(r.item))} · ${h(r.site)}</small></span>
    <span class="diff${delta==null?'Missing':delta===0?'Same':delta>0?'Plus':'Minus'}"><bdi dir="ltr">${delta==null?'غير مقارن':(delta>0?'+':'')+qty11(r.item,delta)}</bdi></span>${ic('down')}</summary>
    <div class="mv11-period"><bdi dir="ltr">${h(r.start)}</bdi> إلى <bdi dir="ltr">${h(r.end)}</bdi></div>
    <div class="mv11-balance">${[['السابق',r.opening],['وارد',r.plus],['صادر',r.minus],['المتوقع',r.expected],['الفعلي',r.actual]].map(([s,n])=>'<div><small>'+s+'</small><bdi>'+qty11(r.item,n)+'</bdi></div>').join('')}</div><div class="mv11-detail">${Object.entries(r.parts).map(([k,n])=>'<span>'+parts[k]+' <bdi>'+qty11(r.item,n)+'</bdi></span>').join('')}
    ${delta==null?'<span>الكمية غير مسجلة في '+(r.opening==null&&r.actual==null?'الجردين':r.opening==null?'الجرد السابق':'الجرد الأخير')+'.</span>':''}</div></details>`;
 }
 function bagSummary(rows){
  const {bags}=U.totals(rows);
  return U.production.filter(k=>bags[k]).map(k=>'<small>'+U.icon(k)+' <bdi dir="ltr">'+k+' · '+num(bags[k])+'</bdi></small>').join('');
 }
 function drawList(r){
  q('#insights14').hidden=mode!=='balance';
  q('#more14').hidden=mode!=='recent';
  const recent=mode==='recent',diff=mode==='diff';
  q('#kind11').hidden=!recent;q('#diff11').hidden=!diff;
  q('#find11').placeholder=mode==='sheets'?'بحث بالموقع':'بحث بالصنف أو الموقع';
  el.querySelectorAll('[data-mode11]').forEach(b=>b.setAttribute('aria-pressed',String(mode===b.dataset.mode11)));
  if(mode==='balance'){
   result.innerHTML=x.field14?flow14.balanceList(extra(),find,limit,more):empty('جار تحميل الأرصدة…');
  }else if(recent){
   const list=records('move').filter(m=>(filter==='void'?m.void:!m.void&&(!filter||filter===m.type))&&applies11(m,selected,plan11(d))&&m.date>=from&&m.date<=to&&match(m.site,m.toSite,m.item.name,m.item.barcode,label11(m.item),m.toItem&&label11(m.toItem),m.note,m.worker,m.plot,m.toPlot));
   result.innerHTML=list.length?list.slice(0,limit).map(rowMove).join('')+more(list.length):empty(!x.loaded?'بانتظار الاتصال لجلب السجل.':'لا توجد حركات مطابقة في الفترة.');
  }else if(diff){
   const rows=r.rows.filter(row=>(!showChanges||row.delta!==0)&&match(row.item.name,row.site,row.item.barcode,label11(row.item))).sort((a,b)=>Math.abs(b.delta)-Math.abs(a.delta));
   const description=[...new Set(r.rows.map(a=>h(a.site)+' · <bdi dir="ltr">'+h(a.start)+'</bdi> إلى <bdi dir="ltr">'+h(a.end)+'</bdi>'))];
   result.innerHTML=!r.pairs?empty('اعتمد جردين لنفس الموقع في تاريخين مختلفين لإظهار الفروقات.')+act('sheets','عرض الجرد المعتمد',''):
   `<div class="mv11-balance">${[['عجز الشتلات',r.short],['زيادة الشتلات',r.extra],['مقارن',r.matched],['غير مقارن',r.missing]].map(([s,n])=>'<div><small>'+s+'</small><bdi>'+num(n)+'</bdi></div>').join('')}</div>
   ${r.areas.matched||r.areas.missing?'<p class="mv11-note">'+U.icon(U.areaUnit)+' المساحة · عجز '+U.fmt(r.areas.short)+' م² · زيادة '+U.fmt(r.areas.extra)+' م² · غير مقارن '+num(r.areas.missing)+'</p>':''}
   <details class="m14-filters"><summary>تواريخ الجرد</summary>   <div class="mv11-period">${description.join('<br>')}</div></details>
   ${r.base?'<p class="mv11-note">مواقع بانتظار الجرد التالي · '+num(r.base)+'</p>':''}
   ${rows.length?rows.slice(0,limit).map(compareRow).join('')+more(rows.length):empty('لا توجد بنود مطابقة للتصفية.')}`;
  }else{
   const counts=entries11(d,'count').filter(c=>flow14&&c.date<=to).map(c=>({...c,partial:allowed(c).length!==c.rows.length,rows:allowed(c)})).filter(c=>c.rows.length&&match(c.site,...c.rows.flatMap(r=>[r.name,r.productId||'',r.serial||'',r.barcode||''])));
   const drafts=trial?[]:records('draft').filter(c=>c.form?.rows?.some(r=>r.name||r.qty)&&match(c.form.site)&&(!selected||flow14.inScope(c.form.site,selected,'',plan11(d),c.form)));
   result.innerHTML=(counts.length?counts.slice(0,limit).map(c=>`<details class="mv11-event"><summary><span><strong>${stamp(c)}</strong><small>${num(c.rows.length)} بند · ${statusTag(c)||'معتمد'}</small></span>
    <span><bdi>${c.rows.every(r=>r.retail)?num(c.rows.reduce((n,r)=>n+Number(r.qty),0))+' وحدة':U.totalLabel(c.rows)}</bdi>${bagSummary(c.rows)}</span>${ic('down')}</summary><div class="mv11-detail">${act('view','عرض البنود',c.id)}${!c.void&&!c.partial&&!c.rows.some(r=>r.retail)?act('copy','جرد جديد بالمقاسات',c.id):''}${!c.void&&!c.partial&&!x.pending.has(c.id)?act('void','إلغاء الاعتماد',c.id):''}</div></details>`).join('')+more(counts.length):empty('لا يوجد جرد معتمد لهذا النطاق.'))+
   (drafts.length?'<h3>مسودات الأجهزة</h3>'+drafts.map(c=>'<div class="mv11-detail">'+h(c.form.site||'دون موقع')+' · '+h(c.form.date||'دون تاريخ')+act('draft','فتح المسودة',c.id)+'</div>').join(''):'');
  }
 }
 let unmount14;
 const extra=()=>({service:x.field14,stock:x,get:id=>visible11(d,x.records.get(id)),site:selected,from,to,entries:k=>records(k,true),key:key11,act,match,trial,plan:plan11(d),
  viewBase:r=>viewCount(r),bed:id=>{d.focusBed=id;switchPage(14)},
  queue:r=>queue11(d,r),uid:uid7,modal:(...args)=>modal7(ctx,...args),active,openEntry,
  prices:entries11(d,'unitPrice'),savePrice:(r,base)=>write11(d,r,base),notify:()=>notify11(d)});
 const priorCleanup=ctx.token.cleanup;
 ctx.token.cleanup=function(){unmount14?.();priorCleanup.call(this)};
 function draw(){
  if(!active())return;
  q('#links14').hidden=trial;
  q('#trial11').textContent=trial?'قراءة فقط · لا يدخل في الفعلي':'';
  el.querySelectorAll('[data-scope11]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.scope11==='trial')===trial)));
  if(x.field14){
   if(!unmount14)unmount14=x.field14.mount({host:q('#links14'),selectedSite:()=>selected==='__yard__'?plan11(d).profile.site:selected,record:chooseMovement,modal:(...args)=>modal7(ctx,...args),active});
   flow14.insights(extra(),q('#insights14'),q('#ship14'));
  }else if(x.failed14)q('#links14').textContent='تعذر تحميل روابط المسؤولين. حدث الصفحة عند الاتصال.';
  const report=report11(d,selected,from,to,trial);
  q('#metrics11').innerHTML=metricsUI11(d,report,true);
  q('#flash11').textContent=flash;
  const plan=plan11(d),main=plan?.profile?.site,beds=plan?.zones?.filter(z=>z.id==='main-'+z.number)||[];
  const options=trial?[...records('move'),...records('count')].flatMap(r=>[r.site,r.toSite]):[main,'__yard__',...beds.map(z=>main+' / '+z.number),...(x.field14?.sites()||sites11(d))];
  const choices=[...new Set([...options,selected].filter(Boolean))];
  const select=q('#site11');
  const title=v=>v==='__yard__'?'ساحة الانتظار':v===main?main+' · كل الأحواض والساحة':v;
  select.innerHTML='<option value="">كل المواقع</option>'+choices.map(v=>'<option value="'+h(v)+'">'+h(title(v))+'</option>').join('');
  select.value=selected;
  const conflicts=Array.from(x.pending.values()).filter(r=>r.conflict);
  q('#conflict11').innerHTML=conflicts.map(r=>'<div class="mv11-risk">نسخة أخرى محفوظة لهذا السجل. لم تستبدل بياناتها.'+act('resolve','مراجعة النسختين',r.id)+'</div>').join('');
  drawList(report);status11(d);
  if(traceKey&&x.field14&&x.loaded){
   const matches=x.field14.current(selected,to,false,trial).filter(r=>key11(r.item)===traceKey);
   traceKey='';if(matches.length===1)flow14.showTrace(extra(),matches[0]);
  }
 }
 function chooseMovement(){
  const options=keys=>keys.map(k=>`<button type="button" data-new11="${k}"><i>${glyph(icons11[k])}</i>${types11[k]}</button>`).join('');
  const box=modal7(ctx,'تسجيل حركة','<div class="mv11-confirm"><div class="mv11-tools m-main">'+options(['sale','loss','transfer','growth','repot','production'])+'</div><details class="m14-admin"><summary>المزيد</summary><div class="mv11-tools">'+options(['purchase','return','issue','hold','release','adjustUp','adjustDown'])+'</div></details></div>');
  box.onclick=e=>{const b=e.target.closest('[data-new11]');if(b){box.close();openEntry(b.dataset.new11)}};
 }
 function openEntry(type,prior){
  if(trial||!flow14)return;
  const catalog=catalogue11();
  const recents=actual11(d,'move');
  const all=[...recents.flatMap(m=>[m.item,m.toItem]),...actual11(d,'count').flatMap(c=>c.rows.filter(r=>!flow14.isTrial(r))),...catalog.items].filter(isPlant11);
  const items=Array.from(new Map(plants7().rows(all).map(r=>item11(r)).map(r=>[key11(r)+'|'+r.barcode,r])).values());
  const init={title:types11[type],type,choices:catalog.choices,items,plot:prior?.plot,sites:x.field14?.sites()||sites11(d),site:prior?.site||(selected==='__yard__'?plan11(d).profile.site:selected)||x.lastSite||recents[0]?.site||actual11(d,'count')[0]?.site||'',item:prior?.item,today:today11()};
  const id=prefix11+'m_'+uid7();
  entry11(ctx,{...init,save:async m=>{
   if(!active())throw Error('أعد فتح القسم.');
   if(navigator.onLine){await refresh11(d);if(!active()||x.netError||x.reading)throw Error('تأكد من المزامنة وأعد المحاولة.');}
   const r={...m,id,kind:'move',site:clean11(m.site),toSite:clean11(m.toSite),item:item11(m.item),toItem:m.toItem?item11(m.toItem):null};
   const err=valid11(r,today11());if(err)throw Error(err);
   const issue=guard11(d,r);if(issue)throw Error(issue);
   try{await queue11(d,r)}
   catch{throw Error('تعذر الحفظ على الجهاز. احتفظ بالحركة وأعد المحاولة.')}
   if(!active())return;
   x.lastSite=r.site;
   flash=types11[type]+' · '+r.item.name+' · '+qty11(r.item,r.qty)+(navigator.onLine?'':' · محفوظ على الجهاز');
   filter='';q('#kind11').value='';mode='recent';clearFind();
   if(!applies11(r,selected,plan11(d)))selected='';
   if(r.date<from||r.date>to){from='';to=today11();q('#range11').value='all';q('#custom11').hidden=true}
   draw();
  }});
 }
 const clearFind=()=>{limit=20;find='';q('#find11').value=''};
 function period(){
  const range=q('#range11').value,now=today11();
  const prev=new Date(Date.parse(now.slice(0,8)+'01')-86400000).toISOString().slice(0,10);
  q('#custom11').hidden=range!=='custom';
  const a=q('#start11'),b=q('#end11');a.setCustomValidity('');b.setCustomValidity('');
  if(range==='custom'&&(!a.value||!b.value||a.value>b.value||b.value>now)){b.setCustomValidity('راجع بداية الفترة ونهايتها.');b.reportValidity();return}
  [from,to]=({month:[now.slice(0,8)+'01',now],day:[now,now],prev:[prev.slice(0,8)+'01',prev],all:['',now],custom:[a.value,b.value]})[range];
  limit=20;draw();
 }
 for(const id of ['range11','start11','end11'])q('#'+id).onchange=period;
 q('#site11').onchange=e=>{selected=e.target.value;limit=20;draw()};
 q('#find11').oninput=e=>{find=match11(e.target.value);limit=20;drawList(report11(d,selected,from,to,trial))};
 q('#kind11').onchange=e=>{filter=e.target.value;limit=20;draw()};
 q('#diff11').onchange=e=>{showChanges=e.target.value==='changes';limit=20;draw()};
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const a=b.dataset,action=a.do11,key=a.k11;
  if(a.scope11){
   trial=a.scope11==='trial';mode='balance';filter=selected=flash='';q('#kind11').value='';clearFind();draw();return;
  }
  if(a.new11){openEntry(a.new11);return}
  if(a.flow14){flow14.handle(extra(),a);return}
  if(a.more11!=null){limit+=20;draw();return}
  if(a.mode11||key||action==='sheets'){
   mode=a.mode11||(action==='sheets'?'sheets':key==='diff'?'diff':'recent');
   if(mode==='recent'){filter=key||'';q('#kind11').value=filter}
   clearFind();draw();if(key)q('.mv11-list').scrollIntoView({block:'start',behavior:'smooth'});return;
  }
  const r=visible11(d,x.records.get(a.r11));if(!r)return;
  if(trial&&!['view','resolve'].includes(action))return;
  if(action==='void')confirmVoid11(ctx,r);
  if(action==='repeat')openEntry(r.type,r);
  if(action==='copy')showForm11(d,r,true);
  if(action==='draft')showForm11(d,r.form,false);
  if(action==='resolve')resolve11(ctx,x.pending.get(a.r11));
  if(action==='view')viewCount({...r,rows:allowed(r)});
 };
 function viewCount(r){
  modal7(ctx,'بنود الجرد','<div class="mv11-confirm"><strong>'+stamp(r)+'</strong>'+r.rows.map((it,i)=>'<div class="mv11-detail"><span>'+(it.paperCode?'ورقة <bdi>'+h(it.paperCode)+'</bdi> · صف ':'')+'<bdi>'+num(it.line||i+1)+'</bdi> · '+U.icon(it.pot)+h(it.name)+' · '+h(label11(it))+(it.plot?' · <strong>'+h(it.plot)+'</strong>':'')+'</span><bdi>'+qty11(it,+it.qty)+'</bdi></div>').join('')+'</div>');
 }
 d.refresh11=draw;draw();
 if(d.focusMetric){
  const metric=d.focusMetric;d.focusMetric=null;
  q('[data-k11="'+metric+'"]')?.click();
 }
 if(navigator.onLine&&!x.barsLoaded)barCatalogue11(d).then(()=>x.barsLoaded=true).catch(()=>{});
}
function resolve11(ctx,r){
 if(!r?.remote)return;
 const d=ctx.d,x=d.stock11,h=esc7,remote=r.remote;
 const brief=obj=>{const c=obj.form||obj;return h([c.site,c.date,c.rows?num(c.rows.length)+' بند':c.item?.name,c.void?'ملغى':''].filter(Boolean).join(' · '))};
 const box=modal7(ctx,'مراجعة التعارض','<div class="mv11-confirm"><b>على الجهاز</b><span>'+brief(r)+'</span><b>في السحابة</b><span>'+brief(remote)+'</span><p>ستبقى النسخة السحابية. يمكنك تنزيل بيانات الجهاز للمراجعة قبل استبعادها.</p><button class="d7-text" id="download11">تنزيل نسخة الجهاز</button><button id="accept11" class="d7-primary">الاحتفاظ بالسحابة واستبعاد نسخة الجهاز</button></div>');
 box.querySelector('#download11').onclick=()=>{
  const doc=r.form||r;
  if(doc.rows)fileSave7(ctx,inventoryBook9({...doc,options:catalogue11().choices}),'مراجعة الجرد.xlsx');
  else fileSave7(ctx,json7({...r,remote:undefined}),'مراجعة الحركة.json');
 };
 box.querySelector('#accept11').onclick=async()=>{
  if(!confirm('استبعاد النسخة المحلية المتعارضة؟'))return;
  if(r.kind==='draft'){x.draft=remote;d.form9=null;await x.db.put('current',{current:true,sent:remote.rev,token:remote.token,box:await wrap7(await d.key,'local11',remote.token,json7(remote))})}
  else{
   if(r.kind==='paperEntry')d.paper9=null;
   await x.db.ack(r.id,r.token,remote.rev);
  }
  x.pending.delete(r.id);x.prior.delete(r.id);box.close();notify11(d);
 };
}


})();
