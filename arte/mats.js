// PistaLibre's own drawing of the three practice mats. Units: mm, origin at the top left, 2362 x 1143.
// Lines, zones and colors sit where the 2026 challenge needs them. Everything else (background, patterns, signs) is original.
export const W=2362,H=1143;
const INK='#12171e',PAPER='#fdfdfb',RED='#dc2a1a',GREEN='#2a7d3f',BLUE='#1a56b0',YELLOW='#ffea5a',NAVY='#1d2f6f',F='"Lexend Variable",system-ui,sans-serif';
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const kit=c=>{
  const R=(x0,y0,x1,y1,f)=>{c.fillStyle=f;c.fillRect(x0,y0,x1-x0,y1-y0)},C=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,7);c.fill()},
    B=(x0,y0,x1,y1,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x0,y0,x1-x0,y1-y0,r);c.fill()},
    S=(P,w,f,cap='butt')=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap=cap;c.lineJoin='round';c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke()},
    // smooth curve through the points
    V=(P,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.lineCap='butt';c.lineJoin='round';c.beginPath();c.moveTo(...P[0]);for(let i=0;i<P.length-1;i++){const a=P[i-1]||P[i],b=P[i],d=P[i+1],e=P[i+2]||d;c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1])}c.stroke()},
    G=(P,f)=>{c.fillStyle=f;c.beginPath();P.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.fill()},
    at=(x,y,g,fn)=>{c.save();c.translate(x,y);c.rotate(g*Math.PI/180);fn();c.restore()},
    T=(s,x,y,z,f,w=700)=>{c.font=`${w} ${z}px ${F}`;c.fillStyle=f;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)},
    dentro=(x0,y0,x1,y1,fn,r=0)=>{c.save();c.beginPath();c.roundRect(x0,y0,x1-x0,y1-y0,r);c.clip();fn();c.restore()},
    lineas=(x0,y0,x1,y1,g,paso,w,f)=>dentro(x0,y0,x1,y1,()=>{const l=Math.hypot(x1-x0,y1-y0);at((x0+x1)/2,(y0+y1)/2,g,()=>{for(let y=-l;y<l;y+=paso)R(-l,y,l,y+w,f)})}),
    // start square and the two signs
    salida=(x,y,n)=>{R(x-136.5,y-136.5,x+136.5,y+136.5,NAVY);R(x-125,y-125,x+125,y+125,PAPER);T('START',x,y-14,58,NAVY,800);B(x-78,y+32,x+78,y+72,20,NAVY);T(n,x,y+53,23,PAPER,600)},
    letrero=(x0,y0,x1,y1,a,b)=>{R(x0,y0,x1,y1,PAPER);const x=(x0+x1)/2,y=(y0+y1)/2;T(a,x,y-12,35,INK,800);T(b,x,y+25,15,'#4d5a64',500)},
    arbol=(x,y,r,a='#3f8747',b='#5aa35d')=>{C(x+5,y+6,r,'rgba(20,40,25,.22)');C(x,y,r,a);C(x-r*.22,y-r*.25,r*.6,b)};
  return{R,C,B,S,V,G,at,T,dentro,lineas,salida,letrero,arbol}};

