// When you add a portfolio interaction, write a short comment explaining
// what a visitor does and what changes on the page.

const waterCanvas = document.querySelector("#water-effect");
const waterContext = waterCanvas?.getContext("2d");
const causticCanvas = document.createElement("canvas");
const causticContext = causticCanvas.getContext("2d");

if (!waterCanvas || !waterContext || !causticContext) {
  console.error("The animated water effect could not start; showing the CSS background.");
} else {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const causticScale = 0.25;

  let waterWidth = 0;
  let waterHeight = 0;
  let animationFrame = 0;
  let latestTime = 0;
  let lastDrawTime = -Infinity;
  let causticImage;
  let sandPattern;

  function shorelineAt(x, seconds, shorelineY) {
    return shorelineY
      + Math.sin(x * 0.005 + seconds * 0.28) * 7
      + Math.sin(x * 0.017 - seconds * 0.43) * 2.5
      + Math.sin(x * 0.041 + seconds * 0.19) * 0.7;
  }

  function traceWaterEdge(seconds, shorelineY) {
    waterContext.beginPath();
    waterContext.moveTo(0, 0);
    waterContext.lineTo(waterWidth, 0);

    for (let x = waterWidth; x >= 0; x -= 10) {
      waterContext.lineTo(x, shorelineAt(x, seconds, shorelineY));
    }

    waterContext.closePath();
  }

  function drawShellDetails(shorelineY) {
    const beachHeight = waterHeight - shorelineY;
    if (beachHeight <= 0) {
      return;
    }

    const shellPositions = [
      [0.18, 0.34, -0.35],
      [0.39, 0.68, 0.25],
      [0.62, 0.4, -0.2],
      [0.81, 0.73, 0.45],
      [0.92, 0.2, -0.5]
    ];
    const scale = Math.max(0.7, Math.min(1.1, waterWidth / 900));

    shellPositions.forEach(([xRatio, depth, angle]) => {
      const x = waterWidth * xRatio;
      const y = shorelineY + beachHeight * depth;
      if (y < 0 || y > waterHeight) {
        return;
      }

      waterContext.save();
      waterContext.translate(x, y);
      waterContext.rotate(angle);
      waterContext.scale(scale, scale);
      waterContext.fillStyle = "rgba(255, 249, 229, 0.78)";
      waterContext.strokeStyle = "rgba(158, 127, 79, 0.48)";
      waterContext.lineWidth = 0.7;
      waterContext.beginPath();
      waterContext.moveTo(-4, 2);
      waterContext.quadraticCurveTo(-5, -4, -2, -6);
      waterContext.quadraticCurveTo(0, -8, 2, -6);
      waterContext.quadraticCurveTo(5, -4, 4, 2);
      waterContext.quadraticCurveTo(0, 4, -4, 2);
      waterContext.fill();
      waterContext.stroke();

      for (let rib = -2; rib <= 2; rib += 1) {
        waterContext.beginPath();
        waterContext.moveTo(0, 2);
        waterContext.quadraticCurveTo(rib * 1.1, -2, rib * 1.3, -5);
        waterContext.stroke();
      }
      waterContext.restore();
    });
  }

  function drawCaustics(seconds) {
    const data = causticImage.data;

    for (let y = 0; y < causticCanvas.height; y += 1) {
      const screenY = y / causticScale;
      for (let x = 0; x < causticCanvas.width; x += 1) {
        const screenX = x / causticScale;
        const warpedX = screenX
          + Math.sin(screenY * 0.012 + seconds * 0.55) * 22
          + Math.sin((screenX + screenY) * 0.006 - seconds * 0.3) * 12;
        const warpedY = screenY
          + Math.sin(screenX * 0.011 - seconds * 0.42) * 17
          + Math.sin((screenX - screenY) * 0.008 + seconds * 0.24) * 10;
        const waveA = Math.sin(warpedX * 0.025 + seconds * 0.2);
        const waveB = Math.sin(warpedY * 0.031 - seconds * 0.17);
        const brightness = Math.pow(Math.max(0, waveA * waveB - 0.38) / 0.62, 1.7);
        const index = (y * causticCanvas.width + x) * 4;

        data[index] = 224;
        data[index + 1] = 255;
        data[index + 2] = 245;
        data[index + 3] = brightness * 190;
      }
    }

    causticContext.putImageData(causticImage, 0, 0);
  }

  function resizeWaterCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    waterWidth = window.innerWidth;
    waterHeight = window.innerHeight;
    waterCanvas.width = waterWidth * pixelRatio;
    waterCanvas.height = waterHeight * pixelRatio;
    waterContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    causticCanvas.width = Math.max(1, Math.ceil(waterWidth * causticScale));
    causticCanvas.height = Math.max(1, Math.ceil(waterHeight * causticScale));
    causticImage = causticContext.createImageData(causticCanvas.width, causticCanvas.height);

    if (reducedMotion.matches) {
      drawWater(latestTime);
    }
  }

  // Scrolling brings a gently moving sandy shoreline into view beneath the animated lagoon water.
  function drawWater(time = 0) {
    if (!reducedMotion.matches && time - lastDrawTime < 1000 / 30) {
      animationFrame = window.requestAnimationFrame(drawWater);
      return;
    }

    latestTime = time;
    lastDrawTime = time;
    const seconds = time / 1000;
    waterContext.clearRect(0, 0, waterWidth, waterHeight);

    const scrollRange = document.documentElement.scrollHeight - waterHeight;
    const scrollProgress = scrollRange > 0 ? window.scrollY / scrollRange : 0;
    const shorelineY = waterHeight * (1.12 - scrollProgress * 0.94);

    waterContext.save();
    traceWaterEdge(seconds, shorelineY);
    waterContext.clip();

    const waterGradient = waterContext.createLinearGradient(0, 0, 0, waterHeight);
    waterGradient.addColorStop(0, "#c8f7e9");
    waterGradient.addColorStop(0.42, "#90e5d9");
    waterGradient.addColorStop(0.78, "#45c1c5");
    waterGradient.addColorStop(1, "#218fad");
    waterContext.fillStyle = waterGradient;
    waterContext.fillRect(0, 0, waterWidth, waterHeight);
    drawCaustics(seconds);
    waterContext.globalCompositeOperation = "screen";
    waterContext.globalAlpha = 0.78;
    waterContext.drawImage(causticCanvas, 0, 0, waterWidth, waterHeight);
    waterContext.globalAlpha = 1;

    waterContext.restore();

    waterContext.beginPath();
    waterContext.moveTo(0, shorelineAt(0, seconds, shorelineY));
    for (let x = 24; x <= waterWidth; x += 24) {
      waterContext.lineTo(x, shorelineAt(x, seconds, shorelineY));
    }
    waterContext.lineTo(waterWidth, waterHeight);
    waterContext.lineTo(0, waterHeight);
    waterContext.closePath();

    const sandGradient = waterContext.createLinearGradient(0, shorelineY, 0, waterHeight);
    sandGradient.addColorStop(0, "#f5e7bf");
    sandGradient.addColorStop(0.35, "#ead4a1");
    sandGradient.addColorStop(1, "#d4b77f");
    waterContext.fillStyle = sandGradient;
    waterContext.fill();

    waterContext.save();
    waterContext.beginPath();
    waterContext.moveTo(0, shorelineAt(0, seconds, shorelineY));
    for (let x = 10; x <= waterWidth; x += 10) {
      waterContext.lineTo(x, shorelineAt(x, seconds, shorelineY));
    }
    waterContext.lineTo(waterWidth, waterHeight);
    waterContext.lineTo(0, waterHeight);
    waterContext.closePath();
    waterContext.clip();
    waterContext.globalAlpha = 0.2;
    waterContext.globalCompositeOperation = "multiply";
    waterContext.fillStyle = sandPattern;
    waterContext.fillRect(0, 0, waterWidth, waterHeight);
    waterContext.restore();
    drawShellDetails(shorelineY);

    waterContext.beginPath();
    waterContext.moveTo(0, shorelineAt(0, seconds, shorelineY));
    for (let x = 10; x <= waterWidth; x += 10) {
      waterContext.lineTo(x, shorelineAt(x, seconds, shorelineY));
    }
    waterContext.strokeStyle = "rgba(255, 255, 245, 0.78)";
    waterContext.lineWidth = 5;
    waterContext.shadowColor = "rgba(255, 255, 255, 0.7)";
    waterContext.shadowBlur = 12;
    waterContext.stroke();
    waterContext.shadowBlur = 0;
    waterContext.strokeStyle = "rgba(255, 255, 255, 0.4)";
    waterContext.lineWidth = 1;
    waterContext.stroke();

    if (!reducedMotion.matches) {
      animationFrame = window.requestAnimationFrame(drawWater);
    }
  }

  window.addEventListener("resize", resizeWaterCanvas);
  window.addEventListener("scroll", () => {
    if (reducedMotion.matches) {
      drawWater(latestTime);
    }
  }, { passive: true });
  reducedMotion.addEventListener("change", () => {
    window.cancelAnimationFrame(animationFrame);
    drawWater(latestTime);
  });
  const sandCanvas = document.createElement("canvas");
  sandCanvas.width = 128;
  sandCanvas.height = 128;
  const sandContext = sandCanvas.getContext("2d");
  const sandImage = sandContext.createImageData(sandCanvas.width, sandCanvas.height);
  for (let index = 0; index < sandImage.data.length; index += 4) {
    sandImage.data[index] = 130;
    sandImage.data[index + 1] = 104;
    sandImage.data[index + 2] = 64;
    sandImage.data[index + 3] = Math.random() * 48;
  }
  sandContext.putImageData(sandImage, 0, 0);
  sandPattern = waterContext.createPattern(sandCanvas, "repeat");
  resizeWaterCanvas();
  drawWater();
}
