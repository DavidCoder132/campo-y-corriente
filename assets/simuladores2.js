/* Simuladores de las unidades 7 a 13: fuerza magnética, inducción, RL, RLC, corriente alterna, histéresis y onda EM.
   Usa las utilidades que simuladores.js deja en window.SIM. */
document.addEventListener("DOMContentLoaded",function(){
  "use strict";
  var S=window.SIM, $=S.$, fmt=S.fmt, col=S.col, lienzo=S.lienzo, flecha=S.flecha, segmento=S.segmento, punto=S.punto;
  var FU="'Plus Jakarta Sans',sans-serif", PI2=2*Math.PI;
  var quieto=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;

  function num(v,d){ return v.toLocaleString("es",{maximumFractionDigits:d===undefined?2:d}); }
  function pon(id,t){ $(id).textContent=t; }
  function texto(cx,t,x,y,c,al,tam){ cx.fillStyle=c; cx.font="700 "+(tam||12)+"px "+FU; cx.textAlign=al||"left"; cx.textBaseline="middle"; cx.fillText(t,x,y); }
  function alCambiar(ids,f){ ids.forEach(function(i){ $(i).addEventListener("input",f); }); }

  /* Gráfica con eje y que puede ser negativo. */
  function ejes(o,x0,x1,y0,y1,xlab,ylab,mx){
    var cx=o.cx, l=26, r=12, t=14, b=34, w=o.W-l-r, h=o.H-t-b;
    function X(x){ return l+(x-x0)/(x1-x0)*w; } function Y(y){ return t+h-(y-y0)/(y1-y0)*h; }
    cx.clearRect(0,0,o.W,o.H); cx.lineWidth=1; cx.strokeStyle=col("--line");
    (mx||[]).forEach(function(m){ cx.beginPath(); cx.moveTo(X(m[0]),t); cx.lineTo(X(m[0]),t+h); cx.stroke(); texto(cx,m[1],X(m[0]),t+h+11,col("--ink2"),"center",11); });
    cx.strokeStyle=col("--ink2"); cx.beginPath(); cx.moveTo(l,t); cx.lineTo(l,t+h); cx.moveTo(l,Y(Math.max(y0,0))); cx.lineTo(l+w,Y(Math.max(y0,0))); cx.stroke();
    texto(cx,xlab,l+w,o.H-8,col("--ink2"),"right",11);
    cx.save(); cx.translate(11,t+h/2); cx.rotate(-Math.PI/2); texto(cx,ylab,0,0,col("--ink2"),"center",11); cx.restore();
    return {X:X,Y:Y,l:l,t:t,w:w,h:h,x0:x0,x1:x1};
  }
  function curva(o,g,f,a,b,c,gr,al){
    var cx=o.cx, n=400; cx.save(); cx.beginPath(); cx.rect(g.l,g.t-3,g.w+2,g.h+6); cx.clip();
    cx.strokeStyle=c; cx.lineWidth=gr||2.6; cx.globalAlpha=al||1; cx.lineJoin="round"; cx.beginPath();
    for(var i=0;i<=n;i++){ var x=a+(b-a)*i/n, y=f(x); if(i) cx.lineTo(g.X(x),g.Y(y)); else cx.moveTo(g.X(x),g.Y(y)); }
    cx.stroke(); cx.restore();
  }
  /* Repite paso(dt) mientras el panel está visible y el botón está en marcha. */
  function motor(panel,btn,paso,arranca){
    var on=arranca&&!quieto, ant=0, p=$(panel), b=$(btn), m={};
    function marca(){ b.textContent=on?"Pausa":"Iniciar"; }
    function f(ts){ var dt=Math.min(.05,(ts-ant)/1000); ant=ts; if(on&&!p.hidden) paso(dt); requestAnimationFrame(f); }
    b.addEventListener("click",function(){ on=!on; if(on&&m.antes) m.antes(); marca(); });
    m.parar=function(){ on=false; marca(); }; m.seguir=function(){ on=true; marca(); };
    marca(); requestAnimationFrame(f); return m;
  }
  function barras(id,filas,max){
    $(id).innerHTML=filas.map(function(r){
      return '<div><span>'+r[0]+'</span><s><i style="width:'+Math.max(0,Math.min(100,100*r[1]/max)).toFixed(1)+'%;background:var('+r[2]+')"></i></s><b>'+fmt(r[1],"J")+'</b></div>';
    }).join("");
  }

  /* =====================================================================
     5. FUERZA MAGNÉTICA: un ion en B (y E) uniformes
     ===================================================================== */
  (function(){
    var sg=1, QE=1.602e-19, UM=1.661e-27, ANCHO=.40, D=lienzo($("cv-mag"),dibuja), p, tr;
    function vals(){ return {B:+$("m-b").value, v:+$("m-v").value*1e5, m:+$("m-m").value*UM, E:+$("m-e").value*1e3, q:sg*QE}; }
    function reinicia(){ p={x:-.10,y:0,vx:vals().v,vy:0}; tr=[[p.x,p.y]]; lee(); dibuja(); }
    function lee(){
      var v=vals(), B=Math.abs(v.B);
      pon("m-b-o",num(v.B)+" T"); pon("m-v-o",num(v.v/1e5,1)+" × 10⁵ m/s"); pon("m-m-o",num(v.m/UM,0)+" u"); pon("m-e-o",num(v.E/1e3,0)+" kV/m");
      pon("m-r",B?fmt(v.m*v.v/(QE*B),"m"):"∞ (recta)"); pon("m-t",B?fmt(PI2*v.m/(QE*B),"s"):"—");
      pon("m-f",num(QE*v.v*B*1e15,1)+" × 10⁻¹⁵ N"); pon("m-fe",num(QE*v.E*1e15,1)+" × 10⁻¹⁵ N");
      pon("m-sel",B?num(v.E/v.B/1e5,2)+" × 10⁵ m/s":"—");
    }
    /* Unidades: 1 µs de física por segundo de pantalla. B > 0 entra en la hoja; E apunta hacia abajo. */
    function paso(dt){
      var v=vals(), n=24, h=dt*.6e-6/n;
      for(var i=0;i<n;i++){
        var ax=0, ay=-v.q*v.E/v.m, w=v.q*v.B/v.m*h, c=Math.cos(w), s=Math.sin(w);
        p.vx+=ax*h/2; p.vy+=ay*h/2;
        var nx=p.vx*c-p.vy*s, ny=p.vx*s+p.vy*c; p.vx=nx; p.vy=ny+ay*h/2;
        p.x+=p.vx*h; p.y+=p.vy*h;
      }
      tr.push([p.x,p.y]); if(tr.length>700) tr.shift();
      if(Math.abs(p.x)>ANCHO*.56||Math.abs(p.y)>ANCHO*.42) reinicia(); else dibuja();
    }
    function dibuja(){
      if(!D.W||!p) return;
      var cx=D.cx,W=D.W,H=D.H,s=W/ANCHO,v=vals(), X=function(x){return W/2+x*s;}, Y=function(y){return H/2-y*s;};
      cx.clearRect(0,0,W,H);
      var paso=Math.max(34,W/14), nB=Math.min(1,Math.abs(v.B)/.5);
      cx.strokeStyle=cx.fillStyle=col("--ink2"); cx.lineWidth=1.6; cx.globalAlpha=.15+.5*nB;
      if(v.B) for(var y=paso/2;y<H;y+=paso) for(var x=paso/2;x<W;x+=paso){
        cx.beginPath();
        if(v.B>0){ cx.moveTo(x-4,y-4); cx.lineTo(x+4,y+4); cx.moveTo(x+4,y-4); cx.lineTo(x-4,y+4); cx.stroke(); }
        else { cx.arc(x,y,2.6,0,7); cx.fill(); }
      }
      cx.globalAlpha=1;
      if(v.E){ cx.strokeStyle=cx.fillStyle=col("--sol"); cx.globalAlpha=.55; cx.lineWidth=1.6; for(var k=0;k<7;k++){ var xx=(k+.5)*W/7; flecha(cx,xx,H*.1,xx,H*.1+14+v.E/1e3*.5,7); } cx.globalAlpha=1; }
      cx.strokeStyle=col("--coral"); cx.lineWidth=2.6; cx.beginPath();
      tr.forEach(function(t,i){ if(i) cx.lineTo(X(t[0]),Y(t[1])); else cx.moveTo(X(t[0]),Y(t[1])); }); cx.stroke();
      var px=X(p.x),py=Y(p.y), vm=Math.hypot(p.vx,p.vy)||1;
      cx.lineWidth=2.4; cx.strokeStyle=cx.fillStyle=col("--menta"); flecha(cx,px,py,px+p.vx/vm*48,py-p.vy/vm*48,9);
      var fx=-v.q*p.vy*v.B, fy=v.q*p.vx*v.B-v.q*v.E, fm=Math.hypot(fx,fy), ref=QE*5e5*.5;
      if(fm>ref*1e-3){ var l=18+40*Math.min(1,fm/ref*6); cx.strokeStyle=cx.fillStyle=col("--pri"); flecha(cx,px,py,px+fx/fm*l,py-fy/fm*l,9); }
      cx.fillStyle=col(sg>0?"--coral":"--pri"); cx.beginPath(); cx.arc(px,py,11,0,7); cx.fill(); texto(cx,sg>0?"+":"−",px,py+1,"#fff","center",15);
      texto(cx,"velocidad",12,16,col("--menta")); texto(cx,"fuerza total",90,16,col("--pri"));
      texto(cx,v.B>0?"B entra en la hoja (×)":v.B<0?"B sale de la hoja (•)":"sin campo magnético",12,H-16,col("--ink2")); texto(cx,"ancho: 40 cm",W-12,H-16,col("--ink2"),"right");
    }
    segmento($("m-q"),"q",function(q){ sg=+q; reinicia(); })("1");
    alCambiar(["m-b","m-v","m-m","m-e"],reinicia);
    $("m-reset").addEventListener("click",reinicia);
    reinicia(); motor("magnetico","m-play",paso,true);
  })();

  /* =====================================================================
     6. INDUCCIÓN: barra sobre rieles y espira que gira
     ===================================================================== */
  (function(){
    var modo="barra", fase=0, N=50, D=lienzo($("cv-ind"),dibuja), G=lienzo($("cv-ind-g"),dibuja);
    function vals(){ return {B:+$("b-b").value,L:+$("b-l").value,R:+$("b-r").value,v:+$("b-v").value,f:+$("b-f").value}; }
    function tri(s){ s=((s%1)+1)%1; return s<.5?2*s:2-2*s; }       /* posición de la barra, 0 a 1 m */
    function estado(s){
      var v=vals(), e, fl, em, fm;
      if(modo==="barra"){ var u=((s%1)+1)%1, d=u<.5?1:-1; fl=v.B*v.L*(.2+tri(s)); fm=v.B*v.L*1.2; em=v.B*v.L*v.v; e=-em*d; }
      else { var A=v.L*v.L; fm=v.B*A; fl=fm*Math.cos(PI2*s); em=N*v.B*A*PI2*v.f; e=em*Math.sin(PI2*s); }
      return {e:e,em:em,fl:fl,fm:fm,v:v};
    }
    function dibuja(){
      var st=estado(fase), v=st.v;
      pon("b-b-o",num(v.B)+" T"); pon("b-l-o",num(v.L*100,0)+" cm"); pon("b-r-o",num(v.R,0)+" Ω"); pon("b-v-o",num(v.v,1)+" m/s"); pon("b-f-o",num(v.f,0)+" Hz");
      pon("b-e",fmt(st.e,"V")); pon("b-i",fmt(st.e/v.R,"A")); pon("b-fl",fmt(st.fl,"Wb")); pon("b-p",fmt(st.e*st.e/v.R,"W"));
      pon("b-x",modo==="barra"?fmt(v.B*v.L*Math.abs(st.e)/v.R,"N"):fmt(st.em,"V"));
      if(D.W){
        var cx=D.cx,W=D.W,H=D.H; cx.clearRect(0,0,W,H);
        cx.strokeStyle=col("--ink2"); cx.globalAlpha=.12+.45*v.B/2; cx.lineWidth=1.5;
        if(modo==="barra") for(var y=20;y<H;y+=32) for(var x=20;x<W;x+=32){ cx.beginPath(); cx.moveTo(x-4,y-4); cx.lineTo(x+4,y+4); cx.moveTo(x+4,y-4); cx.lineTo(x-4,y+4); cx.stroke(); }
        cx.globalAlpha=1;
        if(modo==="barra"){
          var h=H*(.18+.5*v.L), y1=H/2-h/2, y2=H/2+h/2, xi=W*.1, xb=xi+(W*.78)*(.2+tri(fase))/1.2, der=((fase%1)+1)%1<.5;
          cx.fillStyle=col("--pri-sv"); cx.globalAlpha=.7; cx.fillRect(xi,y1,xb-xi,h); cx.globalAlpha=1;
          cx.strokeStyle=col("--ink2"); cx.lineWidth=4; cx.beginPath(); cx.moveTo(W*.95,y1); cx.lineTo(xi,y1); cx.lineTo(xi,y2); cx.lineTo(W*.95,y2); cx.stroke();
          cx.fillStyle=col("--sol"); cx.fillRect(xb-5,y1-8,10,h+16);
          cx.lineWidth=3; cx.strokeStyle=cx.fillStyle=col("--menta"); var q=der?1:-1, lv=24+v.v*9;
          flecha(cx,xb+q*8,H/2,xb+q*(8+lv),H/2,10); texto(cx,"v",xb+q*(20+lv),H/2,col("--menta"),"center",14);
          cx.strokeStyle=cx.fillStyle=col("--coral"); cx.lineWidth=2.6;
          var xm=(xi+xb)/2; if(der){ flecha(cx,xm+18,y1-13,xm-18,y1-13,9); flecha(cx,xm-18,y2+13,xm+18,y2+13,9); } else { flecha(cx,xm-18,y1-13,xm+18,y1-13,9); flecha(cx,xm+18,y2+13,xm-18,y2+13,9); }
          texto(cx,"corriente inducida i",xm,y1-28,col("--coral"),"center");
          texto(cx,"R",xi-14,H/2,col("--ink2"),"center",14);
        } else {
          var a=PI2*fase, hh=H*(.22+.4*v.L), an=hh*1.15*Math.cos(a), cX=W/2, cY=H/2;
          cx.strokeStyle=cx.fillStyle=col("--ink2"); cx.lineWidth=1.5; cx.globalAlpha=.25+.5*v.B/2; for(var k=0;k<6;k++) flecha(cx,W*.06,H*(.12+.152*k),W*.94,H*(.12+.152*k),9); cx.globalAlpha=1;
          /* vista lateral en perspectiva: la espira gira sobre un eje vertical y B va hacia la derecha */
          var dx=Math.sin(a)*hh*.62, dy=Math.cos(a)*hh*.2;
          cx.fillStyle=col("--sol"); cx.globalAlpha=.28; cx.beginPath(); cx.moveTo(cX-dx,cY-hh/2-dy); cx.lineTo(cX+dx,cY-hh/2+dy); cx.lineTo(cX+dx,cY+hh/2+dy); cx.lineTo(cX-dx,cY+hh/2-dy); cx.closePath(); cx.fill(); cx.globalAlpha=1;
          cx.strokeStyle=col("--sol"); cx.lineWidth=5; cx.lineJoin="round"; cx.stroke();
          cx.setLineDash([6,6]); cx.strokeStyle=col("--ink2"); cx.lineWidth=1.5; cx.beginPath(); cx.moveTo(cX,H*.04); cx.lineTo(cX,H*.96); cx.stroke(); cx.setLineDash([]);
          cx.strokeStyle=cx.fillStyle=col("--menta"); cx.lineWidth=2.6; flecha(cx,cX,cY,cX+Math.cos(a)*70,cY-Math.sin(a)*20,9); texto(cx,"n",cX+Math.cos(a)*84,cY-Math.sin(a)*24,col("--menta"),"center",14);
          texto(cx,"B",W*.95,H*.06,col("--ink2"),"right",14); texto(cx,"espira de "+N+" vueltas (cámara lenta)",12,H-14,col("--ink2"));
        }
      }
      if(G.W){
        var g=ejes(G,0,2,-1.15,1.45,"tiempo (en periodos)","fracción del máximo",[[.5,"½"],[1,"1"],[1.5,"1½"],[2,"2"]]);
        curva(G,g,function(t){ var e=estado(t); return e.fl/e.fm; },0,2,col("--pri"),2.6);
        curva(G,g,function(t){ var e=estado(t); return e.em?e.e/e.em:0; },0,2,col("--coral"),2.6);
        var t=((fase%2)+2)%2; punto(G,g.X(t),g.Y(st.fl/st.fm),col("--pri")); punto(G,g.X(t),g.Y(st.em?st.e/st.em:0),col("--coral"));
        texto(G.cx,"flujo",g.l+8,g.t+6,col("--pri")); texto(G.cx,"fem inducida",g.l+50,g.t+6,col("--coral"));
      }
    }
    segmento($("b-modo"),"m",function(m){
      modo=m; fase=0; $("b-cv").hidden=m!=="barra"; $("b-cf").hidden=m==="barra";
      pon("b-x-l",m==="barra"?"Fuerza que frena":"fem máxima"); pon("b-l-l",m==="barra"?"Largo de la barra L":"Lado de la espira L"); dibuja();
    })("barra");
    $("b-cf").hidden=true;
    alCambiar(["b-b","b-l","b-r","b-v","b-f"],dibuja);
    motor("induccion","b-play",function(dt){ var v=vals(); fase+=dt*(modo==="barra"?v.v/2:.12*Math.sqrt(v.f)); dibuja(); },true);
    dibuja();
  })();

  /* =====================================================================
     7. CIRCUITO RL
     ===================================================================== */
  (function(){
    var modo="con", x=0, G=lienzo($("cv-rl"),dibuja), mot;
    function dibuja(){
      var R=+$("l-r").value, L=+$("l-l").value*1e-3, e=+$("l-e").value, tau=L/R, ex=Math.exp(-x), i0=e/R, con=modo==="con";
      var i=con?i0*(1-ex):i0*ex, vl=con?e*ex:-e*ex;
      pon("l-r-o",num(R,0)+" Ω"); pon("l-l-o",num(L*1e3,0)+" mH"); pon("l-e-o",num(e,0)+" V");
      pon("l-tau",fmt(tau,"s")); pon("l-t",num(x)+" τ"); pon("l-i",fmt(i,"A")); pon("l-v",fmt(vl,"V"));
      var UL=.5*L*i*i, f=con?e*i0*tau*(x-(1-ex)):0, U0=.5*L*i0*i0, q=con?f-UL:U0-UL, max=con?e*i0*tau*4:U0;
      barras("l-barras",[["Fuente entrega",f,"--pri"],["En la bobina",UL,"--menta"],["Calor en R",q,"--sol"]],max);
      if(!G.W) return;
      var g=ejes(G,0,5,con?0:-1.05,1.05,"t (en unidades de τ)","fracción del máximo",[[1,"τ"],[2,"2τ"],[3,"3τ"],[4,"4τ"],[5,"5τ"]]);
      var fi=function(t){ return con?1-Math.exp(-t):Math.exp(-t); }, fv=function(t){ return (con?1:-1)*Math.exp(-t); };
      [[fi,"--lila"],[fv,"--coral"]].forEach(function(c){ curva(G,g,c[0],0,5,col(c[1]),2,.25); if(x>0) curva(G,g,c[0],0,x,col(c[1]),3); punto(G,g.X(x),g.Y(c[0](x)),col(c[1])); });
      texto(G.cx,"corriente i / (ε/R)",g.l+g.w,g.t+g.h*(con?.28:.2),col("--lila"),"right"); texto(G.cx,"voltaje en la bobina / ε",g.l+g.w,g.t+g.h*(con?.4:.3),col("--coral"),"right");
    }
    mot=motor("rl","l-play",function(dt){ x=Math.min(5,x+dt*.9); if(x>=5) mot.parar(); dibuja(); },false);
    mot.antes=function(){ if(x>=5) x=0; };
    segmento($("l-modo"),"m",function(m){ modo=m; x=0; mot.parar(); dibuja(); })("con");
    $("l-reset").addEventListener("click",function(){ x=0; mot.parar(); dibuja(); });
    alCambiar(["l-r","l-l","l-e"],dibuja); dibuja();
  })();

  /* =====================================================================
     8. OSCILACIONES RLC
     ===================================================================== */
  (function(){
    var x=0, V0=12, NP=5, G=lienzo($("cv-rlc"),dibuja), mot;
    /* Solución con q(0)=1 e i(0)=0; t en segundos. Devuelve [q, i/ω0]. */
    function sol(p,t){
      var ex=Math.exp(-p.g*t), d=p.g*p.g-p.w0*p.w0, r=Math.sqrt(Math.abs(d));
      if(r<1e-4*p.w0) return [ex*(1+p.g*t),-p.w0*t*ex];
      if(d<0) return [ex*(Math.cos(r*t)+p.g/r*Math.sin(r*t)),-p.w0/r*ex*Math.sin(r*t)];
      var a=Math.exp((r-p.g)*t), b=Math.exp((-r-p.g)*t);
      return [(a+b)/2+p.g/r*(a-b)/2,-p.w0/r*(a-b)/2];
    }
    function dibuja(){
      var R=+$("o-r").value, L=+$("o-l").value*1e-3, C=+$("o-c").value*1e-6;
      var p={g:R/2/L,w0:1/Math.sqrt(L*C)}, Rc=2*Math.sqrt(L/C), T=NP*PI2/p.w0, s=sol(p,x*T), Q=C*V0, U=.5*Q*V0;
      pon("o-r-o",num(R,1)+" Ω"); pon("o-l-o",num(L*1e3,1)+" mH"); pon("o-c-o",num(C*1e6,0)+" µF");
      pon("o-w0",num(p.w0,0)+" rad/s"); pon("o-rc",num(Rc,1)+" Ω");
      var d=R-Rc, reg=Math.abs(d)<.06?"Crítico":d<0?(R===0?"Sin pérdidas":"Subamortiguado"):"Sobreamortiguado";
      pon("o-reg",reg); pon("o-w",d<-.06?num(Math.sqrt(p.w0*p.w0-p.g*p.g),0)+" rad/s":"no oscila"); pon("o-t",fmt(x*T,"s"));
      var ue=s[0]*s[0]*U, ub=s[1]*s[1]*U;
      barras("o-barras",[["En C (eléctrica)",ue,"--pri"],["En L (magnética)",ub,"--menta"],["Calor en R",Math.max(0,U-ue-ub),"--sol"]],U);
      if(!G.W) return;
      var g=ejes(G,0,1,-1.08,1.08,"tiempo: 0 a "+fmt(T,"s"),"fracción del máximo",[]);
      var fq=function(t){ return sol(p,t*T)[0]; }, fi=function(t){ return sol(p,t*T)[1]; };
      if(d<0&&R>0){ G.cx.setLineDash([4,5]); curva(G,g,function(t){ return Math.exp(-p.g*t*T); },0,1,col("--ink2"),1.2,.7); curva(G,g,function(t){ return -Math.exp(-p.g*t*T); },0,1,col("--ink2"),1.2,.7); G.cx.setLineDash([]); }
      curva(G,g,fi,0,1,col("--coral"),1.8,.55); curva(G,g,fq,0,1,col("--pri"),3);
      punto(G,g.X(x),g.Y(s[1]),col("--coral")); punto(G,g.X(x),g.Y(s[0]),col("--pri"));
      texto(G.cx,"carga q / Q",g.l+g.w,g.t+6,col("--pri"),"right"); texto(G.cx,"corriente i / (Qω₀)",g.l+g.w,g.t+22,col("--coral"),"right");
    }
    mot=motor("rlc","o-play",function(dt){ x=Math.min(1,x+dt/10); if(x>=1) mot.parar(); dibuja(); },false);
    mot.antes=function(){ if(x>=1) x=0; };
    function poner(R,L,C){ $("o-r").value=R; $("o-l").value=L; $("o-c").value=C; x=0; dibuja(); }
    $("o-ej").addEventListener("click",function(){ poner(10,8,45); });
    $("o-cri").addEventListener("click",function(){ $("o-r").value=2*Math.sqrt($("o-l").value*1e-3/($("o-c").value*1e-6)); dibuja(); });
    $("o-reset").addEventListener("click",function(){ x=0; mot.parar(); dibuja(); });
    alCambiar(["o-r","o-l","o-c"],dibuja); dibuja();
  })();

  /* =====================================================================
     9. CORRIENTE ALTERNA: RLC en serie
     ===================================================================== */
  (function(){
    var VM=100, F=lienzo($("cv-fas"),dibuja), O=lienzo($("cv-ond"),dibuja), G=lienzo($("cv-res"),dibuja);
    function lg(id){ return Math.pow(10,+$(id).value); }
    function vals(){ return {R:lg("a-r"),L:lg("a-l")*1e-3,C:lg("a-c")*1e-6,f:lg("a-f")}; }
    function Z(p,f){ var w=PI2*f, x=w*p.L-1/(w*p.C); return Math.hypot(p.R,x); }
    function dibuja(){
      var p=vals(), w=PI2*p.f, xl=w*p.L, xc=1/(w*p.C), z=Z(p,p.f), I=VM/z, ph=Math.atan2(xl-xc,p.R), fr=1/(PI2*Math.sqrt(p.L*p.C));
      pon("a-r-o",fmt(p.R,"Ω")); pon("a-l-o",fmt(p.L,"H")); pon("a-c-o",fmt(p.C,"F")); pon("a-f-o",fmt(p.f,"Hz"));
      pon("a-xl",fmt(xl,"Ω")); pon("a-xc",fmt(xc,"Ω")); pon("a-z",fmt(z,"Ω")); pon("a-i",fmt(I,"A")); pon("a-ph",num(ph*180/Math.PI,1)+"°");
      pon("a-p",fmt(I*I*p.R/2,"W")); pon("a-fr",fmt(fr,"Hz")); pon("a-q0",num(PI2*fr*p.L/p.R));
      pon("a-expl",Math.abs(ph)<.02?"En resonancia: voltaje y corriente van en fase y Z = R.":ph>0?"Domina la bobina: la corriente se atrasa respecto al voltaje.":"Domina el condensador: la corriente se adelanta al voltaje.");
      if(F.W){
        var cx=F.cx,W=F.W,H=F.H, vr=p.R*I, vl=xl*I, vc=xc*I, up=Math.max(vl,vl-vc,0), dn=Math.max(vc,vc-vl,0);
        var s=Math.min((W-120)/Math.max(vr,VM*.35),(H-70)/Math.max(up+dn,VM*.5)), ox=62, oy=34+up*s+(H-68-(up+dn)*s)/2;
        cx.clearRect(0,0,W,H); cx.strokeStyle=col("--line"); cx.lineWidth=1.5; cx.beginPath(); cx.moveTo(10,oy); cx.lineTo(W-10,oy); cx.stroke();
        [[0,-vl,"--pri","V_L"],[0,vc,"--menta","V_C"],[vr,0,"--coral","V_R"],[vr,vc-vl,"--sol","V"]].forEach(function(a,k){
          cx.strokeStyle=cx.fillStyle=col(a[2]); cx.lineWidth=k===3?4:3; var ex=ox+a[0]*s, ey=oy+a[1]*s; flecha(cx,ox,oy,ex,ey,10);
          var n=[vl,vc,vr,VM][k]; texto(cx,["VL ","VC ","VR ","V "][k]+num(n,0)+" V",k<2?Math.max(4,ox-58):ex+8,k<2?ey+(k?14:-12):ey+(k===2?(vl>vc?14:-12):0),col(a[2]),"left");
        });
        cx.setLineDash([5,5]); cx.strokeStyle=col("--ink2"); cx.lineWidth=1.2; cx.beginPath(); cx.moveTo(ox+vr*s,oy); cx.lineTo(ox+vr*s,oy+(vc-vl)*s); cx.stroke(); cx.setLineDash([]);
      }
      if(O.W){
        var g=ejes(O,0,2,-1.12,1.45,"tiempo (en periodos)","fracción del máximo",[[.5,"½"],[1,"1"],[1.5,"1½"],[2,"2"]]);
        curva(O,g,function(t){ return Math.sin(PI2*t); },0,2,col("--sol"),2.8); curva(O,g,function(t){ return Math.sin(PI2*t-ph); },0,2,col("--coral"),2.8);
        texto(O.cx,"voltaje v(t)",g.l+8,g.t+4,col("--sol")); texto(O.cx,"corriente i(t)",g.l+90,g.t+4,col("--coral"));
      }
      if(G.W){
        var l0=Math.log10(fr)-1.5, l1=l0+3, mk=[]; for(var k=Math.ceil(l0);k<=l1;k++) mk.push([k,fmt(Math.pow(10,k),"Hz")]);
        var h=ejes(G,l0,l1,0,1.12,"frecuencia (escala log)","corriente / máxima",mk);
        curva(G,h,function(l){ return p.R/Z(p,Math.pow(10,l)); },l0,l1,col("--coral"),3);
        var lf=Math.log10(p.f); if(lf>=l0&&lf<=l1) punto(G,h.X(lf),h.Y(p.R/z),col("--sol"));
        texto(G.cx,"resonancia",h.X((l0+l1)/2),h.t+2,col("--ink2"),"center",11);
      }
    }
    function pone(R,L,C,f){ [["a-r",R],["a-l",L],["a-c",C],["a-f",f]].forEach(function(a){ $(a[0]).value=Math.log10(a[1]); }); dibuja(); }
    $("a-ej").addEventListener("click",function(){ pone(8,40,20,200/Math.PI); });
    $("a-ej2").addEventListener("click",function(){ pone(1000,50,2.5,450); });
    $("a-ir").addEventListener("click",function(){ var p=vals(); $("a-f").value=Math.log10(1/(PI2*Math.sqrt(p.L*p.C))); dibuja(); });
    alCambiar(["a-r","a-l","a-c","a-f"],dibuja); pone(8,40,20,200/Math.PI);
  })();

  /* =====================================================================
     10. HISTÉRESIS (modelo cualitativo con memoria)
     ===================================================================== */
  (function(){
    var MAT={blando:{hc:.08,a:.22},duro:{hc:.45,a:.2},para:{hc:0,a:0}}, mat="duro", pm=0, tr=[], t=0, D=lienzo($("cv-dom"),dibuja), G=lienzo($("cv-his"),dibuja), mot;
    var az=[]; for(var i=0;i<48;i++) az.push(((i*137.5)%360)*Math.PI/180-Math.PI);
    function M(){ return mat==="para"?.12*(+$("h-h").value):Math.tanh(pm/MAT[mat].a); }
    function mueve(){
      var H=+$("h-h").value, hc=MAT[mat].hc; pm=Math.max(H-hc,Math.min(H+hc,pm));
      tr.push([H,M()]); if(tr.length>1500) tr.shift(); dibuja();
    }
    function limpia(){ mot.parar(); pm=0; t=0; $("h-h").value=0; tr=[]; mueve(); }
    function dibuja(){
      var H=+$("h-h").value, m=M(); pon("h-h-o",num(H)); pon("h-m",num(m*100,0)+" % de la saturación");
      pon("h-expl",mat==="para"?"Paramagnético: responde poco, en línea recta, y sin memoria. Al quitar H, M vuelve a cero.":
        Math.abs(H)<.015&&Math.abs(m)>.05?"H es cero, pero el material sigue imantado: esa es la remanencia.":
        Math.abs(m)>.97?"Saturación: todos los dominios ya están alineados; subir H casi no cambia nada.":
        mat==="duro"?"Material duro: ciclo ancho. Cuesta desimantarlo, por eso sirve para imanes permanentes.":"Material blando: ciclo angosto. Pierde poca energía por ciclo, ideal para transformadores.");
      if(D.W){
        var cx=D.cx,W=D.W,HH=D.H, nx=12, ny=4, a=Math.abs(m), k=0, l=Math.min(W/nx,HH/ny)*.36; cx.clearRect(0,0,W,HH); cx.lineWidth=2.4;
        for(var y=0;y<ny;y++) for(var x=0;x<nx;x++,k++){
          var b=az[k]*(1-a); if(m<0) b=Math.PI+b; var X=(x+.5)*W/nx, Y=(y+.5)*HH/ny;
          cx.strokeStyle=cx.fillStyle=col(Math.cos(b)>0?"--coral":"--pri"); flecha(cx,X-Math.cos(b)*l,Y+Math.sin(b)*l,X+Math.cos(b)*l,Y-Math.sin(b)*l,7);
        }
      }
      if(G.W){
        var g=ejes(G,-1,1,-1.15,1.15,"campo aplicado H","magnetización M",[]), c=G.cx;
        c.strokeStyle=col("--ink2"); c.lineWidth=1; c.beginPath(); c.moveTo(g.X(0),g.t); c.lineTo(g.X(0),g.t+g.h); c.stroke();
        c.strokeStyle=col("--sol"); c.lineWidth=2.6; c.lineJoin="round"; c.beginPath(); tr.forEach(function(q,i){ if(i) c.lineTo(g.X(q[0]),g.Y(q[1])); else c.moveTo(g.X(q[0]),g.Y(q[1])); }); c.stroke();
        punto(G,g.X(H),g.Y(m),col("--coral"));
      }
    }
    mot=motor("histeresis","h-play",function(dt){ t+=dt*.9; $("h-h").step="any"; $("h-h").value=Math.sin(t); mueve(); },false);
    mot.antes=function(){ t=Math.asin(Math.max(-1,Math.min(1,+$("h-h").value))); };
    segmento($("h-mat"),"m",function(m){ mat=m; limpia(); })("duro");
    $("h-h").addEventListener("input",function(){ mot.parar(); mueve(); });
    $("h-reset").addEventListener("click",limpia); limpia();
  })();

  /* =====================================================================
     11. ONDA ELECTROMAGNÉTICA
     ===================================================================== */
  (function(){
    var C0=2.998e8, MU0=4e-7*Math.PI, fase=0, D=lienzo($("cv-onda"),dibuja);
    var ESP=[[3e8,"Ondas de radio"],[3e11,"Microondas"],[4e14,"Infrarrojo"],[7.9e14,"Luz visible"],[3e16,"Ultravioleta"],[3e19,"Rayos X"],[1e99,"Rayos gamma"]];
    function larga(l){ return l>=1000?num(l/1000,1)+" km":l>=1e-12*.999?fmt(l,"m"):num(l*1e15,0)+" fm"; }
    function cient(v,u){ var e=Math.floor(Math.log10(v)+1e-9); return num(v/Math.pow(10,e),2)+" × 10"+String(e).replace(/./g,function(c){ return c==="-"?"⁻":"⁰¹²³⁴⁵⁶⁷⁸⁹"[+c]; })+" "+u; }
    function luz(nm){ return nm<450?"violeta":nm<495?"azul":nm<570?"verde":nm<590?"amarilla":nm<620?"naranja":"roja"; }
    function dibuja(){
      var f=Math.pow(10,+$("w-f").value), E=+$("w-e").value, l=C0/f, tipo=ESP.filter(function(e){ return f<e[0]; })[0][1];
      if(tipo==="Luz visible") tipo+=" ("+luz(l*1e9)+")";
      pon("w-f-o",cient(f,"Hz")); pon("w-e-o",num(E,0)+" V/m"); pon("w-l",larga(l)); pon("w-b",fmt(E/C0,"T")); pon("w-s",num(E*E/2/MU0/C0,1)+" W/m²"); pon("w-tipo",tipo);
      if(!D.W) return;
      var cx=D.cx,W=D.W,H=D.H, n=2+1.5*(+$("w-f").value-5)/15, amp=H*.1+H*.24*E/1000, ox=W*.1, oy=H*.42, ux=W*.8, uy=H*.14, zx=-.62, zy=.5;
      cx.clearRect(0,0,W,H);
      function P(u,e,b){ return [ox+ux*u+b*zx*amp, oy+uy*u-e*amp+b*zy*amp]; }
      function v(u){ return Math.sin(PI2*(n*u-fase)); }
      [["--pri",0],["--coral",1]].forEach(function(c){
        cx.strokeStyle=cx.fillStyle=col(c[0]); cx.lineWidth=1.3; cx.globalAlpha=.55;
        for(var k=0;k<=44;k++){ var u=k/44, s=v(u), a=P(u,0,0), b=c[1]?P(u,s,0):P(u,0,s); if(Math.abs(s)>.12) flecha(cx,a[0],a[1],b[0],b[1],5); }
        cx.globalAlpha=1; cx.lineWidth=3; cx.beginPath();
        for(var i=0;i<=240;i++){ var q=v(i/240), r=c[1]?P(i/240,q,0):P(i/240,0,q); if(i) cx.lineTo(r[0],r[1]); else cx.moveTo(r[0],r[1]); } cx.stroke();
      });
      cx.strokeStyle=cx.fillStyle=col("--ink2"); cx.lineWidth=2; var a=P(-.05,0,0), b=P(1.08,0,0); flecha(cx,a[0],a[1],b[0],b[1],10);
      texto(cx,"campo eléctrico E",12,18,col("--coral")); texto(cx,"campo magnético B",12,36,col("--pri")); texto(cx,"avanza a c →",W-12,H-16,col("--ink2"),"right");
    }
    segmento($("w-pre"),"f",function(f){ $("w-f").value=f; dibuja(); });
    alCambiar(["w-f","w-e"],dibuja);
    motor("onda","w-play",function(dt){ fase+=dt*.35; dibuja(); },true); dibuja();
  })();
});