export function elementary(c){
  const{R,C,B,S,at,dentro,lineas,salida,letrero,arbol}=kit(c),r=rng(3);
  // square: pale tiles and sound rings leaving the stage
  R(0,0,W,H,'#8b9699');for(let x=0;x<W;x+=118)for(let y=0;y<H;y+=118)if((x+y)/118%2)R(x,y,x+118,y+118,'#859093');
  c.strokeStyle='rgba(255,255,255,.17)';c.lineWidth=7;for(let q=470;q<2700;q+=95){c.beginPath();c.arc(150,571,q,-1.2,1.2);c.stroke()}
  const conf=['#e4572e','#f2b134','#3a86c8','#8e5bb5','#4aa96c'];for(let i=0;i<170;i++){const x=470+r()*1550,y=20+r()*1100;at(x,y,r()*180,()=>R(-7,-2.5,7,2.5,conf[r()*5|0]))}
  // gardens
  c.save();c.beginPath();c.rect(1180,0,W,323);c.clip();B(1160,-60,W+60,323,90,'#4d8b4e');for(let i=0;i<9;i++)arbol(1225+i*131,22,22);for(const x of[2020,2120,2220,2310])arbol(x,120,27);c.restore();
  B(2000,740,W+60,H+60,120,'#4d8b4e');for(const[x,y,q]of[[2240,935,34],[2310,1010,42],[2235,1075,30],[2330,1110,26],[2080,935,22]])arbol(x,y,q);
  // stage
  c.save();c.beginPath();c.moveTo(0,0);c.lineTo(400,0);c.quadraticCurveTo(500,410,400,822);c.lineTo(0,822);c.closePath();c.fillStyle='#8a5f47';c.fill();c.clip();for(let y=0;y<822;y+=41)R(0,y,520,y+2.5,'rgba(45,25,15,.35)');for(const y of[130,410,690]){C(330,y,62,'rgba(255,225,150,.20)');C(330,y,36,'rgba(255,225,150,.25)')}c.restore();
  R(160,0,166,822,'#2d4053');for(let y=20;y<820;y+=56)C(163,y,8,'#ffe9a3');
  // backstage
  R(0,819,400,H,'#d9d3c4');R(0,826,394,H,'#c98fc0');lineas(0,826,394,H,45,38,9,'rgba(255,255,255,.17)');B(120,915,335,1065,16,'#2f7f78');B(134,929,321,1051,10,'#3a938b');
  // equipment and target zones
  for(const[y,g]of[[207,9.8],[593,-9.8]])at(77,y,g,()=>R(-40,-103.5,40,103.5,'#b1b8b6'));
  R(37.5,352.5,85,447.5,INK);R(221,353,300,448,'#c3d62f');for(const[y,g]of[[68.5,20],[731.5,-20]])at(106.5,y,g,()=>R(-14.5,-24,14.5,24,BLUE));R(829.5,577,877.5,609,'#12b4ee');
  for(const y of[90,1053]){R(554.5,y-8,713.5,y+8,'#ff7d7a');for(const x of[585.5,682.5])R(x-8.5,y-16.5,x+8.5,y+16.5,'#ff7d7a')}
  // trailer with the four instrument spots
  B(1050,1008,1706,1120,14,'#2f5f7c');lineas(1056,1014,1700,1114,90,26,2,'rgba(255,255,255,.12)');B(955,1022,1046,1106,20,'#e8a33a');B(972,1032,1000,1096,8,'#2d4053');
  for(const[x,w]of[[1140,62],[1288,122],[1435.5,66],[1577,110]]){R(x-w/2-12,1021,x+w/2+12,1077,'#c9d0d2');R(x-w/2-6,1026,x+w/2+6,1072,INK);R(x-w/2+4,1034,x+w/2-4,1064,'#b3b5dd');R(x-w*.16,1034,x+w*.16,1064,'#e8e6f4')}
  // white lanes and black lines
  R(876.5,224,2312,323.5,PAPER);for(const x of[1181,1313,1445,1574,1709,1841]){R(x,140,x+99.5,240,PAPER);R(x,140,x+99.5,159.5,INK);R(x+40.3,150,x+59.8,280,INK)}
  R(877,263.5,2312,284,INK);R(877,223.5,896.5,323.5,INK);R(2292.5,223.5,2312,323.5,INK);
  R(876.5,777.5,2312,877.5,PAPER);for(const x of[1091,1238.5,1386.5,1526.5]){R(x,870,x+99.5,993,PAPER);R(x,973,x+99.5,993,INK);R(x+40,830,x+59.5,985,INK)}
  R(877,817.5,2312,838,INK);R(877,777.5,896.5,877.5,INK);R(2292.5,777.5,2312,877.5,INK);
  R(559.5,302,709,841,PAPER);R(624,315,644,830,INK);R(559.5,302,709,321.5,INK);R(559.5,821.5,709,841,INK);
  // notes
  for(const[q,x,y]of[[YELLOW,1065.5,592],[INK,1221,650],[RED,1381.5,616.5],[GREEN,1549,548],[BLUE,1690,484],[PAPER,1858,387.5]]){R(x-40,y-40,x+40,y+40,'#444c4c');R(x-24,y-24,x+24,y+24,q)}
  [1231,1363,1494.5,1626.5,1758.5,1890.5].forEach((x,i)=>R(x-16,67.5,x+16,99.5,i==2?RED:i==3?GREEN:'#9dd37e'));
  salida(2175,571.5,'Elementary');letrero(876,0,1096,170,'PistaLibre','Elementary practice mat');letrero(1940,973,2160,H,'PistaLibre','Independent project');
}

