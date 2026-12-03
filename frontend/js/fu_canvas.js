/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 首页星空与轨道粒子背景：Canvas + requestAnimationFrame，尊重 prefers-reduced-motion
 */

(function (fuWindow) {
  'use strict';

  function fu_init_canvas() {
    var fuCanvas = document.getElementById('fu_star_canvas');
    if (!fuCanvas || !fuCanvas.getContext) {
      return;
    }

    var fuCtx = fuCanvas.getContext('2d');
    var fuReduceMotion = fuWindow.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var fuStars = [];
    var fuOrbits = [];
    var fuWidth = 0;
    var fuHeight = 0;
    var fuDpr = Math.min(fuWindow.devicePixelRatio || 1, 2);
    var fuFrameId = null;

    function fu_random(fuMin, fuMax) {
      return fuMin + Math.random() * (fuMax - fuMin);
    }

    function fu_resize() {
      var fuRect = fuCanvas.getBoundingClientRect();
      fuWidth = fuRect.width;
      fuHeight = fuRect.height;
      fuCanvas.width = Math.round(fuWidth * fuDpr);
      fuCanvas.height = Math.round(fuHeight * fuDpr);
      fuCtx.setTransform(fuDpr, 0, 0, fuDpr, 0, 0);
      fu_build();
    }

    function fu_build() {
      var fuStarTotal = Math.round((fuWidth * fuHeight) / 14000);
      fuStarTotal = Math.max(60, Math.min(fuStarTotal, 180));

      fuStars = [];
      for (var fuI = 0; fuI < fuStarTotal; fuI += 1) {
        fuStars.push({
          fuX: Math.random() * fuWidth,
          fuY: Math.random() * fuHeight * 0.92,
          fuRadius: fu_random(0.4, 1.5),
          fuAlpha: fu_random(0.15, 0.75),
          fuSpeed: fu_random(0.0008, 0.0032),
          fuPhase: Math.random() * Math.PI * 2
        });
      }

      fuOrbits = [
        { fuCx: fuWidth * 0.72, fuCy: fuHeight * 0.46, fuRx: fuWidth * 0.26, fuRy: fuHeight * 0.16, fuTilt: -0.32, fuAngle: 0.4, fuSpeed: 0.00022 },
        { fuCx: fuWidth * 0.7, fuCy: fuHeight * 0.5, fuRx: fuWidth * 0.34, fuRy: fuHeight * 0.21, fuTilt: 0.18, fuAngle: 2.1, fuSpeed: 0.00015 },
        { fuCx: fuWidth * 0.74, fuCy: fuHeight * 0.44, fuRx: fuWidth * 0.19, fuRy: fuHeight * 0.11, fuTilt: 0.62, fuAngle: 4.2, fuSpeed: 0.00028 }
      ];
    }

    function fu_draw_orbits(fuTime) {
      fuOrbits.forEach(function (fuOrbit) {
        fuCtx.save();
        fuCtx.translate(fuOrbit.fuCx, fuOrbit.fuCy);
        fuCtx.rotate(fuOrbit.fuTilt);
        fuCtx.beginPath();
        fuCtx.ellipse(0, 0, fuOrbit.fuRx, fuOrbit.fuRy, 0, 0, Math.PI * 2);
        fuCtx.strokeStyle = 'rgba(143, 179, 201, 0.12)';
        fuCtx.lineWidth = 1;
        fuCtx.stroke();

        var fuAngle = fuOrbit.fuAngle + (fuReduceMotion ? 0 : fuTime * fuOrbit.fuSpeed);
        var fuDotX = Math.cos(fuAngle) * fuOrbit.fuRx;
        var fuDotY = Math.sin(fuAngle) * fuOrbit.fuRy;

        fuCtx.beginPath();
        fuCtx.arc(fuDotX, fuDotY, 2.4, 0, Math.PI * 2);
        fuCtx.fillStyle = 'rgba(217, 164, 91, 0.85)';
        fuCtx.shadowColor = 'rgba(217, 164, 91, 0.8)';
        fuCtx.shadowBlur = 10;
        fuCtx.fill();
        fuCtx.shadowBlur = 0;

        fuCtx.beginPath();
        fuCtx.arc(fuDotX, fuDotY, 6, 0, Math.PI * 2);
        fuCtx.fillStyle = 'rgba(217, 164, 91, 0.08)';
        fuCtx.fill();
        fuCtx.restore();
      });
    }

    function fu_draw(fuTime) {
      fuCtx.clearRect(0, 0, fuWidth, fuHeight);

      fuStars.forEach(function (fuStar) {
        var fuTwinkle = fuReduceMotion ? 1 : 0.55 + Math.sin(fuTime * fuStar.fuSpeed + fuStar.fuPhase) * 0.45;
        fuCtx.beginPath();
        fuCtx.arc(fuStar.fuX, fuStar.fuY, fuStar.fuRadius, 0, Math.PI * 2);
        fuCtx.fillStyle = 'rgba(233, 236, 241, ' + (fuStar.fuAlpha * fuTwinkle).toFixed(3) + ')';
        fuCtx.fill();
      });

      fu_draw_orbits(fuTime || 0);
    }

    function fu_loop(fuTime) {
      fu_draw(fuTime);
      fuFrameId = fuWindow.requestAnimationFrame(fu_loop);
    }

    fu_resize();
    fu_draw(0);

    if (!fuReduceMotion) {
      fuFrameId = fuWindow.requestAnimationFrame(fu_loop);
    }

    var fuResizeTimer = null;
    fuWindow.addEventListener('resize', function () {
      fuWindow.clearTimeout(fuResizeTimer);
      fuResizeTimer = fuWindow.setTimeout(fu_resize, 180);
    });

    document.addEventListener('visibilitychange', function () {
      if (fuReduceMotion) {
        return;
      }
      if (document.hidden) {
        if (fuFrameId) {
          fuWindow.cancelAnimationFrame(fuFrameId);
          fuFrameId = null;
        }
      } else if (!fuFrameId) {
        fuFrameId = fuWindow.requestAnimationFrame(fu_loop);
      }
    });
  }

  fuWindow.fu_init_canvas = fu_init_canvas;

})(window);
