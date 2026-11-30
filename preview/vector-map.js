/* Original Leonida atlas; attributed Open GTA 6 Map geometry (CC BY 4.0).
 * Styling only: road coordinates, topology and geographic evidence are unchanged. */
(function (root) {
  "use strict";
  const palettes = {
    dark: {
      sea:["#082a40","#04192c","#020e20"], coast:["#10475c","#157b85","#30c7b8"], shore:"#b4e0c5",
      land:["#315b32","#20482d","#142f23"], shallow:"#126c75", park:"#1b422b",
      urban:"#42394f", paved:"#61576f", building:"#82758e", sand:"#b6a57d",
      casing:"#152629", minor:"#657b60", street:"#a99cbd", main:"#e6c08a", highway:"#f5ce78", label:"#f4f8f5", halo:"#102831"
    },
    light: {
      sea:["#c7e9ec","#a0d7df","#79b8c9"], coast:["#86cad1","#75c3bd","#8ad5c9"], shore:"#669d87",
      land:["#dce4af","#b7d29e","#a6c69c"], shallow:"#8edbd2", park:"#a2c38b",
      urban:"#d8cbd4", paved:"#c0b9bf", building:"#b0a3b3", sand:"#f3e3b7",
      casing:"#7f8c7e", minor:"#919b82", street:"#fffdf8", main:"#fff7dd", highway:"#e3b254", label:"#233b40", halo:"#f6f4e9"
    }
  };
  const roads = [
    {kind:"minor", min:.95, full:2.7, width:.42, cap:1.5, casing:.55},
    {kind:"street", min:.24, full:1.35, width:.56, cap:2.2, casing:.7},
    {kind:"main", min:0, full:.55, width:.91, cap:3.1, casing:.85},
    {kind:"highway", min:0, full:.55, width:1.23, cap:4.3, casing:1.15}
  ];
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const winding=new WeakMap();
  function orientation(ring){
    if(winding.has(ring))return winding.get(ring);
    let a=0;for(let i=0,j=ring.length-1;i<ring.length;j=i++)a+=ring[j][0]*ring[i][1]-ring[i][0]*ring[j][1];
    const sign=a>=0?1:-1;winding.set(ring,sign);return sign;
  }
  function roadStyle(spec, scale) {
    if(scale<spec.min)return null;
    const fade=spec.min?clamp(.2+.8*(scale-spec.min)/(spec.full-spec.min),.2,1):1;
    const width=Math.min(spec.cap,spec.width*Math.max(.8,Math.pow(scale,.39)));
    return {width, casing:width+spec.casing*Math.min(2,Math.max(.55,Math.pow(scale,.28))), opacity:fade};
  }
  function draw(ctx, atlas, view, width, height, theme) {
    const style=palettes[theme]||palettes.dark, scale=view.scale, light=theme==="light";
    const left=view.x-width/(2*scale),top=view.y-height/(2*scale);
    const right=left+width/scale,bottom=top+height/scale,pad=16/scale;
    const visible=([x0,y0,x1,y1])=>x0<=right+pad&&y0<=bottom+pad&&x1>=left-pad&&y1>=top-pad;
    const X=x=>(x-left)*scale,Y=y=>(y-top)*scale;
    // Subpixel decimation is render-only; original points are retained in the atlas.
    // Keep both endpoints and never simplify close-up geometry.
    const tolerance=scale<1? .55:scale<3? .32:0;
    const trace=(lines,close=false)=>{
      for(const line of lines){
        if(!line.length)continue;
        ctx.moveTo(X(line[0][0]),Y(line[0][1]));
        let last=line[0];
        for(let i=1;i<line.length;i++){
          const p=line[i];
          if(i!==line.length-1&&tolerance&&Math.hypot(p[0]-last[0],p[1]-last[1])*scale<tolerance)continue;
          ctx.lineTo(X(p[0]),Y(p[1]));last=p;
        }
        if(close)ctx.closePath();
      }
    };
    const gradient=colors=>{
      // Fixed map-space lighting, not a gradient that slides when panning.
      const g=ctx.createLinearGradient(X(150),Y(190),X(680),Y(820));
      colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
    };
    const outline=(areas)=>{
      ctx.beginPath();for(const area of areas)if(visible(area))trace(area[4],true);
    };
    const fillAreas=(areas,color)=>{
      ctx.fillStyle=color;
      // Normalize exterior/interior winding, then batch with nonzero fill.
      // This preserves holes and avoids XOR cancellation between overlapping areas.
      ctx.beginPath();
      for(const area of areas)if(visible(area)){
        for(const [i,ring] of area[4].entries()){
          if(!ring.length)continue;
          const reverse=orientation(ring)!==(i===0?1:-1);
          const head=ring[reverse?ring.length-1:0];ctx.moveTo(X(head[0]),Y(head[1]));
          for(let j=1;j<ring.length;j++){const p=ring[reverse?ring.length-1-j:j];ctx.lineTo(X(p[0]),Y(p[1]))}
          ctx.closePath();
        }
      }
      ctx.fill("nonzero");
    };
    ctx.save();
    ctx.lineJoin="round";ctx.lineCap="round";
    ctx.fillStyle=gradient(style.sea);ctx.fillRect(0,0,width,height);
    const detail=atlas.surface||{};
    fillAreas(detail.shallow||[],style.shallow);
    // Narrow decorative shoreline bands: not bathymetric measurements.
    outline(atlas.land);
    const coastalWidth=clamp(Math.sqrt(scale)*2.2,1.6,4.2);
    for(const [i,factor] of (scale<2?[[0,2.6],[2,.65]]:[[0,2.6],[1,1.5],[2,.65]])){
      ctx.strokeStyle=style.coast[i];ctx.lineWidth=coastalWidth*factor;ctx.stroke();
    }
    fillAreas(atlas.land,gradient(style.land));
    for(const name of ["park","urban","paved","sand","building"]){
      if(name==="building"&&scale<.38)continue;
      ctx.globalAlpha=name==="building"?clamp(.38+scale*.24,.48,.94):1;
      fillAreas(detail[name]||[],style[name]);
    }
    ctx.globalAlpha=1;
    outline(atlas.land);ctx.strokeStyle=style.shore;ctx.lineWidth=clamp(.48*Math.sqrt(scale),.42,1.1);ctx.stroke();
    // Draw casings before interiors, so connected same-level roads meet cleanly.
    // Omit subpixel casings on smaller streets until the zoom makes them useful.
    // No inferred bridges, junctions, road links or elevation.
    const active=roads.map(spec=>({spec,paint:roadStyle(spec,scale)})).filter(x=>x.paint);
    for(const pass of ["casing","width"]){
      for(const {spec,paint} of active){
        if(pass==="casing"&&(spec.kind==="minor"&&scale<4||spec.kind==="street"&&scale<1.4))continue;
        ctx.beginPath();for(const road of atlas.roads[spec.kind]||[])if(visible(road))trace(road[4]);
        ctx.globalAlpha=paint.opacity*(pass==="casing"&&spec.kind==="minor"?.65:1);
        ctx.strokeStyle=pass==="casing"?style.casing:style[spec.kind];ctx.lineWidth=paint[pass];ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
    drawLabels(ctx,atlas,view,width,height,theme);
    ctx.restore();
  }
  function drawLabels(ctx,atlas,view,width,height,theme){
    const style=palettes[theme]||palettes.dark,scale=view.scale,placed=[];
    const X=x=>width/2+(x-view.x)*scale,Y=y=>height/2+(y-view.y)*scale;
    ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";ctx.lineWidth=3;
    ctx.strokeStyle=style.halo;ctx.fillStyle=style.label;
    for(const p of atlas.labels||[]){
      const size=scale>=2?12:10;
      ctx.font="600 "+size+"px system-ui";
      const x=X(p.x),y=Y(p.y),tw=ctx.measureText(p.name).width;
      if(x-tw/2<8||x+tw/2>width-8||y<10||y>height-10||placed.some(b=>Math.abs(x-b.x)<(tw+b.w)/2+8&&Math.abs(y-b.y)<17))continue;
      placed.push({x,y,w:tw});ctx.strokeText(p.name,x,y);ctx.fillText(p.name,x,y);
    }
    ctx.restore();
  }
  function rasterTransform(frame,view,width,height){
    const ratio=view.scale/frame.scale,w=frame.width*ratio,h=frame.height*ratio;
    const x=width/2+(frame.x-view.x)*view.scale-w/2,y=height/2+(frame.y-view.y)*view.scale-h/2;
    return {x,y,w,h,covered:x<=.01&&y<=.01&&x+w>=width-.01&&y+h>=height-.01,ratio};
  }
  // Deterministic colour-only treatment of the existing raster, not inferred geography.
  // The same RGB input always yields the same RGB output, across tile boundaries.
  function gradePixels(pixels){
    // Reference palette: midnight ocean, teal coastal contours, lush relief,
    // violet-grey city blocks. No added geometry and no inferred depth.
    for(let i=0;i<pixels.length;i+=4){
      const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
      const water=clamp((b-r-19)/55,0,1)*clamp((g-r-15)/45,0,1)*clamp((b-g+4)/24,0,1);
      const land=clamp((g-r-5)/33,0,1)*clamp((g-b+5)/24,0,1)*(1-water);
      // The dominant ungraded open-water RGB is 47,144,176.
      const distance=Math.hypot(r-47,g-144,b-176);
      const contour=clamp((distance-22)/85,0,1);
      const deep=water*(1-contour),coast=water*contour;
      const foliage=land*clamp((g-45)/80,0,1);
      const urban=(1-water)*(1-land)*clamp((b-r-2)/17,0,1)*clamp((r-90)/60,0,1)*clamp((235-r)/45,0,1);
      const blend=(base,d,c,l,u)=>base*(1-deep-coast-foliage-urban)+d*deep+c*coast+l*foliage+u*urban;
      pixels[i]=blend(r,3,Math.max(5,r*.22),r*.46,r*.57);
      pixels[i+1]=blend(g,23,Math.min(161,g*.82+14),Math.max(22,(g-90)*1.08+45),g*.54);
      pixels[i+2]=blend(b,40,Math.min(170,b*.76+14),b*.33,b*.72);
    }
    return pixels;
  }
  // Optional tropical rendering layer using existing attributed vector roads.
  // No new lines, guessed junctions or routing. The two community sources
  // may disagree; leave the unmodified HD mode available.
  function drawRoadHighlights(ctx,atlas,view,width,height){
    if(!atlas?.roads||!Number.isFinite(view.scale)||view.scale<=0)return;
    const s=view.scale,left=view.x-width/(2*s),top=view.y-height/(2*s);
    const right=left+width/s,bottom=top+height/s,pad=4/s;
    const visible=r=>r[0]<=right+pad&&r[1]<=bottom+pad&&r[2]>=left-pad&&r[3]>=top-pad;
    ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
    for(const kind of ["street","main","highway"]){
      if(kind==="street"&&s<1.8)continue;
      const spec=roads.find(r=>r.kind===kind),paint=roadStyle(spec,s);
      if(!paint)continue;
      ctx.beginPath();
      for(const road of atlas.roads[kind]||[])if(visible(road))for(const line of road[4]){
        if(line.length<2)continue;
        ctx.moveTo((line[0][0]-left)*s,(line[0][1]-top)*s);
        for(let i=1;i<line.length;i++)ctx.lineTo((line[i][0]-left)*s,(line[i][1]-top)*s);
      }
      ctx.strokeStyle=kind==="highway"?"#f4bb70":kind==="main"?"#eecba3":"#d9c9ed";
      ctx.globalAlpha=kind==="street"?.12:kind==="main"?.18:.23;
      ctx.lineWidth=paint.width+1.7;ctx.stroke();
      ctx.globalAlpha=kind==="street"?.30:kind==="main"?.55:.72;
      ctx.lineWidth=Math.max(.45,paint.width*.65);ctx.stroke();
    }
    ctx.restore();
  }
  // Decorative rim lighting on the actual source polygons, not generated coastlines.
  function drawCoastalHighlights(ctx,atlas,view,width,height){
    if(!atlas?.land?.length||!Number.isFinite(view.scale)||view.scale<=0)return;
    const s=view.scale,left=view.x-width/(2*s),top=view.y-height/(2*s);
    const right=left+width/s,bottom=top+height/s,pad=12/s;
    // At close range source disagreement is more apparent; preserve raster detail.
    const opacity=clamp(1-(s-.8)/2.6,0,1);
    if(!opacity)return;
    ctx.save();ctx.lineJoin="round";ctx.lineCap="round";
    ctx.beginPath();
    for(const area of atlas.land){
      if(area[0]>right+pad||area[1]>bottom+pad||area[2]<left-pad||area[3]<top-pad)continue;
      const ring=area[4]?.[0];if(!ring?.length)continue;
      ctx.moveTo((ring[0][0]-left)*s,(ring[0][1]-top)*s);
      for(let i=1;i<ring.length;i++)ctx.lineTo((ring[i][0]-left)*s,(ring[i][1]-top)*s);
      ctx.closePath();
    }
    for(const [color,weight,alpha] of [["#0ed5d7",5,.10],["#15c6ce",2.6,.18],["#52e4cb",1.15,.33],["#d6e49e",.48,.52]]){
      ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.globalAlpha=alpha*opacity;ctx.stroke();
    }
    ctx.restore();
  }
  // Select one extra source level where it fits a conservative visible tile
  // budget. No invented geometry, no additional files on disk.
  function rasterLevel(scale,dpr,width,height,min=0,max=6,tropical=false){
    const count=z=>(Math.ceil(width/(256/2**z*scale))+2)*(Math.ceil(height/(256/2**z*scale))+2);
    let z=Math.min(max,Math.max(min,Math.ceil(Math.log2(scale*dpr))));
    while(z>min&&count(z)>144)z--;
    if(tropical&&z<max&&count(z+1)<=96)z++;
    return z;
  }
  function gradeTile(bitmap){
    const canvas=document.createElement("canvas");
    canvas.width=bitmap.width;canvas.height=bitmap.height;
    const ctx=canvas.getContext("2d",{willReadFrequently:true});
    ctx.drawImage(bitmap,0,0);
    const data=ctx.getImageData(0,0,canvas.width,canvas.height);
    gradePixels(data.data);ctx.putImageData(data,0,0);
    return canvas;
  }
  root.LeonidaGeography={draw,roadStyle,roads,rasterTransform,gradePixels,gradeTile,drawLabels,drawRoadHighlights,drawCoastalHighlights,rasterLevel};
})(globalThis);