export function junior(c){
  const{R,C,B,V,G,at,dentro,lineas,salida,letrero,arbol}=kit(c),r=rng(11);
  // fields drawn as a contour map
  R(0,0,W,H,'#8dba6c');c.lineWidth=5;for(const[x,y,n]of[[830,330,9],[330,820,8],[1080,840,7],[1560,250,8],[1990,520,6]])for(let k=n;k;k--){c.fillStyle=`rgba(${k%2?'255,255,225':'70,120,60'},.055)`;c.strokeStyle='rgba(60,105,50,.20)';c.beginPath();for(let a=0;a<=64;a++){const g=a/64*6.2832,q=k*44*(1+.13*Math.sin(3*g+x)+.08*Math.sin(5*g+y));a?c.lineTo(x+q*1.25*Math.cos(g),y+q*Math.sin(g)):c.moveTo(x+q*1.25*Math.cos(g),y+q*Math.sin(g))}c.closePath();c.fill();c.stroke()}
  for(const[x,y]of[[700,250],[745,330],[690,385],[60,470],[120,520],[215,500],[60,650],[130,720],[230,640],[60,860],[150,930],[250,860],[620,760],[690,840],[800,740],[860,880],[960,720],[1060,780],[1120,680],[1440,250],[1500,330],[1400,400],[1420,800],[1500,860],[1980,190],[2060,170],[1960,950],[2300,150],[2310,940],[2310,1060],[1900,1080],[930,1080],[60,1080],[1080,300],[1000,370]])arbol(x,y,17+r()*11);
  // villages of the tower pieces
  for(const y of[208.5,356.5]){R(51,y-34,117.5,y+44,'#c9b8b0');R(61,y-23.5,108,y+23.5,RED)}for(const x of[231,377.3]){R(x-30,32,x+31,102,'#c9b8b0');R(x-23.5,38.5,x+23,86,YELLOW)}
  // walls with the tower targets
  B(1745,0,1858,440,6,'#7d8383');B(1755,690,1858,H,6,'#7d8383');B(1545,345,1760,462,6,'#7d8383');B(1555,680,1800,805,6,'#7d8383');
  for(const a of[[1745,0,1858,440],[1755,690,1858,H],[1545,345,1760,462],[1555,680,1800,805]]){lineas(...a,0,30,2.5,'rgba(30,38,40,.25)');lineas(...a,90,46,2.5,'rgba(30,38,40,.18)')}
  for(const y of[404,739]){R(1592.5,y-39.5,1671.5,y+39.5,'#ff9022');R(1608.5,y-23.5,1655.5,y+23.5,RED)}for(const y of[232,911]){R(1772.3,y-31.5,1835.3,y+31.5,'#ff9022');R(1780,y-24,1828,y+24,YELLOW)}
  // paved ground: herringbone inside the outline that the rules count
  const E=[[1915,786],[1894,759],[1893,737],[1914,736],[1925,729],[1925,422],[1891,419],[1917,394],[1899,394],[1884,381],[1876,348],[1905,328],[1917,325],[1927,307],[1980,299],[1981,289],[2006,275],[2016,275],[2029,282],[2035,294],[2075,291],[2076,338],[2267,338],[2268,262],[2355,234],[2355,761],[2350,764],[2352,781],[2335,789],[2326,789],[2317,801],[2302,806],[2283,801],[2270,803],[2266,780],[2076,780],[2075,815],[2050,817],[2041,828],[2029,833],[2008,828],[1990,829],[1975,812],[1970,796],[1952,798],[1930,787]].map(([x,y])=>[x,H-y]);
  G(E,'#b97d58');c.save();c.beginPath();E.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.clip();for(let i=-6;i<70;i++)for(let j=-6;j<70;j++){const x=1860+i*30,y=290+j*30;if(x>2380||y>930)break;at(x,y,45,()=>R(-19,-8,19,8,['#c4695a','#b95b50','#cf7a69'][(i*7+j*3+70)%3]))}c.restore();
  R(2077,261.5,2267,360.5,'#3e4444');R(2077.5,805,2267,904.5,'#b0c4e6');
  // places of the fixed pieces
  R(2278,434,2342,705,'#aab2b1');R(2302,470,2318,672,RED);for(const y of[460.5,667])R(2286.5,y,2333.5,y+15.5,RED);R(1969,25.5,2240,89,'#aab2b1');R(2005,64,2205,74,PAPER);for(const x of[1993,2200])R(x,33.5,x+16,81,PAPER);R(1917,863,1981,942,'#566f35');R(1935,880,1965,896,GREEN);R(1941,911,1957,927,GREEN);
  // road of the visitors
  c.lineWidth=66;c.strokeStyle='#a3a99f';c.beginPath();c.moveTo(232,H+40);c.quadraticCurveTo(232,1066,330,1066);c.lineTo(660,1066);c.quadraticCurveTo(748,1066,748,H+40);c.stroke();c.lineWidth=52;c.strokeStyle='#cfcab4';c.stroke();
  [RED,GREEN,BLUE,INK].forEach((q,i)=>{const x=313.3+i*115.4;R(x-31.6,1050.5,x+31.8,1081.5,q)});
  // museum and dig site
  R(879,0,1668.5,180,RED);R(898.5,0,1649,160,'#e9c8a6');lineas(898.5,100,1649,160,90,50,3,'rgba(120,70,40,.25)');R(898.5,134,1649,160,'#8a5f47');[RED,GREEN,INK,BLUE,YELLOW].forEach((q,i)=>{const x=1009.8+i*131.9;R(x-40,38,x+40,95,'#f7f6f0');R(x-23.6,47,x+23.6,94.5,q)});
  R(924,963,1623.5,H,GREEN);R(943.5,982.5,1604,H,'#c39768');dentro(943.5,982.5,1604,H,()=>{c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=2.5;c.setLineDash([14,9]);for(let x=1010;x<1604;x+=66){c.beginPath();c.moveTo(x,982);c.lineTo(x,H);c.stroke()}for(let y=1010;y<H;y+=66){c.beginPath();c.moveTo(943,y);c.lineTo(1604,y);c.stroke()}c.setLineDash([])});
  for(const x of[1075.8,1207.7,1339.7,1471.6]){R(x-23.6,1053.3,x+23.6,1100.5,'#3e4848');R(x-15.7,1061,x+15.7,1093,INK)}
  // white lanes
  R(205.5,126,401,175.5,PAPER);R(254.5,126,354.5,280,PAPER);R(148,185,198,380,PAPER);R(148,232,536,332,PAPER);R(436.5,232,536,440,PAPER);R(436.5,700,536,973,PAPER);R(281.5,923,691.5,993,PAPER);
  R(879,180,1668.5,226,PAPER);R(924,916.5,1623.5,963,PAPER);R(1803.5,421,1904,720.5,PAPER);
  const t=570.8,A=[[620,t],[700,t],[780,t],[820,570],[860,568.2],[900,565.2],[940,560],[980,551.5],[1020,541.2],[1060,536.8]],up=[...A,[1100,533],[1140,525.2],[1180,504.5],[1213,475],[1232.5,450],[1257.2,410],[1270.5,370],[1273.7,330],[1273.7,160]],me=[...A,[1100,540],[1140,553],[1180,565.5],[1220,581.5],[1260,595.8],[1300,610.2],[1340,620.8],[1360,623],[1380,621.5],[1420,607],[1460,584.5],[1500,566],[1540,554.5],[1568,551.5],[1580,552.2],[1620,560],[1660,566.2],[1700,569.7],[1740,t],[1910,t]],lo=[[1180,565.5],[1213,581],[1247,610],[1270,650],[1278.2,690],[1277,730],[1274.2,770],[1273.7,810],[1273.7,970]];
  for(const p of[up,me,lo])V(p,100,PAPER);
  // black lines
  R(205.5,106,401,126,INK);R(294.5,120,314.5,280,INK);R(128.5,185,148,380,INK);R(140,272.5,496,292.5,INK);R(476.5,272.5,496,440,INK);R(476.5,700,497,980,INK);R(281.5,973,691.5,993,INK);
  for(const p of[up,me,lo])V(p,19.7,INK);R(1904,421,1923.7,720.5,BLUE);R(879,160,1668.5,180,RED);R(924,963,1623.5,982.5,GREEN);
  salida(486.5,570.5,'Junior');letrero(576,0,796,170,'PistaLibre','Junior practice mat');letrero(1995.5,973,2215.5,H,'PistaLibre','Independent project');
}

