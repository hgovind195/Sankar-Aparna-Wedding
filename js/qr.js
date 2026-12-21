/* Self-contained SVG QR Code Encoder (Byte mode, Version 1–10, ECC-L, Mask 0)
 * Generates crisp, scannable SVG QR codes with zero external CDN dependencies.
 */
(function () {
  var EXP = new Array(512);
  var LOG = new Array(256);

  (function initGaloisField() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      EXP[i] = x;
      LOG[x] = i;
      x <<= 1;
      if (x & 256) x ^= 285;
    }
    for (var j = 255; j < 512; j++) {
      EXP[j] = EXP[j - 255];
    }
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function rsGenPoly(ecLen) {
    var g = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(g.length + 1).fill(0);
      for (var j = 0; j < g.length; j++) {
        next[j] ^= g[j];
        next[j + 1] ^= gfMul(g[j], EXP[i]);
      }
      g = next;
    }
    return g;
  }

  function rsEncode(data, ecLen) {
    var gen = rsGenPoly(ecLen);
    var res = data.slice().concat(new Array(ecLen).fill(0));
    for (var i = 0; i < data.length; i++) {
      var coef = res[i];
      if (coef !== 0) {
        for (var j = 0; j < gen.length; j++) {
          res[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return res.slice(data.length);
  }

  // [totalDataBytes, ecBytesPerBlock, numBlocks] for ECC Level L
  var VERSIONS = [
    null,
    [19, 7, 1],
    [34, 10, 1],
    [55, 15, 1],
    [80, 20, 1],
    [108, 26, 1],
    [136, 18, 2],
    [156, 20, 2],
    [194, 24, 2],
    [232, 30, 2],
    [274, 18, 4]
  ];

  var ALIGN_POS = [
    null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]
  ];

  function encode(text) {
    var bytes = [];
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      bytes.push(c < 128 ? c : 63);
    }

    var ver = 1;
    for (var v = 1; v < VERSIONS.length; v++) {
      var cap = VERSIONS[v][0] - (v < 10 ? 2 : 3);
      if (bytes.length <= cap) {
        ver = v;
        break;
      }
    }

    var spec = VERSIONS[ver];
    var totalData = spec[0];
    var ecPerBlock = spec[1];
    var numBlocks = spec[2];
    var bits = [];

    function pushBits(val, len) {
      for (var bi = len - 1; bi >= 0; bi--) {
        bits.push((val >> bi) & 1);
      }
    }

    pushBits(4, 4); // Byte mode
    pushBits(bytes.length, ver < 10 ? 8 : 16);
    for (var k = 0; k < bytes.length; k++) pushBits(bytes[k], 8);
    for (var t = 0; t < 4 && bits.length < totalData * 8; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    var data = [];
    for (var p = 0; p < bits.length; p += 8) {
      var byte = 0;
      for (var q = 0; q < 8; q++) {
        byte = (byte << 1) | bits[p + q];
      }
      data.push(byte);
    }

    var padBytes = [0xec, 0x11];
    var pi = 0;
    while (data.length < totalData) {
      data.push(padBytes[pi % 2]);
      pi++;
    }

    var blockSize = Math.floor(totalData / numBlocks);
    var extra = totalData % numBlocks;
    var dataBlocks = [];
    var ecBlocks = [];
    var offset = 0;

    for (var b = 0; b < numBlocks; b++) {
      var len = blockSize + (b >= numBlocks - extra ? 1 : 0);
      var slice = data.slice(offset, offset + len);
      offset += len;
      dataBlocks.push(slice);
      ecBlocks.push(rsEncode(slice, ecPerBlock));
    }

    var codewords = [];
    var maxDataLen = blockSize + (extra > 0 ? 1 : 0);
    for (var di = 0; di < maxDataLen; di++) {
      for (var db = 0; db < numBlocks; db++) {
        if (di < dataBlocks[db].length) codewords.push(dataBlocks[db][di]);
      }
    }
    for (var ei = 0; ei < ecPerBlock; ei++) {
      for (var eb = 0; eb < numBlocks; eb++) {
        codewords.push(ecBlocks[eb][ei]);
      }
    }

    var size = ver * 4 + 17;
    var grid = Array.from({ length: size }, function () { return new Array(size).fill(null); });
    var reserved = Array.from({ length: size }, function () { return new Array(size).fill(false); });

    function setModule(r, c, val, isReserved) {
      if (r < 0 || r >= size || c < 0 || c >= size) return;
      grid[r][c] = val;
      if (isReserved) reserved[r][c] = true;
    }

    function drawFinder(r, c) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = r + dr;
          var cc = c + dc;
          if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
          var inBorder = dr === -1 || dr === 7 || dc === -1 || dc === 7;
          var val = !inBorder && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
          setModule(rr, cc, val ? 1 : 0, true);
        }
      }
    }

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (var ti = 8; ti < size - 8; ti++) {
      setModule(6, ti, ti % 2 === 0 ? 1 : 0, true);
      setModule(ti, 6, ti % 2 === 0 ? 1 : 0, true);
    }

    var ap = ALIGN_POS[ver];
    for (var ai = 0; ai < ap.length; ai++) {
      for (var aj = 0; aj < ap.length; aj++) {
        var ar = ap[ai];
        var ac = ap[aj];
        if (reserved[ar][ac]) continue;
        for (var dr = -2; dr <= 2; dr++) {
          for (var dc = -2; dc <= 2; dc++) {
            var val = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0) ? 1 : 0;
            setModule(ar + dr, ac + dc, val, true);
          }
        }
      }
    }

    // Dark module
    setModule(size - 8, 8, 1, true);

    // Reserve format information areas
    for (var fi = 0; fi < 9; fi++) {
      if (!reserved[8][fi]) reserved[8][fi] = true;
      if (!reserved[fi][8]) reserved[fi][8] = true;
    }
    for (var fj = 0; fj < 8; fj++) {
      reserved[8][size - 1 - fj] = true;
      reserved[size - 1 - fj][8] = true;
    }

    // Zig-zag data placement with Mask 0: (r + c) % 2 === 0
    var bitIdx = 0;
    var totalBits = codewords.length * 8;
    var up = true;

    for (var col = size - 1; col > 0; col -= 2) {
      if (col === 6) col--;
      for (var rowIdx = 0; rowIdx < size; rowIdx++) {
        var r = up ? size - 1 - rowIdx : rowIdx;
        for (var dc = 0; dc < 2; dc++) {
          var c = col - dc;
          if (!reserved[r][c]) {
            var bit = 0;
            if (bitIdx < totalBits) {
              bit = (codewords[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            if ((r + c) % 2 === 0) bit ^= 1;
            grid[r][c] = bit;
          }
        }
      }
      up = !up;
    }

    // Format info for ECC-L (01) + Mask 0 (000) -> 0x77C4 (ISO/IEC 18004)
    var fmt = 0x77c4;
    for (var m = 0; m < 6; m++) {
      var fbit = (fmt >> (14 - m)) & 1;
      grid[8][m] = fbit;
      grid[size - 1 - m][8] = fbit;
    }
    grid[8][7] = (fmt >> 8) & 1;
    grid[8][8] = (fmt >> 7) & 1;
    grid[7][8] = (fmt >> 6) & 1;
    for (var n = 0; n < 6; n++) {
      grid[5 - n][8] = (fmt >> (5 - n)) & 1;
    }
    for (var o = 0; o < 8; o++) {
      grid[8][size - 8 + o] = (fmt >> (7 - o)) & 1;
    }
    grid[size - 7][8] = (fmt >> 8) & 1;

    return grid;
  }

  function toSVG(text, pxSize) {
    var grid = encode(text);
    var n = grid.length;
    var quiet = 4; // ISO recommended quiet zone
    var view = n + quiet * 2;
    var paths = [];
    for (var r = 0; r < n; r++) {
      for (var c = 0; c < n; c++) {
        if (grid[r][c] === 1) {
          paths.push('M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z');
        }
      }
    }
    return (
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + pxSize + '" height="' + pxSize + '" ' +
      'viewBox="0 0 ' + view + ' ' + view + '" shape-rendering="crispEdges">' +
      '<rect width="' + view + '" height="' + view + '" fill="#FFFFFF"/>' +
      '<path d="' + paths.join('') + '" fill="#251A04"/>' +
      '</svg>'
    );
  }

  function mountQRCodes() {
    var nodes = document.querySelectorAll('[data-qr-url]');
    nodes.forEach(function (el) {
      var url = el.getAttribute('data-qr-url');
      var size = Number(el.getAttribute('data-qr-size') || 144);
      if (url) {
        el.innerHTML = toSVG(url, size);
      }
    });
  }

  window.WeddingQR = { toSVG: toSVG, encode: encode };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountQRCodes);
  } else {
    mountQRCodes();
  }
})();
