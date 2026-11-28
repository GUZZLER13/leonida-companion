/* Draw the original Leonida atlas from attributed Open GTA 6 Map geometry. */
(function (root) {
  "use strict";
  const palettes = {
    dark: { sea: "#062a39", land: "#396639", shore: "#4be1d1", minor: "#78946e", street: "#b6b6a8", main: "#d8c5a8", highway: "#e4b650" },
    light: { sea: "#b3e5e6", land: "#d5e4bf", shore: "#59a99f", minor: "#9aa993", street: "#ffffff", main: "#fffbed", highway: "#c4984e" },
  };
  const weights = { minor: .45, street: .60, main: .90, highway: 1.25 };

  function draw(ctx, atlas, view, width, height, theme) {
    const style = palettes[theme] || palettes.dark;
    const scale = view.scale;
    const left = view.x - width / (2 * scale), top = view.y - height / (2 * scale);
    const right = left + width / scale, bottom = top + height / scale;
    const visible = ([minX, minY, maxX, maxY]) => minX <= right && minY <= bottom && maxX >= left && maxY >= top;
    const trace = (lines, close = false) => {
      for (const line of lines) {
        const head = line[0];
        ctx.moveTo((head[0] - left) * scale, (head[1] - top) * scale);
        for (let i = 1; i < line.length; i++) ctx.lineTo((line[i][0] - left) * scale, (line[i][1] - top) * scale);
        if (close) ctx.closePath();
      }
    };
    const light=theme==="light";
    const ocean=ctx.createLinearGradient(0,0,width,height);
    ocean.addColorStop(0,light?"#c5eeee":"#0b4551");
    ocean.addColorStop(.5,style.sea);
    ocean.addColorStop(1,light?"#92cbd2":"#031b2d");
    ctx.fillStyle = ocean;
    ctx.fillRect(0, 0, width, height);
    const detail=atlas.surface||{};
    const layerColors=light?{shallow:"#8cd9d3",park:"#a7c78c",urban:"#ded1cf",paved:"#b3b9b5",building:"#b1a8b6",sand:"#f6e4b4"}:{shallow:"#13898c",park:"#234a30",urban:"#6e667a",paved:"#8a8791",building:"#b0a2b5",sand:"#e1c386"};
    const layer=(name)=>{ctx.fillStyle=layerColors[name];ctx.beginPath();for(const area of detail[name]||[])if(visible(area))trace(area[4],true);ctx.fill("evenodd")};
    layer("shallow");
    const terrain=ctx.createLinearGradient(0,0,width,height);
    terrain.addColorStop(0,light?"#e5e8bd":"#4b7339");terrain.addColorStop(.52,style.land);terrain.addColorStop(1,light?"#bad7aa":"#284f32");
    ctx.fillStyle = terrain;
    ctx.strokeStyle = style.shore;
    ctx.lineWidth = .7;
    ctx.beginPath();
    for (const area of atlas.land) if (visible(area)) trace(area[4], true);
    ctx.save();
    if(!light){ctx.shadowColor="#16dfd2";ctx.shadowBlur=9;ctx.strokeStyle="#178a91";ctx.lineWidth=3;ctx.stroke()}
    ctx.restore();ctx.fill("evenodd");ctx.stroke();
    for(const name of ["park","urban","paved","sand","building"])if(name!=="building"||scale>=.45)layer(name);
    ctx.lineJoin = "round";ctx.lineCap = "round";
    for (const [kind, weight] of Object.entries(weights)) {
      if ((kind === "minor" && scale < 1.15) || (kind === "street" && scale < .38)) continue;
      ctx.beginPath();
      for (const road of atlas.roads[kind] || []) if (visible(road)) trace(road[4]);
      if(kind==="main"||kind==="highway"){ctx.strokeStyle=light?"#a58c6b":"#344032";ctx.lineWidth=weight+1.2;ctx.stroke()}
      ctx.strokeStyle = style[kind];
      ctx.lineWidth = weight * Math.min(1.7, Math.max(1, scale / 3));
      ctx.stroke();
    }
    const placed=[];ctx.font="600 "+(scale>=2?12:10)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";ctx.lineWidth=3;ctx.strokeStyle=light?"#f8f4e9d9":"#0b2433d9";ctx.fillStyle=light?"#253b40":"#ffffff";
    for(const p of atlas.labels||[]){const x=(p.x-left)*scale,y=(p.y-top)*scale,tw=ctx.measureText(p.name).width;if(x-tw/2<8||x+tw/2>width-8||y<10||y>height-10||placed.some(b=>Math.abs(x-b.x)<(tw+b.w)/2+8&&Math.abs(y-b.y)<17))continue;placed.push({x,y,w:tw});ctx.strokeText(p.name,x,y);ctx.fillText(p.name,x,y)}
  }

  root.LeonidaGeography = { draw };
})(globalThis);