export function senior(c){
  const{R,C,B,S,at,dentro,lineas,salida,letrero,arbol}=kit(c);
  const K='#8f9b9e',cal=['#2f6f8f','#e36a3d','#3f9a86','#e7b441','#7a5ba6','#c94f6d'];
  R(0,0,W,H,'#6fa05a');
  // city blocks: tiled roofs, each with its own pattern
  const techo=(x,y,w,h,q,g)=>{R(x+5,y+6,x+w+5,y+h+6,'rgba(20,30,35,.25)');R(x,y,x+w,y+h,q);dentro(x,y,x+w,y+h,()=>{if(g==0)for(let i=0;i<w+h;i+=20)S([[x+i,y],[x+i-h,y+h]],4,'rgba(255,255,255,.22)');if(g==1)for(let i=x+15;i<x+w;i+=30)for(let j=y+15;j<y+h;j+=30)C(i,j,8,'rgba(255,255,255,.28)');if(g==2)for(let i=0;i<w;i+=24)for(let j=0;j<h;j+=24)if((i+j)/24%2)R(x+i,y+j,x+i+24,y+j+24,'rgba(255,255,255,.20)');if(g==3){S([[x,y],[x+w,y+h]],4,'rgba(0,0,0,.25)');S([[x+w,y],[x,y+h]],4,'rgba(0,0,0,.25)')}});c.strokeStyle='rgba(20,30,35,.35)';c.lineWidth=3;c.strokeRect(x+1.5,y+1.5,w-3,h-3)};
  const calle=P=>{S(P,58,'#aab4b4');c.setLineDash([22,16]);S(P,3.5,PAPER);c.setLineDash([])};
  R(581,0,922,371,K);R(1438,0,1782,371,K);R(581,521,922,819,K);R(1457,521,1782,819,K);R(1012,679,1450,819,K);
  calle([[610,0],[610,340],[905,340],[905,190],[1540,190]]);calle([[1540,29],[W,29]]);calle([[250,82],[610,82]]);calle([[620,819],[620,560],[922,560]]);calle([[390,H],[390,948],[640,948]]);
  let n=0;for(const[x,y,w,h]of[[650,12,88,100],[748,12,130,62],[650,122,100,80],[760,84,70,118],[650,212,170,92],[1530,70,120,60],[1660,70,115,90],[1535,140,75,120],[1620,170,155,90],[1535,270,110,92],[1655,270,120,92],[660,600,110,90],[780,600,50,60],[660,700,110,110],[780,740,50,70],[930,752,76,62],[1016,690,82,122],[1262,690,120,55],[1262,752,120,60],[1390,770,55,42],[1465,530,60,60],[1465,775,122,38],[1535,530,52,100],[1535,640,52,125]])techo(x,y,w,h,cal[n%6],n++%4);
  for(const[x,y]of[[300,35],[370,38],[440,35],[520,38],[25,150],[28,240],[24,330],[28,420],[24,510],[28,600],[24,690],[28,775],[24,1115],[90,1118],[160,1115],[230,1118],[300,1115],[455,1020],[455,1100],[745,1000],[748,1065],[744,1120],[1330,40],[1390,60],[1330,110],[1400,130]])arbol(x,y,19);
  // yard of the mosaic tiles
  R(58,112,432,819,'#939f9f');lineas(58,112,66,819,45,14,7,INK);for(const y of[166,332,498,664])R(66,y,300,y+2,'rgba(30,40,42,.45)');R(186,112,188,819,'rgba(30,40,42,.45)');
  [[PAPER,159],[GREEN,318.5],[BLUE,478],[YELLOW,637.5]].forEach(([q,y])=>{for(const j of[0,63.8])for(const x of[107,171,234.7])R(x,y+j,x+31.6,y+j+31.7,q)});
  // parking and the ground of the tools
  R(1595,521.5,1780,819,'#b98f62');for(let x=1615;x<1780;x+=36)for(const y of[545,740])R(x,y,x+3,y+56,'#f1e6d2');
  R(775,920,1780,H,'#a6b1b1');R(1780,1021,2110,H,'#a6b1b1');for(let x=790;x<2110;x+=44)C(x,1128,4,'rgba(40,50,52,.25)');
  techo(1660,965,100,80,cal[2],1);techo(1810,1045,200,75,cal[4],2);
  for(const[x0,x1,y1]of[[805,975,1127],[1140,1217,1115],[1405,1562,1115]]){R(x0,1006,x1,y1,'#a5714f');lineas(x0,1006,x1,y1,0,22,2.5,'rgba(50,28,16,.4)');R(x0+(x1-x0)*.24,1033,x1-(x1-x0)*.24,y1-26,'#8a9595')}
  // cement stores
  R(2110,76,W,H,'#87949a');lineas(2316,76,W,H,90,14,2,'rgba(20,30,35,.18)');R(1930,271,2110,372,'#a6b1b1');R(1930,521,2110,622,'#a6b1b1');R(1930,771,2110,872,'#a6b1b1');
  R(2162,87,2311.8,306.3,YELLOW);R(2162,336.5,2311.8,556,GREEN);R(2162,586.7,2311.8,806,BLUE);R(2162,836.5,2311.8,1056,PAPER);
  // white lanes
  for(const y of[159,318.5,478,637.5])R(318,y,440,y+95.5,PAPER);R(431.5,159,581,920,PAPER);R(516,371.5,923,521.5,PAPER);R(1438,371.5,1790,521.5,PAPER);R(323,819.5,1790,920,PAPER);R(1780,121.5,1930,1021,PAPER);
  for(const y of[121.5,371.5,621.5,871.5])R(1925,y,2162,y+149.8,PAPER);R(1106.5,680,1255.8,830,PAPER);for(const x of[818.5,1106.5,1403])R(x,915,x+149.5,976,PAPER);
  // black lines
  for(const y of[159,318.5,478,637.5]){R(298,y,318,y+95.5,INK);R(310,y+37.7,505,y+57.7,INK)}R(496,196.5,516.5,870,INK);R(510,436.5,910,456.5,INK);R(903.5,371.5,923,521.5,INK);R(1438,371.5,1457.8,521.5,INK);R(1450,436.5,2150,456.5,INK);R(323,860,1866,880,INK);R(1846,186.7,1866,956,INK);
  for(const y of[186.7,686.7,936.7])R(1850,y,2150,y+19.8,INK);for(const y of[121.5,371.5,621.5,871.5])R(2142.3,y,2162,y+149.8,INK);
  R(1106.5,680,1255.8,699.3,INK);R(1171,690,1191.2,965,INK);for(const x of[883.3,1468.3])R(x,875,x+20,965,INK);for(const x of[818.5,1106.5,1403])R(x,956.5,x+149.5,976,INK);
  // four corners of the monument
  for(const[x,y,g,q]of[[909,200,0,RED],[1453,200,90,INK],[1453,693,180,RED],[909,693,270,INK]])at(x,y,g,()=>{R(-71.5,-71.5,71.5,-24,K);R(-71.5,-71.5,-24,71.5,K);R(-71.5,-71.5,71.5,-24,'#9aa5a6');R(-71.5,-71.5,-24,71.5,'#9aa5a6');R(-63.5,-63.7,63.5,-47.7,q);R(-63.5,-63.7,-47.5,63.5,q);R(-63.5,-47.8,-32,-32,q)});
  // mosaic
  R(1023,313,1339,580,'#b4bdbc');for(let x=1036;x<1339;x+=22)for(const y of[326,346,546,566])C(x,y,3,'rgba(60,70,72,.3)');R(1073,363.5,1289,529.5,PAPER);
  R(922.7,213.7,1022.8,679.2,BLUE);R(1339,213.7,1439,679.2,GREEN);R(1023,213.7,1339,313.5,PAPER);R(1023,580,1339,679.2,YELLOW);
  salida(186.4,956.4,'Senior');letrero(1071,0,1291,170,'PistaLibre','Senior practice mat');letrero(490,973,710,H,'PistaLibre','Independent project');
}
export const mats={elementary,junior,senior};
