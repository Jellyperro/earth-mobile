/**
 * 姓名：傅若涵 | 学号：24001010929 | 时间：2026-12-12 | 大模型：DeepSeek-V4.1-Flash
 * 感知哈希（aHash）：Canvas 8×8 灰度指纹、汉明距离、相似影像检索与结果面板
 */

(function (fuWindow) {
  'use strict';

  var fuCacheKey = 'fu_ahash_cache';
  var fuHashBits = 64;
  var fuHexLength = 16;
  var fuMemCache = null;
  var fuPending = {};
  var fuPopcount = [0, 1, 1, 2, 1, 2, 2, 3, 1, 2, 2, 3, 2, 3, 3, 4];
  var fuModalState = { fuMask: null, fuKeyHandler: null };

  /* ---------- 指纹缓存（内存 + localStorage） ---------- */
  function fu_ahash_cache() {
    if (fuMemCache) {
      return fuMemCache;
    }
    fuMemCache = {};
    try {
      var fuRaw = fuWindow.localStorage.getItem(fuCacheKey);
      var fuParsed = fuRaw ? JSON.parse(fuRaw) : null;
      if (fuParsed && typeof fuParsed === 'object') {
        Object.keys(fuParsed).forEach(function (fuKey) {
          var fuValue = fuParsed[fuKey];
          if (typeof fuValue === 'string' && fuValue.length === fuHexLength) {
            fuMemCache[fuKey] = fuValue;
          }
        });
      }
      console.log('[aHash] 已载入本地指纹缓存', Object.keys(fuMemCache).length, '条');
    } catch (fuErr) {
      console.error('[aHash] 读取本地指纹缓存失败', fuErr);
      fuMemCache = {};
    }
    return fuMemCache;
  }

  function fu_ahash_save_cache() {
    try {
      fuWindow.localStorage.setItem(fuCacheKey, JSON.stringify(fu_ahash_cache()));
    } catch (fuErr) {
      console.error('[aHash] 写入本地指纹缓存失败', fuErr);
    }
  }

  /* ---------- 计算单张图片指纹 ---------- */
  function fu_ahash_of_image(fuImg) {
    var fuCanvas = document.createElement('canvas');
    fuCanvas.width = 8;
    fuCanvas.height = 8;
    var fuCtx = fuCanvas.getContext('2d');
    if (!fuCtx) {
      throw new Error('当前浏览器不支持 Canvas 2D，无法计算影像指纹');
    }

    fuCtx.drawImage(fuImg, 0, 0, 8, 8);
    var fuPixels = fuCtx.getImageData(0, 0, 8, 8).data;
    var fuGray = [];
    var fuSum = 0;
    var fuI;

    for (fuI = 0; fuI < fuHashBits; fuI += 1) {
      var fuOffset = fuI * 4;
      var fuGrayValue = 0.299 * fuPixels[fuOffset] + 0.587 * fuPixels[fuOffset + 1] + 0.114 * fuPixels[fuOffset + 2];
      fuGray.push(fuGrayValue);
      fuSum += fuGrayValue;
    }

    var fuAvg = fuSum / fuHashBits;
    var fuBits = '';
    for (fuI = 0; fuI < fuHashBits; fuI += 1) {
      fuBits += fuGray[fuI] >= fuAvg ? '1' : '0';
    }

    var fuHex = '';
    for (fuI = 0; fuI < fuHexLength; fuI += 1) {
      fuHex += parseInt(fuBits.slice(fuI * 4, fuI * 4 + 4), 2).toString(16);
    }
    return fuHex;
  }

  /* ---------- 加载图片并取指纹（带缓存） ---------- */
  function fu_ahash_load(fuSrc) {
    return new Promise(function (fuResolve, fuReject) {
      if (!fuSrc) {
        fuReject(new Error('缺少图片地址'));
        return;
      }

      var fuCache = fu_ahash_cache();
      if (fuCache[fuSrc]) {
        fuResolve(fuCache[fuSrc]);
        return;
      }
      if (fuPending[fuSrc]) {
        fuPending[fuSrc].then(fuResolve, fuReject);
        return;
      }

      var fuPromise = new Promise(function (fuInnerResolve, fuInnerReject) {
        var fuImg = new fuWindow.Image();
        fuImg.onload = function () {
          try {
            var fuHash = fu_ahash_of_image(fuImg);
            fuCache[fuSrc] = fuHash;
            fu_ahash_save_cache();
            fuInnerResolve(fuHash);
          } catch (fuErr) {
            console.error('[aHash] 计算影像指纹失败', fuSrc, fuErr);
            fuInnerReject(fuErr);
          }
        };
        fuImg.onerror = function () {
          console.error('[aHash] 影像加载失败', fuSrc);
          fuInnerReject(new Error('影像加载失败：' + fuSrc));
        };
        fuImg.src = fuSrc;
      });

      fuPending[fuSrc] = fuPromise;
      fuPromise.then(function (fuHash) {
        delete fuPending[fuSrc];
        fuResolve(fuHash);
      }, function (fuErr) {
        delete fuPending[fuSrc];
        fuReject(fuErr);
      });
    });
  }

  /* ---------- 汉明距离与相似度 ---------- */
  function fu_ahash_hamming(fuHexA, fuHexB) {
    if (typeof fuHexA !== 'string' || typeof fuHexB !== 'string' ||
        fuHexA.length !== fuHexLength || fuHexB.length !== fuHexLength) {
      console.error('[aHash] 指纹格式不合法，无法比较', fuHexA, fuHexB);
      return fuHashBits;
    }

    var fuDistance = 0;
    for (var fuI = 0; fuI < fuHexLength; fuI += 1) {
      var fuLeft = parseInt(fuHexA.charAt(fuI), 16);
      var fuRight = parseInt(fuHexB.charAt(fuI), 16);
      if (isNaN(fuLeft) || isNaN(fuRight)) {
        console.error('[aHash] 指纹包含非法字符', fuHexA, fuHexB);
        return fuHashBits;
      }
      fuDistance += fuPopcount[fuLeft ^ fuRight];
    }
    return fuDistance;
  }

  function fu_ahash_similarity(fuHexA, fuHexB) {
    var fuDistance = fu_ahash_hamming(fuHexA, fuHexB);
    var fuScore = (fuHashBits - fuDistance) / fuHashBits * 100;
    return Math.round(fuScore * 10) / 10;
  }

  /* ---------- 影像条目工具 ---------- */
  function fu_similar_src(fuItem) {
    if (typeof fuItem === 'string') {
      return fuItem;
    }
    if (fuItem && typeof fuItem === 'object') {
      return fuItem.fu_image || fuItem.fu_src || '';
    }
    return '';
  }

  function fu_similar_title(fuItem) {
    if (fuItem && typeof fuItem === 'object' && fuItem.fu_title) {
      return fuItem.fu_title;
    }
    return '未命名影像';
  }

  function fu_similar_id(fuItem) {
    if (fuItem && typeof fuItem === 'object' && fuItem.fu_id !== undefined && fuItem.fu_id !== null) {
      return fuItem.fu_id;
    }
    return 0;
  }

  function fu_similar_normalize(fuList) {
    var fuResult = [];
    var fuSeen = {};
    if (!Array.isArray(fuList)) {
      return fuResult;
    }
    fuList.forEach(function (fuItem) {
      var fuSrc = fu_similar_src(fuItem);
      if (!fuSrc || fuSeen[fuSrc]) {
        return;
      }
      fuSeen[fuSrc] = true;
      fuResult.push(fuItem);
    });
    return fuResult;
  }

  function fu_similar_find_item(fuList, fuSrc) {
    var fuItems = fu_similar_normalize(fuList);
    var fuFound = null;
    fuItems.forEach(function (fuItem) {
      if (!fuFound && fu_similar_src(fuItem) === fuSrc) {
        fuFound = fuItem;
      }
    });
    return fuFound;
  }

  /* ---------- 相似影像检索 ---------- */
  function fu_find_similar(fuTargetSrc, fuList, fuLimit) {
    var fuMax = Number(fuLimit) > 0 ? Number(fuLimit) : 4;
    var fuStartedAt = new Date().getTime();
    var fuCandidates = fu_similar_normalize(fuList).filter(function (fuItem) {
      return fu_similar_src(fuItem) !== fuTargetSrc;
    });

    return fu_ahash_load(fuTargetSrc).then(function (fuTargetHash) {
      var fuTasks = fuCandidates.map(function (fuItem) {
        var fuSrc = fu_similar_src(fuItem);
        return fu_ahash_load(fuSrc).then(function (fuHash) {
          return { fu_src: fuSrc, fu_hash: fuHash };
        }).catch(function (fuErr) {
          console.error('[aHash] 跳过无法计算的影像', fuSrc, fuErr);
          return null;
        });
      });

      return Promise.all(fuTasks).then(function (fuRows) {
        var fuScored = fuRows.filter(function (fuRow) {
          return fuRow && fuRow.fu_hash;
        }).map(function (fuRow) {
          return {
            fu_src: fuRow.fu_src,
            fu_score: fu_ahash_similarity(fuTargetHash, fuRow.fu_hash)
          };
        }).sort(function (fuLeft, fuRight) {
          return fuRight.fu_score - fuLeft.fu_score;
        }).slice(0, fuMax);

        console.log('[aHash] 相似影像计算完成', fuTargetSrc, '候选 ' + fuCandidates.length + ' 张，耗时 ' +
          (new Date().getTime() - fuStartedAt) + 'ms', fuScored);
        return fuScored;
      });
    }).catch(function (fuErr) {
      console.error('[aHash] 相似影像检索失败', fuTargetSrc, fuErr);
      return [];
    });
  }

  /* ---------- 结果卡片 ---------- */
  function fu_similar_card_html(fuSrc, fuTitle, fuId, fuScore) {
    var fuScoreText = (Number(fuScore) || 0).toFixed(1);
    var fuSafeTitle = fu_escape(fuTitle || '未命名影像');
    var fuTag = fuId ? 'a' : 'div';
    var fuHref = fuId ? ' href="image-detail.html?id=' + encodeURIComponent(fuId) + '"' : '';

    return '<' + fuTag + ' class="fu_similar_card"' + fuHref + '>' +
        '<span class="fu_similar_card_media">' +
          '<img src="' + fu_escape(fuSrc || '') + '" alt="' + fuSafeTitle + '" loading="lazy">' +
        '</span>' +
        '<span class="fu_similar_card_body">' +
          '<span class="fu_similar_card_title">' + fuSafeTitle + '</span>' +
          '<span class="fu_similar_meter"><span class="fu_similar_meter_fill" style="width:' + fuScoreText + '%"></span></span>' +
          '<span class="fu_similar_score">相似度 ' + fuScoreText + '%</span>' +
        '</span>' +
      '</' + fuTag + '>';
  }

  /* ---------- 结果面板 ---------- */
  function fu_close_similar_modal() {
    var fuMask = fuModalState.fuMask;
    if (!fuMask) {
      return;
    }
    fuMask.classList.remove('fu_modal_open');
    document.body.classList.remove('fu_no_scroll');
    if (fuModalState.fuKeyHandler) {
      document.removeEventListener('keydown', fuModalState.fuKeyHandler);
    }
    fuModalState.fuMask = null;
    fuModalState.fuKeyHandler = null;

    fuWindow.setTimeout(function () {
      if (fuMask.parentNode) {
        fuMask.parentNode.removeChild(fuMask);
      }
    }, 320);
  }

  function fu_open_similar_modal(fuTargetSrc, fuTitle, fuList) {
    fu_close_similar_modal();

    var fuMask = document.createElement('div');
    fuMask.className = 'fu_modal_mask fu_similar_mask';
    fuMask.innerHTML =
      '<div class="fu_modal fu_similar_modal" role="dialog" aria-modal="true" aria-label="相似影像">' +
        '<div class="fu_modal_head">' +
          '<h3>与「' + fu_escape(fuTitle || '该影像') + '」相似的影像</h3>' +
          '<button class="fu_modal_close" type="button" id="fu_similar_close" aria-label="关闭">' +
            fu_icon('close') +
          '</button>' +
        '</div>' +
        '<div class="fu_modal_body" id="fu_similar_modal_body">' +
          fu_loading_html('正在计算影像指纹') +
        '</div>' +
        '<div class="fu_modal_foot">' +
          '<button class="fu_btn fu_btn_secondary fu_btn_sm" type="button" id="fu_similar_foot_close">关闭</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(fuMask);
    document.body.classList.add('fu_no_scroll');
    fuModalState.fuMask = fuMask;

    fuWindow.setTimeout(function () {
      if (fuModalState.fuMask === fuMask) {
        fuMask.classList.add('fu_modal_open');
      }
    }, 16);

    fuMask.addEventListener('click', function (fuEvent) {
      if (fuEvent.target === fuMask || fuEvent.target.closest('#fu_similar_close') ||
          fuEvent.target.closest('#fu_similar_foot_close')) {
        fu_close_similar_modal();
      }
    });

    var fuKeyHandler = function (fuEvent) {
      if (fuEvent.key === 'Escape') {
        fu_close_similar_modal();
      }
    };
    fuModalState.fuKeyHandler = fuKeyHandler;
    document.addEventListener('keydown', fuKeyHandler);

    var fuBody = fuMask.querySelector('#fu_similar_modal_body');

    fu_find_similar(fuTargetSrc, fuList, 4).then(function (fuResults) {
      if (fuModalState.fuMask !== fuMask) {
        console.log('[aHash] 结果面板已关闭，丢弃计算结果', fuTargetSrc);
        return;
      }
      if (!fuResults.length) {
        fuBody.innerHTML = fu_empty_html('暂无相似影像', '没有可比较的影像指纹，可能是图片加载失败。');
        return;
      }
      fuBody.innerHTML =
        '<div class="fu_similar_grid">' +
          fuResults.map(function (fuRow) {
            var fuItem = fu_similar_find_item(fuList, fuRow.fu_src);
            return fu_similar_card_html(fuRow.fu_src, fu_similar_title(fuItem), fu_similar_id(fuItem), fuRow.fu_score);
          }).join('') +
        '</div>' +
        '<p class="fu_similar_note">相似度由浏览器端 8×8 均值哈希（aHash）计算：把每张影像缩为 8×8 灰度图并生成 64 位指纹，比较指纹的汉明距离得出，100% 表示指纹完全一致。</p>';
    });
  }

  /* ---------- 导出到全局 ---------- */
  fuWindow.fu_ahash_of_image = fu_ahash_of_image;
  fuWindow.fu_ahash_load = fu_ahash_load;
  fuWindow.fu_ahash_hamming = fu_ahash_hamming;
  fuWindow.fu_ahash_similarity = fu_ahash_similarity;
  fuWindow.fu_find_similar = fu_find_similar;
  fuWindow.fu_similar_find_item = fu_similar_find_item;
  fuWindow.fu_similar_card_html = fu_similar_card_html;
  fuWindow.fu_open_similar_modal = fu_open_similar_modal;
  fuWindow.fu_close_similar_modal = fu_close_similar_modal;

})(window);
