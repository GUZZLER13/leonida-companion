/* Draw the original Leonida atlas from attributed Open GTA 6 Map geometry. */
(function (root) {
  "use strict";
  const palettes = {
    dark: { sea: "#162a31", land: "#263b3b", shore: "#577371", minor: "#586966", street: "#78827b", main: "#aeb5a1", highway: "#d8d1a5" },
    light: { sea: "#c8e6e8", land: "#e8e9d8", shore: "#a4b8ab", minor: "#adb5a1", street: "#ffffff", main: "#fffbed", highway: "#cfab72" },
  };
  const weights = { minor: .65, street: .9, main: 1.3, highway: 1.9 };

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
    ctx.fillStyle = style.sea;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = style.land;
    ctx.strokeStyle = style.shore;
    ctx.lineWidth = .7;
    ctx.beginPath();
    for (const area of atlas.land) if (visible(area)) trace(area[4], true);
    ctx.fill("evenodd");ctx.stroke();
    ctx.lineJoin = "round";ctx.lineCap = "round";
    for (const [kind, weight] of Object.entries(weights)) {
      if ((kind === "minor" && scale < 2.4) || (kind === "street" && scale < .7)) continue;
      ctx.beginPath();
      for (const road of atlas.roads[kind] || []) if (visible(road)) trace(road[4]);
      ctx.strokeStyle = style[kind];
      ctx.lineWidth = weight * Math.min(1.7, Math.max(1, scale / 3));
      ctx.stroke();
    }
  }

  root.LeonidaGeography = { draw };
})(globalThis);
