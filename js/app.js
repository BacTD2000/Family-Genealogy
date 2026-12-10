/* Gia phả — xử lý giao diện (không cần máy chủ, chạy được trên GitHub Pages) */
(function () {
  "use strict";

  var D = window.GIA_PHA || { thongTin: {}, nguoi: [] };
  var TT = D.thongTin || {};
  var NGUOI = D.nguoi || [];
  var AL = window.AmLich;
  var app = document.getElementById("app");
  var MS_NGAY = 86400000;

  // ================= CHUẨN BỊ DỮ LIỆU =================
  var byId = {};
  NGUOI.forEach(function (p) { p.id = String(p.id); byId[p.id] = p; });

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
  function link(p, cls) {
    return '<a href="#/nguoi/' + esc(p.id) + '"' + (cls ? ' class="' + cls + '"' : "") + ">" + esc(p.ten) + "</a>";
  }

  function namSong(p) {
    var s = p.namSinh || "?";
    if (daMat(p)) return s + " – " + (namMat(p) || "?");
    return p.namSinh ? "Sinh " + p.namSinh : "";
  }

  /** Mô tả ngắn để phân biệt người trùng tên */
  function moTaNgan(p) {
    var parts = [];
    if (p.doi) parts.push("Đời " + p.doi);
    if (p.chi) parts.push("Chi " + p.chi);
    var cha = byId[p.cha], me = byId[p.me];
    if (cha) parts.push((p.gioiTinh === "nu" ? "Con gái" : "Con") + " ông " + cha.ten);
    else if (me) parts.push((p.gioiTinh === "nu" ? "Con gái" : "Con") + " bà " + me.ten);
    else if (!huyetThong[p.id]) {
      var vc = voChong(p)[0];
      if (vc) parts.push((p.gioiTinh === "nu" ? "Vợ ông " : "Chồng bà ") + vc.ten);
    }
    var ns = namSong(p);
    if (ns) parts.push(ns);
    return parts.join(" · ");
  }

  function avatar(p) {
    var cls = "avatar" + (p.gioiTinh === "nu" ? " nu" : "") + (daMat(p) ? " mat" : "");
    var inner = p.anh ? '<img src="' + esc(p.anh) + '" alt="">' : esc(chuCai(p));
    return '<span class="' + cls + '" aria-hidden="true">' + inner + "</span>";
  }

  function lichNho(d, am) {
    return '<div class="lich"><div class="thang">Tháng ' + (d.getMonth() + 1) + '</div><div class="ngay">' +
      d.getDate() + '</div><div class="am">Âm ' + fmtAm(am) + "</div></div>";
  }
  function conNgayText(n) {
    if (n === 0) return '<span class="con-ngay gan">Hôm nay</span>';
    if (n === 1) return '<span class="con-ngay gan">Ngày mai</span>';
    return '<span class="con-ngay' + (n <= 7 ? " gan" : "") + '">Còn ' + n + " ngày</span>";
  }
  function tenGio(g) {
    if (g.loai === "sukien") return "<strong>" + esc(g.s.ten) + "</strong>";
    return "Giỗ " + ongBa(g.p) + " " + link(g.p, "ten");
  }
  function moTaGio(g) {
    if (g.loai === "sukien") return esc(g.s.ghiChu || "");
    var s = moTaNgan(g.p);
    var nm = namMat(g.p);
    if (nm) {
      var lan = g.ngay.getFullYear() - nm;
      if (lan > 0) s += " · Giỗ lần thứ " + lan;
    }
    return esc(s);
  }

  // ================= MENU =================
  var coQuy = D.quyHo && ((D.quyHo.dongGop || []).length || (D.quyHo.khuyenHoc || []).length);
  var MENU = [
    ["", "🏠 Trang chủ"],
    ["cay", "🌳 Cây gia phả"],
    ["tim", "🔍 Tìm người"],
    ["gio", "🕯 Ngày giỗ"],
    ["xungho", "🤝 Cách xưng hô"],
    ["tulieu", "📜 Tư liệu"]
  ];
  if (coQuy) MENU.push(["quyho", "💰 Quỹ họ"]);

  document.title = TT.tieuDe || "Gia phả";
  document.getElementById("brand-title").textContent = TT.tieuDe || "Gia phả";
  document.getElementById("today-line").textContent =
    THU[homNay.getDay()] + ", " + fmtNgay(homNay) + " · Âm lịch " + amHomNay.ngay + "/" + amHomNay.thang +
    (amHomNay.nhuan ? " (nhuận)" : "") + " năm " + AL.canChiNam(amHomNay.nam);
  document.getElementById("nav").innerHTML = MENU.map(function (m) {
    return '<a href="#/' + m[0] + '" data-r="' + m[0] + '">' + m[1] + "</a>";
  }).join("");
  document.getElementById("footer").innerHTML =
    esc(TT.tieuDe || "Gia phả") + (TT.queQuan ? " · " + esc(TT.queQuan) : "") +
    "<br>Thông tin cần bổ sung hoặc sửa, xin báo cho trưởng chi.";

  // ================= TRANG CHỦ =================
  function trangChu() {
    var gioHomNay = dsGio.filter(function (g) { return g.con === 0; });
    var sap = dsGio.filter(function (g) { return g.con > 0 && g.con <= (TT.soNgayBaoTruoc || 30); });
    var soDoi = 0, chi = {};
    NGUOI.forEach(function (p) { if (p.doi > soDoi) soDoi = p.doi; if (p.chi) chi[p.chi] = 1; });

    var h = "";
    if (TT.duLieuMau) h += '<div class="notice">⚠️ Đây là <b>dữ liệu mẫu</b> để xem thử. Hãy thay bằng thông tin thật trong file <code>data/giapha.js</code>.</div>';

    h += '<section class="hero"><h1>' + esc(TT.tieuDe || "Gia phả") + "</h1>";
    if (TT.queQuan) h += '<p class="que">Quê gốc: ' + esc(TT.queQuan) + "</p>";
    h += '<form class="hero-search" id="f-tim" role="search">' +
      '<input type="search" id="q-home" placeholder="Gõ tên người cần tìm, ví dụ: nguyen van an" aria-label="Tìm người" autocomplete="off">' +
      '<button class="btn" type="submit">🔍 Tìm</button></form></section>';

    if (gioHomNay.length) {
      h += '<section class="gio-homnay" aria-live="polite"><h2>🕯 Hôm nay là ngày giỗ</h2><ul>' +
        gioHomNay.map(function (g) {
          return "<li>" + tenGio(g) + ' <span class="small">(' + moTaGio(g) + ")</span></li>";
        }).join("") + "</ul></section>";
    }

    h += "<h2>Ngày giỗ sắp tới <span class=\"muted small\">(" + (TT.soNgayBaoTruoc || 30) + " ngày tới)</span></h2>";
    if (sap.length) {
      h += '<div class="card"><ul class="gio-list">' + sap.map(gioItem).join("") + "</ul></div>";
    } else {
      h += '<div class="card muted">Không có ngày giỗ nào trong ' + (TT.soNgayBaoTruoc || 30) + ' ngày tới. <a href="#/gio">Xem cả năm</a></div>';
    }

    h += '<h2>Xem nhanh</h2><div class="quick">' +
      '<a href="#/cay"><span class="ico">🌳</span><strong>Cây gia phả</strong><span class="mo">Xem các đời, các chi</span></a>' +
      '<a href="#/tim"><span class="ico">🔍</span><strong>Tìm người</strong><span class="mo">Gõ tên, không cần dấu</span></a>' +
      '<a href="#/xungho"><span class="ico">🤝</span><strong>Cách xưng hô</strong><span class="mo">Người này là gì của mình?</span></a>' +
      '<a href="#/gio"><span class="ico">🕯</span><strong>Ngày giỗ cả năm</strong><span class="mo">Âm lịch và dương lịch</span></a>' +
      "</div>";

    h += '<h2>Dòng họ</h2><div class="card stats">' +
      '<div class="stat"><b>' + NGUOI.length + "</b><span>người</span></div>" +
      '<div class="stat"><b>' + soDoi + "</b><span>đời</span></div>" +
      '<div class="stat"><b>' + (Object.keys(chi).length || 1) + "</b><span>chi</span></div></div>";
    if (TT.loiNgo) h += '<p class="loi-ngo">“' + esc(TT.loiNgo) + "”</p>";

    app.innerHTML = h;
    document.getElementById("f-tim").addEventListener("submit", function (e) {
      e.preventDefault();
      location.hash = "#/tim?q=" + encodeURIComponent(document.getElementById("q-home").value.trim());
    });
  }

  function gioItem(g) {
    return '<li class="gio-item">' + lichNho(g.ngay, g.am) +
      "<div><div class=\"ten\">" + tenGio(g) + '</div><div class="small muted">' +
      THU[g.ngay.getDay()] + " " + fmtNgay(g.ngay) + (moTaGio(g) ? " · " + moTaGio(g) : "") + "</div></div>" +
      conNgayText(g.con) + "</li>";
  }

  // ================= TÌM NGƯỜI =================
  function timNguoi(query) {
    var q = query.q || "";
    var dsChi = uniq(NGUOI.map(function (p) { return p.chi; }).filter(Boolean)).sort();
    var dsDoi = uniq(NGUOI.map(function (p) { return p.doi; }).filter(Boolean)).sort(function (a, b) { return a - b; });

    var h = "<h1>Tìm người</h1>" +
      '<input type="search" id="q" value="' + esc(q) + '" placeholder="Gõ tên, tên húy hoặc tên thường gọi (không cần dấu)" aria-label="Tên cần tìm" autocomplete="off" autofocus>' +
      '<div class="filters">' +
      '<label>Đời <select id="f-doi"><option value="">Tất cả</option>' +
      dsDoi.map(function (d) { return '<option value="' + d + '"' + (String(query.doi) === String(d) ? " selected" : "") + ">Đời " + d + "</option>"; }).join("") +
      "</select></label>" +
      '<label>Chi <select id="f-chi"><option value="">Tất cả</option>' +
      dsChi.map(function (c) { return '<option value="' + esc(c) + '"' + (query.chi === c ? " selected" : "") + ">Chi " + esc(c) + "</option>"; }).join("") +
      "</select></label>" +
      '<label>Giới tính <select id="f-gt"><option value="">Tất cả</option><option value="nam">Nam</option><option value="nu">Nữ</option></select></label>' +
      '<label>Tình trạng <select id="f-tt"><option value="">Tất cả</option><option value="song">Còn sống</option><option value="mat">Đã mất</option></select></label>' +
      "</div>" +
      '<div class="result-count" id="count" aria-live="polite"></div><ul class="person-list" id="kq"></ul>';
    app.innerHTML = h;

    var ids = ["q", "f-doi", "f-chi", "f-gt", "f-tt"];
    ids.forEach(function (id) {
      document.getElementById(id).addEventListener(id === "q" ? "input" : "change", chay);
    });
    chay();

    function chay() {
      var qv = khongDau(document.getElementById("q").value);
      var tu = qv ? qv.split(/\s+/) : [];
      var doi = document.getElementById("f-doi").value;
      var chi = document.getElementById("f-chi").value;
      var gt = document.getElementById("f-gt").value;
      var tt = document.getElementById("f-tt").value;

      var kq = NGUOI.filter(function (p) {
        if (doi && String(p.doi) !== doi) return false;
        if (chi && p.chi !== chi) return false;
        if (gt && (p.gioiTinh || "nam") !== gt) return false;
        if (tt === "song" && daMat(p)) return false;
        if (tt === "mat" && !daMat(p)) return false;
        return khop(p, tu);
      });
      if (qv) {
        kq.sort(function (a, b) {
          var ea = khongDau(a.ten) === qv ? 0 : 1, eb = khongDau(b.ten) === qv ? 0 : 1;
          return ea - eb || (a.doi || 0) - (b.doi || 0);
        });
      } else {
        kq.sort(function (a, b) { return (a.doi || 0) - (b.doi || 0); });
      }
      document.getElementById("count").textContent = "Tìm thấy " + kq.length + " người" +
        (kq.length > 1 && qv && kq.filter(function (p) { return khongDau(p.ten) === qv; }).length > 1
          ? " — có nhiều người trùng tên, xem dòng mô tả để phân biệt." : "");
      document.getElementById("kq").innerHTML = kq.slice(0, 200).map(function (p) {
        return '<li><a class="person-row" href="#/nguoi/' + esc(p.id) + '">' + avatar(p) +
          '<span><span class="ten">' + toSang(p.ten, tu) + "</span>" +
          (p.tenKhac ? ' <span class="small muted">(' + toSang(p.tenKhac, tu) + ")</span>" : "") +
          '<br><span class="mo">' + esc(moTaNgan(p)) + "</span></span></a></li>";
      }).join("");
      var url = "#/tim" + (qv ? "?q=" + encodeURIComponent(document.getElementById("q").value.trim()) : "");
      history.replaceState(null, "", url);
    }
  }

  /** Tô sáng chữ khớp (so sánh không dấu) */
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

  // ================= CÂY GIA PHẢ =================
  function cayGiaPha(param, query) {
    var dsChi = uniq(NGUOI.map(function (p) { return p.chi; }).filter(Boolean)).sort();
    var chiChon = query.chi || "";
    var maxDoi = 0;
    NGUOI.forEach(function (p) { if (p.doi > maxDoi) maxDoi = p.doi; });

    var h = "<h1>Cây gia phả</h1>" +
      '<p class="muted small">Bấm nút <b>+</b> để xem con cháu, bấm vào tên để xem thông tin chi tiết.</p>' +
      '<div class="tree-tools">' +
      '<select id="t-chi" aria-label="Chọn chi"><option value="">Tất cả các chi</option>' +
      dsChi.map(function (c) { return '<option value="' + esc(c) + '"' + (c === chiChon ? " selected" : "") + ">Chi " + esc(c) + "</option>"; }).join("") +
      "</select>" +
      '<select id="t-doi" aria-label="Mở đến đời"><option value="">Mở đến đời…</option>' +
      range(1, maxDoi).map(function (d) { return '<option value="' + d + '">Mở đến đời ' + d + "</option>"; }).join("") +
      "</select>" +
      '<button class="btn phu" id="t-mo">Mở hết</button><button class="btn phu" id="t-dong">Thu gọn</button>' +
      "</div>" +
      '<div class="tree" id="tree"><ul>' + thuyTo.map(function (p) { return nutCay(p, chiChon, 3); }).join("") + "</ul></div>";

    var conLai = NGUOI.filter(function (p) {
      return !huyetThong[p.id] && !voChong(p).some(function (v) { return huyetThong[v.id]; });
    });
    if (conLai.length) {
      h += '<h2>Chưa xếp được vào cây</h2><p class="muted small">Những người này chưa có cha/mẹ hoặc vợ/chồng trong cây. Kiểm tra lại trường <code>cha</code>, <code>me</code>, <code>voChong</code>.</p><div class="chips">' +
        conLai.map(function (p) { return '<a class="chip" href="#/nguoi/' + esc(p.id) + '">' + esc(p.ten) + "</a>"; }).join("") + "</div>";
    }
    app.innerHTML = h;

    document.getElementById("t-chi").addEventListener("change", function () {
      location.hash = "#/cay" + (this.value ? "?chi=" + encodeURIComponent(this.value) : "");
    });
    document.getElementById("t-doi").addEventListener("change", function () {
      var n = +this.value;
      if (!n) return;
      app.querySelectorAll(".tree details").forEach(function (d) { d.open = +d.dataset.doi < n; });
    });
    document.getElementById("t-mo").addEventListener("click", function () {
      app.querySelectorAll(".tree details").forEach(function (d) { d.open = true; });
    });
    document.getElementById("t-dong").addEventListener("click", function () {
      app.querySelectorAll(".tree details").forEach(function (d) { d.open = false; });
    });
    // Không cho bấm vào tên làm đóng/mở nhánh
    app.querySelectorAll(".tree summary a").forEach(function (a) {
      a.addEventListener("click", function (e) { e.stopPropagation(); });
    });

    if (param && byId[param]) {
      var el = document.getElementById("n-" + param);
      if (el) {
        var d = el.closest("details") || el.parentElement;
        // mở các nhánh cha
        var cur = el.parentElement;
        while (cur && cur !== app) {
          if (cur.tagName === "DETAILS") cur.open = true;
          cur = cur.parentElement;
        }
        el.classList.add("hl");
        setTimeout(function () { el.scrollIntoView({ behavior: "smooth", block: "center" }); }, 50);
      }
    }
  }

  function range(a, b) { var r = []; for (var i = a; i <= b; i++) r.push(i); return r; }

  function coChi(p, chi) {
    if (p.chi === chi) return true;
    if (p.chi) return false;
    return con(p).some(function (c) { return coChi(c, chi); });
  }

  function nutCay(p, chiChon, moDenDoi) {
    var cs = con(p);
    if (chiChon) cs = cs.filter(function (c) { return coChi(c, chiChon); });
    var vc = voChong(p);
    var card = '<span class="node ' + (p.gioiTinh === "nu" ? "nu" : "nam") + (daMat(p) ? " mat" : "") + '" id="n-' + esc(p.id) + '">' +
      (cs.length ? '<span class="toggle" aria-hidden="true"></span>' : '<span class="toggle leaf" aria-hidden="true"></span>') +
      "<span>" + link(p, "ten") + ' <span class="badge' + (daMat(p) ? " mat" : "") + '">Đời ' + (p.doi || "?") + "</span>" +
      (namSong(p) ? ' <span class="small muted">' + esc(namSong(p)) + "</span>" : "") +
      (vc.length ? '<br><span class="vc">' + (p.gioiTinh === "nu" ? "Chồng: " : "Vợ: ") +
        vc.map(function (v) { return link(v); }).join(", ") + "</span>" : "") +
      (cs.length ? ' <span class="so-con">· ' + cs.length + " con</span>" : "") +
      "</span></span>";
    if (!cs.length) return "<li>" + card + "</li>";
    return '<li><details data-doi="' + (p.doi || 0) + '"' + ((p.doi || 0) < moDenDoi ? " open" : "") + "><summary>" + card +
      "</summary><ul>" + cs.map(function (c) { return nutCay(c, chiChon, moDenDoi); }).join("") + "</ul></details></li>";
  }

  // ================= TRANG CÁ NHÂN =================
  function trangNguoi(id) {
    var p = byId[id];
    if (!p) { app.innerHTML = '<h1>Không tìm thấy</h1><p><a href="#/tim">Quay lại tìm kiếm</a></p>'; return; }
    var cha = byId[p.cha], me = byId[p.me];
    var vc = voChong(p);
    var cs = con(p);
    var anhEm = [];
    if (cha || me) {
      anhEm = NGUOI.filter(function (x) {
        return x.id !== p.id && ((p.cha && x.cha === p.cha) || (p.me && x.me === p.me));
      }).sort(soSanhThuTu);
    }

    var h = '<div class="card"><div class="profile-head">' + avatar(p) + "<div>" +
      "<h1>" + esc(p.ten) + "</h1>" +
      (p.tenKhac ? '<div class="muted">' + esc(p.tenKhac) + "</div>" : "") +
      '<div style="margin-top:6px">' +
      (p.doi ? '<span class="badge">Đời ' + p.doi + "</span> " : "") +
      (p.chi ? '<span class="badge">Chi ' + esc(p.chi) + "</span> " : "") +
      (!huyetThong[p.id] && vc.some(function (v) { return huyetThong[v.id]; })
        ? '<span class="badge">' + (p.gioiTinh === "nu" ? "Con dâu trong họ" : "Con rể trong họ") + "</span> " : "") +
      (daMat(p) ? '<span class="badge mat">Đã mất</span>' : "") +
      "</div></div></div>";

    h += '<div class="btn-row"><a class="btn" href="#/cay/' + esc(p.id) + '">🌳 Xem trên cây</a>' +
      '<a class="btn phu" href="#/xungho?a=' + esc(p.id) + '">🤝 Người này là gì của tôi?</a></div></div>';

    // Thông tin
    var rows = [];
    rows.push(["Giới tính", p.gioiTinh === "nu" ? "Nữ" : "Nam"]);
    if (p.namSinh) rows.push(["Năm sinh", esc(p.namSinh) + " (" + AL.canChiNam(+p.namSinh) + ")"]);
    if (daMat(p)) {
      var mt = "";
      if (p.ngayMat) mt = esc(p.ngayMat) + " (dương lịch)";
      else if (namMat(p)) mt = "Năm " + namMat(p);
      else mt = "Không rõ";
      rows.push(["Ngày mất", mt]);
      var g = ngayGioAm(p);
      if (g) {
        var lt = lanToi(g.ngay, g.thang);
        rows.push(["Ngày giỗ hằng năm", "<b>Ngày " + g.ngay + " tháng " + g.thang + " âm lịch</b>" +
          (lt ? '<br><span class="small muted">Lần tới: ' + THU[lt.getDay()] + " " + fmtNgay(lt) +
            " (" + (Math.round((lt - homNay) / MS_NGAY) === 0 ? "hôm nay" : "còn " + Math.round((lt - homNay) / MS_NGAY) + " ngày") + ")</span>" : "")]);
      }
      if (p.mo) rows.push(["Nơi an táng", esc(p.mo) + (p.moBanDo ? ' — <a href="' + esc(p.moBanDo) + '" target="_blank" rel="noopener">📍 Xem bản đồ</a>' : "")]);
    }
    h += "<h2>Thông tin</h2><div class=\"card\"><table class=\"info\">" +
      rows.map(function (r) { return "<tr><th>" + r[0] + "</th><td>" + r[1] + "</td></tr>"; }).join("") + "</table></div>";

    if (p.tieuSu) h += '<h2>Tiểu sử</h2><div class="card">' + esc(p.tieuSu) + "</div>";

    // Gia đình
    function chip(x, nhan) {
      return '<a class="chip" href="#/nguoi/' + esc(x.id) + '">' + esc(x.ten) +
        (nhan ? ' <span class="nho">' + esc(nhan) + "</span>" : "") + "</a>";
    }
    var fam = "";
    if (cha || me) fam += "<div>Cha mẹ</div><div class=\"chips\">" +
      (cha ? chip(cha, "cha") : "") + (me ? chip(me, "mẹ") : "") + "</div>";
    if (vc.length) fam += "<div>" + (p.gioiTinh === "nu" ? "Chồng" : "Vợ") + '</div><div class="chips">' +
      vc.map(function (v) { return chip(v, namSong(v)); }).join("") + "</div>";
    if (anhEm.length) fam += '<div>Anh chị em</div><div class="chips">' +
      anhEm.map(function (x) { return chip(x, x.namSinh ? String(x.namSinh) : ""); }).join("") + "</div>";
    if (cs.length) fam += "<div>Con (" + cs.length + ')</div><div class="chips">' +
      cs.map(function (x) { return chip(x, x.namSinh ? String(x.namSinh) : ""); }).join("") + "</div>";
    if (fam) h += '<h2>Gia đình</h2><div class="card family-grid">' + fam + "</div>";

    app.innerHTML = h;
  }

  // ================= NGÀY GIỖ CẢ NĂM =================
  function trangGio() {
    var h = "<h1>Ngày giỗ trong năm</h1>" +
      '<p class="muted">Sắp xếp theo ngày gần nhất. Ngày âm lịch được tự đổi sang dương lịch của năm nay.</p>';
    if (!dsGio.length) { app.innerHTML = h + '<div class="card muted">Chưa có ngày giỗ nào. Thêm <code>ngayMat</code> hoặc <code>ngayMatAm</code> trong dữ liệu.</div>'; return; }
    h += '<div class="table-wrap"><table class="bang"><thead><tr><th>Ngày âm</th><th>Dương lịch</th><th>Giỗ</th><th>Còn</th></tr></thead><tbody>' +
      dsGio.map(function (g) {
        return '<tr class="' + (g.con === 0 ? "homnay" : "") + '"><td>' + fmtAm(g.am) + "</td><td>" +
          THU[g.ngay.getDay()] + "<br>" + fmtNgay(g.ngay) + "</td><td>" + tenGio(g) +
          '<br><span class="small muted">' + moTaGio(g) + "</span></td><td>" +
          (g.con === 0 ? "Hôm nay" : g.con + " ngày") + "</td></tr>";
      }).join("") + "</tbody></table></div>";
    app.innerHTML = h;
  }

  // ================= CÁCH XƯNG HÔ =================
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

  function picker(elId, label, chonId, onChon) {
    var box = document.getElementById(elId);
    box.innerHTML = '<label class="small muted" for="' + elId + '-i">' + label + "</label>" +
      '<div class="picker"><input type="text" id="' + elId + '-i" placeholder="Gõ tên…" autocomplete="off">' +
      '<ul class="picker-list" hidden></ul></div><div class="picker-chosen"></div>';
    var inp = box.querySelector("input"), list = box.querySelector("ul"), chosen = box.querySelector(".picker-chosen");
    function set(p) {
      inp.value = p ? p.ten : "";
      chosen.textContent = p ? moTaNgan(p) : "";
      list.hidden = true;
      onChon(p);
    }
    if (chonId && byId[chonId]) set(byId[chonId]);
    inp.addEventListener("input", function () {
      var tu = khongDau(inp.value).split(/\s+/).filter(Boolean);
      if (!tu.length) { list.hidden = true; return; }
      var kq = NGUOI.filter(function (p) { return khop(p, tu); }).slice(0, 12);
      list.innerHTML = kq.length ? kq.map(function (p) {
        return '<li><button type="button" data-id="' + esc(p.id) + '">' + esc(p.ten) + '<span class="mo">' + esc(moTaNgan(p)) + "</span></button></li>";
      }).join("") : '<li class="muted small" style="padding:10px">Không thấy ai</li>';
      list.hidden = false;
    });
    list.addEventListener("click", function (e) {
      var btn = e.target.closest("button");
      if (btn) set(byId[btn.dataset.id]);
    });
    inp.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { var f = list.querySelector("button"); if (f) { e.preventDefault(); f.click(); } }
      if (e.key === "Escape") list.hidden = true;
    });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) list.hidden = true; });
    return { set: set };
  }

  function trangXungHo(query) {
    var A = null, B = null;
    app.innerHTML = "<h1>Cách xưng hô</h1>" +
      '<p class="muted">Chọn hai người để biết họ là gì của nhau và gọi nhau thế nào.</p>' +
      '<div class="card"><div class="qh-grid"><div id="pk-a"></div>' +
      '<button class="btn phu qh-swap" id="doi" title="Đổi chỗ hai người" aria-label="Đổi chỗ hai người">⇄</button>' +
      '<div id="pk-b"></div></div></div><div id="qh-kq" class="qh-result" aria-live="polite"></div>';
    var pa = picker("pk-a", "Người thứ nhất (ví dụ: bạn)", query.a, function (p) { A = p; ketQua(); });
    var pb = picker("pk-b", "Người thứ hai", query.b, function (p) { B = p; ketQua(); });
    document.getElementById("doi").addEventListener("click", function () {
      var a = A, b = B; pa.set(b); pb.set(a);
    });

    function ketQua() {
      var out = document.getElementById("qh-kq");
      if (!A || !B) { out.innerHTML = ""; return; }
      history.replaceState(null, "", "#/xungho?a=" + encodeURIComponent(A.id) + "&b=" + encodeURIComponent(B.id));
      var r1 = quanHe(A, B), r2 = quanHe(B, A);
      if (!r1) {
        out.innerHTML = '<div class="card">Chưa xác định được quan hệ giữa hai người này trong dữ liệu gia phả.</div>';
        return;
      }
      var h = '<div class="card">';
      if (r1.goi === "chính mình") h += '<p class="cau">Bạn đã chọn cùng một người.</p>';
      else {
        h += '<p class="cau">' + esc(A.ten) + " gọi " + esc(B.ten) + " là <b>" + esc(r1.goi) + "</b></p>";
        if (r2) h += '<p class="cau">' + esc(B.ten) + " gọi " + esc(A.ten) + " là <b>" + esc(r2.goi) + "</b></p>";
        if (r1.path && r1.path.length > 1) {
          h += '<p class="small muted" style="margin-top:14px">Đường quan hệ' + (r1.lca ? " (tổ tiên chung: " + esc(r1.lca.ten) + ")" : "") + ":</p>" +
            '<div class="path">' + r1.path.map(function (p, i) {
              return (i ? '<span class="arr">→</span>' : "") + '<a class="chip' + (r1.lca && p.id === r1.lca.id ? " lca" : "") +
                '" href="#/nguoi/' + esc(p.id) + '">' + esc(p.ten) + ' <span class="nho">Đời ' + (p.doi || "?") + "</span></a>";
            }).join("") + "</div>";
        }
        h += '<p class="small muted" style="margin-top:14px">Lưu ý: cách gọi có thể khác nhau theo vùng miền. Trong họ, vai vế tính theo ngành (ngành trên, ngành dưới), không tính theo tuổi.</p>';
      }
      out.innerHTML = h + "</div>";
    }
  }

  // ================= TƯ LIỆU =================
  function trangTuLieu() {
    var t = D.tuLieu || {};
    var h = "<h1>Tư liệu dòng họ</h1>";
    if (t.lichSu && t.lichSu.length) {
      h += '<h2>Lịch sử – nguồn gốc</h2><div class="card">' +
        t.lichSu.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>";
    }
    if (thuyTo.length) {
      h += '<h2>Cụ Thủy tổ</h2><div class="chips">' + thuyTo.map(function (p) {
        return '<a class="chip" href="#/nguoi/' + esc(p.id) + '">' + esc(p.ten) + ' <span class="nho">' + esc(namSong(p)) + "</span></a>";
      }).join("") + "</div>";
    }
    if (t.nhaTho) {
      h += '<h2>Nhà thờ họ</h2><div class="card">' +
        (t.nhaTho.diaChi ? "<p><b>Địa chỉ:</b> " + esc(t.nhaTho.diaChi) + "</p>" : "") +
        (t.nhaTho.moTa ? "<p>" + esc(t.nhaTho.moTa) + "</p>" : "") +
        (t.nhaTho.banDo ? '<a class="btn" href="' + esc(t.nhaTho.banDo) + '" target="_blank" rel="noopener">📍 Chỉ đường đến nhà thờ họ</a>' : "") +
        "</div>";
    }
    var sk = dsGio.filter(function (g) { return g.loai === "sukien"; });
    if (sk.length) {
      h += '<h2>Ngày chung của cả họ</h2><div class="card"><ul class="gio-list">' + sk.map(gioItem).join("") + "</ul></div>";
    }
    if (t.tocUoc && t.tocUoc.length) {
      h += '<h2>Tộc ước</h2><div class="card"><ol>' +
        t.tocUoc.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></div>";
    }
    app.innerHTML = h;
  }

  // ================= QUỸ HỌ =================
  function trangQuy() {
    var q = D.quyHo || {};
    var h = "<h1>Quỹ họ &amp; Khuyến học</h1>";
    if (q.ghiChu) h += '<p class="muted">' + esc(q.ghiChu) + "</p>";
    var dg = q.dongGop || [];
    if (dg.length) {
      var tong = dg.reduce(function (s, x) { return s + (+x.soTien || 0); }, 0);
      h += '<h2>Danh sách đóng góp</h2><div class="table-wrap"><table class="bang"><thead><tr><th>Họ tên</th><th>Chi</th><th>Năm</th><th style="text-align:right">Số tiền</th><th>Ghi chú</th></tr></thead><tbody>' +
        dg.map(function (x) {
          return "<tr><td>" + esc(x.ten) + "</td><td>" + esc(x.chi || "") + "</td><td>" + esc(x.nam || "") +
            '</td><td class="so">' + tien(x.soTien) + "</td><td>" + esc(x.ghiChu || "") + "</td></tr>";
        }).join("") +
        '<tr><td colspan="3"><b>Tổng cộng</b></td><td class="so"><b>' + tien(tong) + "</b></td><td></td></tr></tbody></table></div>";
    }
    var kh = q.khuyenHoc || [];
    if (kh.length) {
      h += '<h2>Bảng vàng khuyến học</h2><div class="table-wrap"><table class="bang"><thead><tr><th>Họ tên</th><th>Thành tích</th><th>Năm</th></tr></thead><tbody>' +
        kh.map(function (x) { return "<tr><td>" + esc(x.ten) + "</td><td>" + esc(x.thanhTich) + "</td><td>" + esc(x.nam || "") + "</td></tr>"; }).join("") +
        "</tbody></table></div>";
    }
    app.innerHTML = h;
  }
  function tien(n) { return (+n || 0).toLocaleString("vi-VN") + " đ"; }

  // ================= ĐIỀU HƯỚNG =================
  function parseHash() {
    var h = location.hash.replace(/^#\/?/, "");
    var qi = h.indexOf("?");
    var path = qi === -1 ? h : h.slice(0, qi);
    var query = {};
    if (qi !== -1) h.slice(qi + 1).split("&").forEach(function (kv) {
      var p = kv.split("=");
      if (p[0]) query[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || "").replace(/\+/g, " "));
    });
    var seg = path.split("/");
    return { route: seg[0] || "", param: seg[1] ? decodeURIComponent(seg[1]) : "", query: query };
  }

  function render() {
    var r = parseHash();
    document.querySelectorAll("#nav a").forEach(function (a) {
      var on = a.dataset.r === r.route || (r.route === "nguoi" && a.dataset.r === "tim");
      a.classList.toggle("active", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    switch (r.route) {
      case "cay": cayGiaPha(r.param, r.query); break;
      case "tim": timNguoi(r.query); break;
      case "nguoi": trangNguoi(r.param); break;
      case "gio": trangGio(); break;
      case "xungho": trangXungHo(r.query); break;
      case "tulieu": trangTuLieu(); break;
      case "quyho": trangQuy(); break;
      default: trangChu();
    }
    if (r.route !== "cay" || !r.param) window.scrollTo(0, 0);
    var act = document.querySelector("#nav a.active");
    if (act && act.scrollIntoView) act.scrollIntoView({ block: "nearest", inline: "center" });
  }

  window.addEventListener("hashchange", render);
  render();
})();
