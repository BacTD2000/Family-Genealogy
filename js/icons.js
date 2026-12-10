/*
 * Bộ icon SVG tự vẽ — một nét duy nhất: lưới 24px, nét 1.75, đầu nét tròn.
 * Thay cho emoji (emoji hiển thị khác nhau trên từng máy).
 * Thêm icon mới: vẽ trên lưới 24×24, chỉ dùng stroke, không fill.
 */
(function () {
  "use strict";
  var P = {
    nha: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
    cay: '<circle cx="12" cy="5" r="2.2"/><circle cx="6" cy="19" r="2.2"/><circle cx="18" cy="19" r="2.2"/><path d="M12 7.2V12M6 16.8V12h12v4.8"/>',
    tim: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>',
    lich: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    xungho: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19.5c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M16 14.6c2.6-.2 4.2 1.4 4.6 4.4"/>',
    sach: '<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5z"/><path d="M12 6.5v13"/>',
    quy: '<ellipse cx="12" cy="7" rx="7" ry="3"/><path d="M5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7"/><path d="M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5"/>',
    them: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    cong: '<path d="M12 5v14M5 12h14"/>',
    tru: '<path d="M5 12h14"/>',
    vua: '<path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/><rect x="9" y="9" width="6" height="6" rx="1"/>',
    toanman: '<path d="M14 4h6v6M20 4l-6 6M10 20H4v-6M4 20l6-6"/>',
    thoatman: '<path d="M20 10h-6V4M14 10l6-6M4 14h6v6M10 14l-6 6"/>',
    dong: '<path d="M6 6l12 12M18 6 6 18"/>',
    phai: '<path d="m9 5 7 7-7 7"/>',
    trai: '<path d="m15 5-7 7 7 7"/>',
    xuong: '<path d="m5 9 7 7 7-7"/>',
    ghim: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    danhsach: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>',
    sodo: '<rect x="9" y="3" width="6" height="5" rx="1"/><rect x="3" y="16" width="6" height="5" rx="1"/><rect x="15" y="16" width="6" height="5" rx="1"/><path d="M12 8v4M6 16v-4h12v4"/>',
    nguoi: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
    canhbao: '<path d="M12 4 2.8 19.5h18.4z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    doi: '<path d="M7 7h12l-3-3M17 17H5l3 3"/>',
    nha_tho: '<path d="M2.5 10 12 4l9.5 6"/><path d="M4.5 9v10.5h15V9"/><path d="M9.5 19.5V14h5v5.5"/><path d="M3 21h18"/>'
  };

  /** Trả về chuỗi SVG của icon. Icon trang trí luôn aria-hidden. */
  function icon(ten, cls) {
    return '<svg class="icon' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (P[ten] || "") + "</svg>";
  }

  /**
   * Họa tiết mặt trời trống đồng Đông Sơn: ngôi sao 14 cánh ở tâm,
   * các vành hoa văn đồng tâm. Vẽ bằng code để luôn sắc nét, không cần ảnh.
   * soVanh: 1 = chỉ ngôi sao và một vành (dùng cho logo nhỏ), 3 = đầy đủ.
   */
  function matTrongDong(soVanh, cls) {
    var s = "", i, a, n = 14, R = 22, r = 8.5, pts = [];
    for (i = 0; i < n * 2; i++) {
      a = (Math.PI * i) / n - Math.PI / 2;
      var rr = i % 2 === 0 ? R : r;
      pts.push((Math.cos(a) * rr).toFixed(2) + "," + (Math.sin(a) * rr).toFixed(2));
    }
    s += '<polygon points="' + pts.join(" ") + '" fill="currentColor" stroke="none"/>';
    s += '<circle r="29"/>';
    if (soVanh === 1) {
      s += '<circle r="34" stroke-width="1.5"/>';
    } else {
      s += '<circle r="33"/>';
      for (i = 0; i < 40; i++) { // vành vạch xiên
        a = (2 * Math.PI * i) / 40;
        s += '<line x1="' + (Math.cos(a) * 37).toFixed(1) + '" y1="' + (Math.sin(a) * 37).toFixed(1) +
          '" x2="' + (Math.cos(a + 0.06) * 45).toFixed(1) + '" y2="' + (Math.sin(a + 0.06) * 45).toFixed(1) + '"/>';
      }
      s += '<circle r="49"/><circle r="53"/>';
      for (i = 0; i < 18; i++) { // vành vòng tròn có chấm
        a = (2 * Math.PI * i) / 18;
        var cx = (Math.cos(a) * 61).toFixed(1), cy = (Math.sin(a) * 61).toFixed(1);
        s += '<circle cx="' + cx + '" cy="' + cy + '" r="4.2"/><circle cx="' + cx + '" cy="' + cy + '" r="1" fill="currentColor"/>';
      }
      s += '<circle r="69"/><circle r="72"/>';
      if (soVanh >= 3) {
        for (i = 0; i < 64; i++) { // vành răng cưa
          a = (2 * Math.PI * i) / 64;
          var b = (2 * Math.PI * (i + 0.5)) / 64;
          s += '<polyline points="' + (Math.cos(a) * 76).toFixed(1) + "," + (Math.sin(a) * 76).toFixed(1) + " " +
            (Math.cos(b) * 83).toFixed(1) + "," + (Math.sin(b) * 83).toFixed(1) + " " +
            (Math.cos(a + (2 * Math.PI) / 64) * 76).toFixed(1) + "," + (Math.sin(a + (2 * Math.PI) / 64) * 76).toFixed(1) + '"/>';
        }
        s += '<circle r="88"/><circle r="92"/>';
      }
    }
    var vb = soVanh === 1 ? "-36 -36 72 72" : soVanh >= 3 ? "-94 -94 188 188" : "-74 -74 148 148";
    return '<svg class="trong-dong' + (cls ? " " + cls : "") + '" viewBox="' + vb + '" fill="none" stroke="currentColor" stroke-width="1.1" aria-hidden="true" focusable="false">' + s + "</svg>";
  }

  window.UI_ICON = { icon: icon, matTrongDong: matTrongDong };
})();
