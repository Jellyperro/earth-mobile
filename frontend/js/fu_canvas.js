/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 首页 Canvas 背景动画：缓慢漂浮的萤火粒子与连线
 */
(function fu_init_canvas() {
  const fuCanvas = document.getElementById('fu_canvas');
  if (!fuCanvas) return;

  const fuCtx = fuCanvas.getContext('2d');
  let fuParticles = [];
  let fuWidth = 0;
  let fuHeight = 0;
  let fuFrame = 0;
  const fuMouse = { fu_x: -9999, fu_y: -9999 };

  function fu_resize() {
    const fuDpr = Math.min(window.devicePixelRatio || 1, 2);
    fuWidth = window.innerWidth;
    fuHeight = window.innerHeight;
    fuCanvas.width = fuWidth * fuDpr;
    fuCanvas.height = fuHeight * fuDpr;
    fuCanvas.style.width = `${fuWidth}px`;
    fuCanvas.style.height = `${fuHeight}px`;
    fuCtx.setTransform(fuDpr, 0, 0, fuDpr, 0, 0);
    fu_create_particles();
  }

  function fu_create_particles() {
    const fuCount = Math.min(Math.round((fuWidth * fuHeight) / 22000), 90);
    fuParticles = [];
    for (let fu_i = 0; fu_i < fuCount; fu_i += 1) {
      fuParticles.push({
        fu_x: Math.random() * fuWidth,
        fu_y: Math.random() * fuHeight,
        fu_r: Math.random() * 1.6 + 0.6,
        fu_vx: (Math.random() - 0.5) * 0.22,
        fu_vy: (Math.random() - 0.5) * 0.22,
        fu_alpha: Math.random() * 0.5 + 0.25
      });
    }
  }

  function fu_draw() {
    fuFrame += 1;
    fuCtx.clearRect(0, 0, fuWidth, fuHeight);

    fuParticles.forEach((fuPoint) => {
      fuPoint.fu_x += fuPoint.fu_vx;
      fuPoint.fu_y += fuPoint.fu_vy;

      if (fuPoint.fu_x < -20) fuPoint.fu_x = fuWidth + 20;
      if (fuPoint.fu_x > fuWidth + 20) fuPoint.fu_x = -20;
      if (fuPoint.fu_y < -20) fuPoint.fu_y = fuHeight + 20;
      if (fuPoint.fu_y > fuHeight + 20) fuPoint.fu_y = -20;

      const fuDx = fuPoint.fu_x - fuMouse.fu_x;
      const fuDy = fuPoint.fu_y - fuMouse.fu_y;
      const fuDist = Math.sqrt(fuDx * fuDx + fuDy * fuDy);
      const fuNear = fuDist < 140;

      fuCtx.beginPath();
      fuCtx.arc(fuPoint.fu_x, fuPoint.fu_y, fuNear ? fuPoint.fu_r * 1.8 : fuPoint.fu_r, 0, Math.PI * 2);
      fuCtx.fillStyle = fuNear
        ? `rgba(201, 164, 100, ${fuPoint.fu_alpha + 0.15})`
        : `rgba(168, 192, 138, ${fuPoint.fu_alpha})`;
      fuCtx.fill();
    });

    for (let fu_i = 0; fu_i < fuParticles.length; fu_i += 1) {
      for (let fu_j = fu_i + 1; fu_j < fuParticles.length; fu_j += 1) {
        const fuA = fuParticles[fu_i];
        const fuB = fuParticles[fu_j];
        const fuDx = fuA.fu_x - fuB.fu_x;
        const fuDy = fuA.fu_y - fuB.fu_y;
        const fuDistance = Math.sqrt(fuDx * fuDx + fuDy * fuDy);
        if (fuDistance < 130) {
          fuCtx.beginPath();
          fuCtx.moveTo(fuA.fu_x, fuA.fu_y);
          fuCtx.lineTo(fuB.fu_x, fuB.fu_y);
          fuCtx.strokeStyle = `rgba(168, 192, 138, ${(1 - fuDistance / 130) * 0.14})`;
          fuCtx.lineWidth = 0.6;
          fuCtx.stroke();
        }
      }
    }

    window.requestAnimationFrame(fu_draw);
  }

  window.addEventListener('resize', fu_resize);
  window.addEventListener('mousemove', (fuEvent) => {
    fuMouse.fu_x = fuEvent.clientX;
    fuMouse.fu_y = fuEvent.clientY;
  });
  window.addEventListener('mouseleave', () => {
    fuMouse.fu_x = -9999;
    fuMouse.fu_y = -9999;
  });

  fu_resize();
  fu_draw();
})();
