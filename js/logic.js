/*
 * Logic nghiệp vụ gia phả: chuẩn bị dữ liệu, ngày giỗ, tìm kiếm, cách xưng hô.
 * KHÔNG chứa giao diện. Phần giao diện nằm ở js/ui.js, js/cay.js, js/app.js.
 * Các hàm ở đây được giữ nguyên từ bản đầu tiên (commit f82a661), chỉ gom lại
 * và xuất ra window.GP để các file giao diện dùng chung.
 */
(function () {
  "use strict";

  // Dữ liệu không tải được (thường do sai cú pháp trong data/giapha.js)
  if (!window.GIA_PHA || !Array.isArray(window.GIA_PHA.nguoi)) {
    window.GP = { loi: "khong-co-du-lieu" };
    return;
  }
  var D = window.GIA_PHA;
  var TT = D.thongTin || {};
  var NGUOI = D.nguoi || [];
  var AL = window.AmLich;
  var MS_NGAY = 86400000;

  // ================= CHUẨN BỊ DỮ LIỆU =================
  var byId = {};
  NGUOI.forEach(function (p) { p.id = String(p.id); byId[p.id] = p; });

  // Cách ghi ngắn cho người nhập liệu:
  //   gio: "27/04"           = ngày giỗ ÂM lịch (khi không nhớ năm sinh, năm mất), giống ngayMatAm
  //   ngaySinh: "28/10/1990" = ngày sinh DƯƠNG lịch; tự lấy năm sinh nếu chưa ghi namSinh
  NGUOI.forEach(function (p) {
    if (p.gio && !p.ngayMatAm && !p.ngayMat) p.ngayMatAm = p.gio;
    if (p.ngayMatAm) p.ngayMatAm = String(p.ngayMatAm).replace(/\s/g, "");
    var ns = p.ngaySinh && String(p.ngaySinh).replace(/\s/g, "").split("/");
    if (ns && ns.length === 3 && +ns[2] && !p.namSinh) p.namSinh = +ns[2];
  });

  var conCua = {};
  NGUOI.forEach(function (p) {
    [p.cha, p.me].forEach(function (pid) {
      if (pid && byId[pid]) (conCua[pid] = conCua[pid] || []).push(p);
    });
  });
  function soSanhThuTu(a, b) {
    var ta = a.thuTu || 99, tb = b.thuTu || 99;
    if (ta !== tb) return ta - tb;
    return (a.namSinh || 9999) - (b.namSinh || 9999);
  }
  Object.keys(conCua).forEach(function (k) { conCua[k].sort(soSanhThuTu); });

  function con(p) { return conCua[p.id] || []; }
  function voChong(p) { return (p.voChong || []).map(function (id) { return byId[id]; }).filter(Boolean); }

  // Người huyết thống = con cháu của Thủy tổ
  var thuyTo = (TT.thuyTo || []).map(function (id) { return byId[String(id)]; }).filter(Boolean);
  if (!thuyTo.length && NGUOI.length) thuyTo = [NGUOI[0]];
  var huyetThong = {};
  (function () {
    var q = thuyTo.slice();
    while (q.length) {
      var p = q.shift();
      if (huyetThong[p.id]) continue;
      huyetThong[p.id] = true;
      con(p).forEach(function (c) { q.push(c); });
    }
  })();

  function daMat(p) { return !!(p.ngayMat || p.ngayMatAm || p.daMat || p.namMat); }
  function namMat(p) {
    if (p.namMat) return p.namMat;
    if (p.ngayMat) { var s = String(p.ngayMat).split("/"); return +s[2] || null; }
    return null;
  }

  function ngayGioAm(p) {
    if (p.ngayMatAm) {
      var a = String(p.ngayMatAm).split("/");
      return { ngay: +a[0], thang: +a[1] };
    }
    if (p.ngayMat) {
      var d = String(p.ngayMat).split("/");
      if (d.length === 3) {
        var am = AL.duongSangAm(+d[0], +d[1], +d[2]);
        return { ngay: am.ngay, thang: am.thang };
      }
    }
    return null;
  }

  var homNay = new Date(); homNay.setHours(0, 0, 0, 0);
  var amHomNay = AL.duongSangAm(homNay.getDate(), homNay.getMonth() + 1, homNay.getFullYear());

  /** Lần tới của một ngày âm lịch (tính từ hôm nay) */
  function lanToi(ngay, thang) {
    for (var n = amHomNay.nam - 1; n <= amHomNay.nam + 1; n++) {
      var d = AL.ngayGioTrongNam(ngay, thang, n);
      if (d && d >= homNay) return d;
    }
    return null;
  }

  var dsGio = [];
  NGUOI.forEach(function (p) {
    var g = ngayGioAm(p);
    if (!g) return;
    var d = lanToi(g.ngay, g.thang);
    if (d) dsGio.push({ loai: "nguoi", p: p, am: g, ngay: d, con: Math.round((d - homNay) / MS_NGAY) });
  });
  (D.suKien || []).forEach(function (s) {
    var a = String(s.ngayAm || "").split("/");
    if (a.length < 2) return;
    var g = { ngay: +a[0], thang: +a[1] };
    var d = lanToi(g.ngay, g.thang);
    if (d) dsGio.push({ loai: "sukien", s: s, am: g, ngay: d, con: Math.round((d - homNay) / MS_NGAY) });
  });
  dsGio.sort(function (a, b) { return a.ngay - b.ngay; });

  // ================= TIỆN ÍCH =================
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function khongDau(s) {
    return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase().trim();
  }
  var THU = ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"];
  function fmtNgay(d) { return d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear(); }
  function fmtAm(g) { return g.ngay + "/" + g.thang; }
  function chuCai(p) { var w = p.ten.trim().split(/\s+/); return w[w.length - 1].charAt(0); }
  function ongBa(p) { return p.gioiTinh === "nu" ? "bà" : "ông"; }
  function ongBaHoa(p) { return p.gioiTinh === "nu" ? "Bà" : "Ông"; }
  function namSong(p) {
    var s = p.namSinh || "?";
    if (daMat(p)) return p.namSinh || namMat(p) ? s + " – " + (namMat(p) || "?") : "";
    return p.namSinh ? "Sinh " + p.namSinh : "";
  }

  /** Mô tả ngắn để phân biệt người trùng tên */

  function toSang(text, tu) {
    if (!tu.length) return esc(text);
    var nd = khongDau(text);
    var mark = new Array(text.length).fill(false);
    // khongDau giữ nguyên độ dài với chữ tiếng Việt sau khi normalize lại (NFC)
    if (nd.length !== text.length) return esc(text);
    tu.forEach(function (t) {
      var i = nd.indexOf(t);
      while (i !== -1) {
        if (i === 0 || /[\s:,.()]/.test(nd[i - 1])) for (var k = i; k < i + t.length; k++) mark[k] = true;
        i = nd.indexOf(t, i + 1);
      }
    });
    var out = "", on = false;
    for (var i = 0; i < text.length; i++) {
      if (mark[i] && !on) { out += "<mark>"; on = true; }
      if (!mark[i] && on) { out += "</mark>"; on = false; }
      out += esc(text[i]);
    }
    return out + (on ? "</mark>" : "");
  }

  /** Mỗi chữ gõ vào phải khớp với đầu một chữ trong tên (không dấu) */
  function khop(p, tu) {
    if (!tu.length) return true;
    var chu = khongDau(p.ten + " " + (p.tenKhac || "")).split(/[\s:,.()]+/);
    return tu.every(function (t) {
      return chu.some(function (w) { return w.indexOf(t) === 0; });
    });
  }

  function uniq(a) { return a.filter(function (v, i) { return a.indexOf(v) === i; }); }

  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }

  function coChi(p, chi) {
    if (p.chi === chi) return true;
    if (p.chi) return false;
    return con(p).some(function (c) { return coChi(c, chi); });
  }


  function toTien(p) {
    var m = {}; m[p.id] = { d: 0, xuong: null };
    var q = [p];
    while (q.length) {
      var x = q.shift();
      [x.cha, x.me].forEach(function (pid) {
        var bm = byId[pid];
        if (bm && !m[bm.id]) { m[bm.id] = { d: m[x.id].d + 1, xuong: x.id }; q.push(bm); }
      });
    }
    return m;
  }
  function duongXuong(m, tuId) { // từ tổ tiên chung xuống người
    var path = [byId[tuId]], cur = tuId;
    while (m[cur].xuong) { cur = m[cur].xuong; path.push(byId[cur]); }
    return path;
  }
  /** true nếu x lớn hơn (vai trên) y, null nếu không rõ */
  function vaiTren(x, y) {
    if (x.thuTu && y.thuTu && x.thuTu !== y.thuTu) return x.thuTu < y.thuTu;
    if (x.namSinh && y.namSinh && x.namSinh !== y.namSinh) return x.namSinh < y.namSinh;
    return null;
  }

  /** Quan hệ máu mủ: A gọi B là gì. Trả về null nếu không có tổ tiên chung. */
  function quanHeMau(a, b) {
    if (a.id === b.id) return { goi: "chính mình", path: [a] };
    var ma = toTien(a), mb = toTien(b);
    var best = null;
    Object.keys(ma).forEach(function (id) {
      if (mb[id]) {
        var s = ma[id].d + mb[id].d;
        if (!best || s < best.s) best = { id: id, s: s };
      }
    });
    if (!best) return null;
    var dA = ma[best.id].d, dB = mb[best.id].d;
    var pa = duongXuong(ma, best.id), pb = duongXuong(mb, best.id);
    var nam = b.gioiTinh !== "nu";
    var ben = pa.length >= 2 && pa[pa.length - 2].id === a.me ? "ngoại" : "nội";
    var nhanhA = pa[1], nhanhB = pb[1];
    var tren = (nhanhA && nhanhB) ? vaiTren(nhanhB, nhanhA) : null;
    var goi;

    if (dA === 0) { // B là con cháu của A
      goi = ["", "con", "cháu", "chắt", "chút", "chít"][dB] || ("hậu duệ đời thứ " + dB);
      if (dB === 2) goi += pb[1].gioiTinh === "nu" ? " ngoại" : " nội";
    } else if (dB === 0) { // B là tổ tiên của A
      if (dA === 1) goi = nam ? "bố (cha)" : "mẹ";
      else if (dA === 2) goi = (nam ? "ông " : "bà ") + ben;
      else if (dA === 3) goi = "cụ " + ben;
      else if (dA === 4) goi = "kỵ " + ben;
      else goi = "cụ tổ (trên " + dA + " đời)";
    } else if (dA === dB) {
      var hau = dA === 1 ? " ruột" : " họ";
      if (dA === 1) tren = vaiTren(b, a);
      goi = (tren === null ? (nam ? "anh/em" : "chị/em") : tren ? (nam ? "anh" : "chị") : "em") + hau;
    } else if (dA > dB) { // B vai trên
      var k = dA - dB, hau2 = dB === 1 ? " ruột" : " họ";
      if (k === 1) {
        if (tren === true) goi = "bác";
        else if (ben === "nội") goi = nam ? "chú" : "cô";
        else goi = nam ? "cậu" : "dì";
        if (tren === null) goi = ben === "nội" ? (nam ? "bác/chú" : "bác/cô") : (nam ? "bác/cậu" : "bác/dì");
        goi += hau2;
      } else if (k === 2) {
        goi = (nam ? "ông" : "bà") + (ben === "nội" ? (tren ? " bác" : nam ? " chú" : " cô") : " (bên ngoại)") + hau2;
      } else goi = (k === 3 ? "cụ" : "kỵ") + (dB === 1 ? "" : " họ");
    } else { // B vai dưới
      var k2 = dB - dA, hau3 = dA === 1 ? " ruột" : " họ";
      // cháu của anh em vẫn gọi là "cháu" (2 vai dưới), 3 vai dưới là chắt
      goi = (["", "cháu", "cháu", "chắt", "chút", "chít"][k2] || "hậu duệ") + (k2 >= 3 && dA === 1 ? "" : hau3);
    }
    return { goi: goi, path: pa.slice().reverse().concat(pb.slice(1)), lca: byId[best.id] };
  }

  var DAU_RE = { // người kia là vợ/chồng của người X; A gọi X là [khóa] -> gọi người kia là
    "bố": "mẹ", "mẹ": "bố (cha)", "ông": "bà", "bà": "ông", "cụ": "cụ", "kỵ": "kỵ",
    "bác": { nam: "bác gái", nu: "bác trai" }, "chú": "thím", "cô": "chú (dượng)", "cậu": "mợ", "dì": "dượng",
    "anh": "chị dâu", "chị": "anh rể", "em": { nam: "em dâu", nu: "em rể" },
    "con": { nam: "con dâu", nu: "con rể" }, "cháu": { nam: "cháu dâu", nu: "cháu rể" },
    "chắt": { nam: "chắt dâu", nu: "chắt rể" }
  };
  function goiVoChongCua(goiX, x) {
    var w = goiX.split(" "), k = w[0].split("/")[0];
    var v = DAU_RE[k];
    if (!v) return (x.gioiTinh === "nu" ? "chồng của " : "vợ của ") + goiX;
    if (typeof v === "object") v = x.gioiTinh === "nu" ? v.nu : v.nam;
    var hau = w.slice(1).filter(function (t) { return t === "nội" || t === "ngoại" || t === "họ"; });
    return v + (hau.length ? " " + hau.join(" ") : "");
  }

  /** A gọi B là gì — có tính cả quan hệ dâu, rể */
  function quanHe(a, b) {
    if (a.id === b.id) return { goi: "chính mình", path: [a] };
    if ((a.voChong || []).indexOf(b.id) !== -1) return { goi: b.gioiTinh === "nu" ? "vợ" : "chồng", path: [a, b] };
    var r = quanHeMau(a, b);
    if (r) return r;
    // B là dâu/rể: dựa vào vợ/chồng của B
    var vb = voChong(b);
    for (var i = 0; i < vb.length; i++) {
      var r2 = quanHeMau(a, vb[i]);
      if (r2) return { goi: goiVoChongCua(r2.goi, vb[i]), path: r2.path.concat([b]), lca: r2.lca, qua: vb[i] };
    }
    // A là dâu/rể: gọi theo chồng/vợ
    var va = voChong(a);
    for (var j = 0; j < va.length; j++) {
      var r3 = quanHe(va[j], b);
      if (r3 && r3.goi !== "chính mình") {
        var theo = va[j].gioiTinh === "nu" ? "vợ" : "chồng";
        var g = r3.goi;
        if (/^bố/.test(g)) g = "bố " + theo;
        else if (/^mẹ/.test(g)) g = "mẹ " + theo;
        else if (/^(anh|chị|em)(\/em)? ruột$/.test(g)) g = g.split(" ")[0] + " " + theo;
        else g += " (gọi theo " + theo + ")";
        return { goi: g, path: [a].concat(r3.path), lca: r3.lca };
      }
    }
    return null;
  }

  function soTien(n) { return new Intl.NumberFormat("vi-VN").format(+n || 0) + " đ"; }

  window.GP = {
    D: D, TT: TT, NGUOI: NGUOI, AL: AL, MS_NGAY: MS_NGAY,
    byId: byId, con: con, voChong: voChong, thuyTo: thuyTo, huyetThong: huyetThong,
    soSanhThuTu: soSanhThuTu, daMat: daMat, namMat: namMat, ngayGioAm: ngayGioAm,
    homNay: homNay, amHomNay: amHomNay, lanToi: lanToi, dsGio: dsGio,
    esc: esc, khongDau: khongDau, THU: THU, fmtNgay: fmtNgay, fmtAm: fmtAm,
    chuCai: chuCai, ongBa: ongBa, ongBaHoa: ongBaHoa, namSong: namSong,
    toSang: toSang, khop: khop, uniq: uniq, range: range, coChi: coChi,
    toTien: toTien, quanHe: quanHe, soTien: soTien
  };
})();
