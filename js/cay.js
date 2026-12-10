/*
 * CÂY GIA PHẢ TƯƠNG TÁC
 * - Bố cục: phả đồ từ trên xuống, mỗi nhánh chiếm bề rộng của chính nó
 *   (cha mẹ nằm giữa các con) → các đường nối không bao giờ cắt nhau.
 * - Mỗi ô là một người huyết thống; vợ/chồng ghi trong cùng ô (không vẽ thêm ô)
 *   để quan hệ cha mẹ – con cái luôn rõ ràng.
 * - Zoom (nút, con lăn, chụm 2 ngón), kéo, vừa màn hình, toàn màn hình,
 *   mở/thu nhánh, tìm và focus, tô đậm dòng tổ tiên của người đang chọn.
 * - Chỉ ĐỌC dữ liệu. Không suy diễn hay thay đổi quan hệ.
 * Tài liệu: docs/design/FAMILY_TREE_DESIGN.md
 */
(function () {
  "use strict";

  var W = 232;        // bề rộng ô (px, khớp với CSS qua style inline)
  var GAP_X = 28;     // khoảng cách ngang giữa hai nhánh
  var LV = 178;       // khoảng cách giữa hai đời
  var LEFT = 84;      // chừa chỗ cho nhãn "Đời n" bên trái
  var TOP = 24;
  var K_MIN = 0.2, K_MAX = 1.6;

  // Trạng thái giữ lại khi chuyển trang trong cùng phiên
  var S = { thuGon: null, chi: "", view: null, chon: null };

  function G() { return window.GP; }
  function UI() { return window.UI; }

  function moDenDoi(n) {
    var g = G();
    S.thuGon = new Set();
    g.NGUOI.forEach(function (p) {
      if (g.huyetThong[p.id] && (p.doi || 0) >= n && g.con(p).length) S.thuGon.add(p.id);
    });
  }
  function khoiTao() {
    if (S.thuGon) return;
    var g = G();
    var soNguoi = g.NGUOI.filter(function (p) { return g.huyetThong[p.id]; }).length;
    if (soNguoi <= 60) S.thuGon = new Set(); else moDenDoi(3);
  }

  // ---------- Bố cục ----------
  function dungCay() {
    var g = G(), roots = [], all = {};
    function build(p, depth, parent) {
      var cs = g.con(p);
      if (S.chi) cs = cs.filter(function (c) { return g.coChi(c, S.chi); });
      var n = { p: p, depth: depth, parent: parent, kids: [], soCon: cs.length };
      all[p.id] = n;
      if (!S.thuGon.has(p.id)) n.kids = cs.map(function (c) { return build(c, depth + 1, n); });
      return n;
    }
    g.thuyTo.forEach(function (p) { roots.push(build(p, 0, null)); });
    function rong(n) {
      if (!n.kids.length) return (n.w = W);
      var s = 0;
      n.kids.forEach(function (k, i) { s += rong(k) + (i ? GAP_X : 0); });
      return (n.w = Math.max(W, s));
    }
    function dat(n, left) {
      n.y = TOP + n.depth * LV;
      if (!n.kids.length) { n.cx = left + n.w / 2; return; }
      var tong = n.kids.reduce(function (s, k, i) { return s + k.w + (i ? GAP_X : 0); }, 0);
      var x = left + (n.w - tong) / 2;
      n.kids.forEach(function (k) { dat(k, x); x += k.w + GAP_X; });
      n.cx = (n.kids[0].cx + n.kids[n.kids.length - 1].cx) / 2;
    }
    var x = LEFT, maxDepth = 0;
    roots.forEach(function (r) { rong(r); dat(r, x); x += r.w + GAP_X * 2; });
    Object.keys(all).forEach(function (id) { if (all[id].depth > maxDepth) maxDepth = all[id].depth; });
    return { roots: roots, all: all, width: x, maxDepth: maxDepth };
  }

  // ---------- Vẽ ----------
  function ve(container, tuyChon) {
    var g = G(), ui = UI(), esc = g.esc, icon = window.UI_ICON.icon;
    khoiTao();
    if (tuyChon && tuyChon.chi !== undefined) S.chi = tuyChon.chi;

    container.innerHTML =
      '<div class="tree-shell" id="tree-shell">' +
      '<div class="tree-viewport" id="tree-vp" tabindex="0" role="region" aria-label="Sơ đồ cây gia phả" aria-describedby="tree-hint">' +
      '<div class="tree-stage" id="tree-stage"></div></div>' +
      '<p class="tree-hint" id="tree-hint">Kéo để di chuyển, cuộn hoặc chụm hai ngón để phóng to. Phím mũi tên, + và − cũng dùng được.</p>' +
      '<div class="tree-zoom" role="group" aria-label="Điều khiển sơ đồ">' +
      '<button type="button" data-z="vao" aria-label="Phóng to" title="Phóng to">' + icon("cong") + "</button>" +
      '<button type="button" data-z="ra" aria-label="Thu nhỏ" title="Thu nhỏ">' + icon("tru") + "</button>" +
      '<button type="button" data-z="vua" aria-label="Vừa màn hình" title="Vừa màn hình">' + icon("vua") + "</button>" +
      (document.fullscreenEnabled ? '<button type="button" data-z="full" aria-label="Toàn màn hình" title="Toàn màn hình">' + icon("toanman") + "</button>" : "") +
      "</div>" +
      '<aside class="tree-panel" id="tree-panel" hidden aria-live="polite"></aside>' +
      "</div>";

    var shell = container.querySelector("#tree-shell");
    var vp = container.querySelector("#tree-vp");
    var stage = container.querySelector("#tree-stage");
    var panel = container.querySelector("#tree-panel");
    var L = null, nodeEls = {}, heights = {};

    function veLai(idMoi) {
      L = dungCay();
      var dongHo = {};
      if (S.chon && L.all[S.chon]) { for (var n = L.all[S.chon]; n; n = n.parent) dongHo[n.p.id] = true; }
      var h = "", doiDaVe = {};
      Object.keys(L.all).forEach(function (id) {
        var n = L.all[id], p = n.p;
        if (!doiDaVe[n.depth]) {
          doiDaVe[n.depth] = true;
          h += '<div class="tree-doi" data-doi="' + n.depth + '" style="top:' + (n.y + 6) + 'px;left:12px">Đời ' + (p.doi || n.depth + 1) + "</div>";
        }
        var vc = g.voChong(p);
        var cls = "tnode" + (g.daMat(p) ? " mat" : "") + (dongHo[id] ? " dong-ho" : "") + (S.chon === id ? " chon" : "") +
          (idMoi && idMoi[id] ? " moi" : "");
        var ns = g.namSong(p);
        h += '<div class="' + cls + '" data-id="' + esc(id) + '" style="left:' + (n.cx - W / 2) + "px;top:" + n.y + "px;width:" + W + 'px">' +
          '<button type="button" class="tnode-chinh" data-chon="' + esc(id) + '" aria-label="' + esc(p.ten + ", đời " + (p.doi || "?") + (ns ? ", " + ns : "") + ". Xem thông tin") + '">' +
          '<span class="tnode-ten">' + esc(p.ten) + "</span>" +
          (ns ? '<span class="tnode-nam">' + esc(ns) + "</span>" : "") +
          '<span class="tnode-tags">' + (p.chi ? ui.tagChi(p.chi) : "") + (g.daMat(p) ? '<span class="tag tag-mat">Đã mất</span>' : "") + "</span>" +
          "</button>" +
          (vc.length ? '<ul class="tnode-vc">' + vc.map(function (v) {
            return '<li><span class="nhan">' + (p.gioiTinh === "nu" ? "Chồng" : "Vợ") + '</span><a href="#/nguoi/' + esc(v.id) + '">' + esc(v.ten) + "</a>" +
              (g.namSong(v) ? '<span class="nam">' + esc(g.namSong(v)) + "</span>" : "") + "</li>";
          }).join("") + "</ul>" : "") +
          (n.soCon ? '<button type="button" class="tnode-mo" data-mo="' + esc(id) + '" aria-expanded="' + (!S.thuGon.has(id)) + '" aria-label="' +
            esc((S.thuGon.has(id) ? "Mở " : "Thu gọn ") + n.soCon + " người con của " + p.ten) + '">' +
            (S.thuGon.has(id) ? icon("cong") + n.soCon : icon("tru")) + "</button>" : "") +
          "</div>";
      });
      stage.innerHTML = '<svg class="tree-links" id="tree-links" width="' + L.width + '" height="' + (TOP + (L.maxDepth + 1) * LV) + '"></svg>' + h;
      nodeEls = {};
      stage.querySelectorAll(".tnode").forEach(function (el) { nodeEls[el.dataset.id] = el; });
      // Đo chiều cao thật (một lần đọc layout cho cả cây) rồi vẽ đường nối
      heights = {};
      Object.keys(nodeEls).forEach(function (id) { heights[id] = nodeEls[id].offsetHeight; });
      // Khoảng cách giữa các đời giãn theo ô cao nhất của đời trên (ví dụ người có nhiều vợ)
      var caoNhat = {};
      Object.keys(L.all).forEach(function (id) { var dp = L.all[id].depth; caoNhat[dp] = Math.max(caoNhat[dp] || 0, heights[id]); });
      var yDoi = [TOP];
      for (var i = 1; i <= L.maxDepth; i++) yDoi[i] = yDoi[i - 1] + Math.max(LV, (caoNhat[i - 1] || 0) + 64);
      L.cao = yDoi[L.maxDepth] + (caoNhat[L.maxDepth] || 0) + 40;
      Object.keys(L.all).forEach(function (id) { var n = L.all[id]; n.y = yDoi[n.depth]; nodeEls[id].style.top = n.y + "px"; });
      stage.querySelectorAll(".tree-doi").forEach(function (el) { el.style.top = (yDoi[+el.dataset.doi] + 6) + "px"; });
      stage.querySelector("#tree-links").setAttribute("height", L.cao);
      var d = "", dHo = "";
      Object.keys(L.all).forEach(function (id) {
        var n = L.all[id];
        if (!n.kids.length) return;
        var y1 = n.y + heights[id] + 14, y2 = n.kids[0].y, mid = Math.round(y1 + (y2 - y1) / 2); // +14: chừa nút tròn
        d += "M" + n.cx + "," + (n.y + heights[id]) + "V" + mid;
        d += "M" + n.kids[0].cx + "," + mid + "H" + n.kids[n.kids.length - 1].cx;
        n.kids.forEach(function (k) {
          d += "M" + k.cx + "," + mid + "V" + k.y;
          if (dongHo[k.p.id]) dHo += "M" + n.cx + "," + (n.y + heights[id]) + "V" + mid + "H" + k.cx + "V" + k.y;
        });
      });
      stage.querySelector("#tree-links").innerHTML = '<path d="' + d + '"/>' + (dHo ? '<path class="dong-ho" d="' + dHo + '"/>' : "");
      stage.style.width = L.width + "px";
    }

    // ---------- Khung nhìn ----------
    function apDung(hoatHinh) {
      var v = S.view;
      stage.classList.toggle("chuyen", !!hoatHinh);
      stage.style.transform = "translate(" + v.x + "px," + v.y + "px) scale(" + v.k + ")";
      if (hoatHinh) setTimeout(function () { stage.classList.remove("chuyen"); }, 340);
    }
    function kichThuoc() { return { w: vp.clientWidth, h: vp.clientHeight }; }
    function vuaManHinh(hoatHinh) {
      var kt = kichThuoc();
      var bw = L.width + 20, bh = L.cao || TOP + L.maxDepth * LV + 150;
      var k = Math.max(K_MIN, Math.min(1, (kt.w - 32) / bw, (kt.h - 32) / bh));
      S.view = { k: k, x: Math.max(16, (kt.w - bw * k) / 2), y: 16 };
      apDung(hoatHinh);
    }
    /** Lần đầu mở: chữ không nhỏ hơn 70% để người lớn tuổi đọc được, căn theo cụ Thủy tổ */
    function khungBanDau() {
      var kt = kichThuoc();
      var bw = L.width + 20, bh = L.cao || TOP + L.maxDepth * LV + 150;
      var k = Math.max(0.7, Math.min(1, (kt.w - 32) / bw, (kt.h - 32) / bh));
      var x = bw * k <= kt.w ? (kt.w - bw * k) / 2 : kt.w / 2 - (L.roots[0] ? L.roots[0].cx : 0) * k;
      S.view = { k: k, x: x, y: 16 };
      apDung(false);
    }
    function zoomTai(f, cx, cy, hoatHinh) {
      var v = S.view, k2 = Math.max(K_MIN, Math.min(K_MAX, v.k * f));
      v.x = cx - (cx - v.x) * (k2 / v.k);
      v.y = cy - (cy - v.y) * (k2 / v.k);
      v.k = k2;
      apDung(hoatHinh);
    }
    function denNguoi(id, hoatHinh) {
      var n = L.all[id];
      if (!n) return;
      var kt = kichThuoc(), v = S.view;
      v.k = Math.max(v.k, 0.8);
      // Bảng thông tin đang mở bên phải (máy tính) → đặt người vào phần còn trống
      var choTrong = (!panel.hidden && kt.w >= 600) ? kt.w - panel.offsetWidth - 24 : kt.w;
      v.x = choTrong / 2 - n.cx * v.k;
      v.y = Math.min(kt.h / 3, kt.h / 2 - 60) - n.y * v.k;
      apDung(hoatHinh);
    }
    function trongKhung(id) {
      var el = nodeEls[id];
      if (!el) return true;
      var r = el.getBoundingClientRect(), b = vp.getBoundingClientRect();
      return r.left >= b.left && r.right <= b.right && r.top >= b.top && r.bottom <= b.bottom;
    }

    // ---------- Bảng thông tin ----------
    function moBang(id) {
      var p = g.byId[id];
      if (!p) return;
      var cha = g.byId[p.cha], me = g.byId[p.me], vc = g.voChong(p), cs = g.con(p), gio = g.daMat(p) ? g.ngayGioAm(p) : null;
      var rows = [];
      if (p.doi) rows.push(["Đời", "Đời thứ " + p.doi + (p.chi ? ", Chi " + esc(p.chi) : "")]);
      var ns = g.namSong(p); if (ns) rows.push(["Năm", esc(ns)]);
      if (cha || me) rows.push(["Cha mẹ", [cha, me].filter(Boolean).map(function (x) { return '<a href="#/nguoi/' + esc(x.id) + '">' + esc(x.ten) + "</a>"; }).join("<br>")]);
      if (vc.length) rows.push([p.gioiTinh === "nu" ? "Chồng" : "Vợ", vc.map(function (x) { return '<a href="#/nguoi/' + esc(x.id) + '">' + esc(x.ten) + "</a>"; }).join("<br>")]);
      if (cs.length) rows.push(["Con", cs.length + " người"]);
      if (gio) rows.push(["Ngày giỗ", "Ngày " + gio.ngay + " tháng " + gio.thang + " âm lịch"]);
      panel.innerHTML =
        '<button type="button" class="btn btn-nhe btn-icon dong" data-dong aria-label="Đóng bảng thông tin">' + icon("dong") + "</button>" +
        '<div class="dau">' + ui.avatar(p) + "<div><h2>" + esc(p.ten) + "</h2>" + (p.tenKhac ? '<div class="muted" style="font-size:var(--fs-sm)">' + esc(p.tenKhac) + "</div>" : "") + "</div></div>" +
        '<dl class="facts">' + rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl>" +
        '<div class="btn-row"><a class="btn" href="#/nguoi/' + esc(id) + '">' + icon("nguoi") + "Xem hồ sơ</a>" +
        '<a class="btn btn-phu" href="#/xungho?a=' + esc(id) + '">' + icon("xungho") + "Xưng hô</a></div>";
      panel.hidden = false;
    }
    function dongBang() { panel.hidden = true; }

    // ---------- Thao tác ----------
    function chon(id, hoatHinh, canGiua) {
      S.chon = id;
      veLai();
      apDung(false);
      moBang(id);
      if (canGiua || !trongKhung(id)) denNguoi(id, hoatHinh);
    }
    function moToTien(id) {
      var p = g.byId[id];
      while (p) {
        var cha = g.byId[p.cha], me = g.byId[p.me];
        var bm = (cha && g.huyetThong[cha.id]) ? cha : (me && g.huyetThong[me.id]) ? me : null;
        if (bm) S.thuGon.delete(bm.id);
        p = bm;
      }
    }
    function timVaDen(id) {
      var p = g.byId[id];
      if (!p) return;
      if (!g.huyetThong[id]) { // dâu/rể: focus vào người vợ/chồng trong họ
        var vc = g.voChong(p).filter(function (v) { return g.huyetThong[v.id]; })[0];
        if (vc) id = vc.id; else return;
      }
      if (S.chi && !g.coChi(g.byId[id], S.chi) && g.byId[id].chi) S.chi = "";
      moToTien(id);
      chon(id, true, true);
      var nutChon = stage.querySelector('[data-chon="' + id + '"]');
      if (nutChon) nutChon.focus({ preventScroll: true });
      if (tuyChon && tuyChon.onChi) tuyChon.onChi(S.chi);
    }
    function doiNhanh(id) {
      var truoc = L.all[id], v = S.view;
      var sx = truoc.cx * v.k + v.x, sy = truoc.y * v.k + v.y;
      var cu = {}; Object.keys(L.all).forEach(function (k) { cu[k] = 1; });
      if (S.thuGon.has(id)) S.thuGon.delete(id); else S.thuGon.add(id);
      veLai();
      var moi = {}; Object.keys(L.all).forEach(function (k) { if (!cu[k]) moi[k] = 1; });
      if (Object.keys(moi).length) veLai(moi);
      var sau = L.all[id];
      v.x = sx - sau.cx * v.k; v.y = sy - sau.y * v.k;
      apDung(false);
      var nut = stage.querySelector('[data-mo="' + id + '"]');
      if (nut) nut.focus({ preventScroll: true });
    }

    // Kéo & chụm
    var con = new Map(), dau = null, daKeo = false, chanClick = false;
    vp.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.target.closest(".tree-zoom, .tree-panel")) return;
      con.set(e.pointerId, { x: e.clientX, y: e.clientY });
      daKeo = false;
      dau = { x: e.clientX, y: e.clientY, vx: S.view.x, vy: S.view.y, k: S.view.k, kc: null, pts: null };
      if (con.size === 2) {
        var a = Array.from(con.values());
        dau.kc = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        dau.mx = (a[0].x + a[1].x) / 2; dau.my = (a[0].y + a[1].y) / 2;
      }
    });
    vp.addEventListener("pointermove", function (e) {
      if (!con.has(e.pointerId) || !dau) return;
      con.set(e.pointerId, { x: e.clientX, y: e.clientY });
      var b = vp.getBoundingClientRect();
      if (con.size >= 2 && dau.kc) {
        var a = Array.from(con.values());
        var kc = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y);
        var mx = (a[0].x + a[1].x) / 2 - b.left, my = (a[0].y + a[1].y) / 2 - b.top;
        var k2 = Math.max(K_MIN, Math.min(K_MAX, dau.k * kc / dau.kc));
        S.view.x = mx - (dau.mx - b.left - dau.vx) * (k2 / dau.k);
        S.view.y = my - (dau.my - b.top - dau.vy) * (k2 / dau.k);
        S.view.k = k2; daKeo = true;
        apDung(false);
        return;
      }
      var dx = e.clientX - dau.x, dy = e.clientY - dau.y;
      if (!daKeo && Math.hypot(dx, dy) < 5) return;
      if (!daKeo) { daKeo = true; vp.setPointerCapture(e.pointerId); vp.classList.add("dang-keo"); }
      S.view.x = dau.vx + dx; S.view.y = dau.vy + dy;
      apDung(false);
    });
    function thaTay(e) {
      con.delete(e.pointerId);
      if (daKeo) chanClick = true;
      vp.classList.remove("dang-keo");
      if (con.size === 0) dau = null;
      else { var a = Array.from(con.values())[0]; dau = { x: a.x, y: a.y, vx: S.view.x, vy: S.view.y, k: S.view.k, kc: null }; }
    }
    vp.addEventListener("pointerup", thaTay);
    vp.addEventListener("pointercancel", thaTay);
    vp.addEventListener("lostpointercapture", function () { vp.classList.remove("dang-keo"); });
    vp.addEventListener("click", function (e) {
      if (chanClick) { chanClick = false; e.preventDefault(); e.stopPropagation(); return; }
      var mo = e.target.closest("[data-mo]");
      if (mo) { doiNhanh(mo.dataset.mo); return; }
      var c = e.target.closest("[data-chon]");
      if (c) {
        chon(c.dataset.chon, false, false);
        var n2 = stage.querySelector('[data-chon="' + c.dataset.chon + '"]');
        if (n2) n2.focus({ preventScroll: true });
      }
    }, true);
    vp.addEventListener("wheel", function (e) {
      e.preventDefault();
      var b = vp.getBoundingClientRect();
      zoomTai(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), e.clientX - b.left, e.clientY - b.top, false);
    }, { passive: false });
    vp.addEventListener("keydown", function (e) {
      if (e.target !== vp) return;
      var kt = kichThuoc(), buoc = 80, xuLy = true;
      switch (e.key) {
        case "ArrowLeft": S.view.x += buoc; apDung(false); break;
        case "ArrowRight": S.view.x -= buoc; apDung(false); break;
        case "ArrowUp": S.view.y += buoc; apDung(false); break;
        case "ArrowDown": S.view.y -= buoc; apDung(false); break;
        case "+": case "=": zoomTai(1.2, kt.w / 2, kt.h / 2, false); break;
        case "-": case "_": zoomTai(1 / 1.2, kt.w / 2, kt.h / 2, false); break;
        case "0": vuaManHinh(false); break;
        default: xuLy = false;
      }
      if (xuLy) e.preventDefault();
    });
    // Tab tới một ô nằm ngoài khung → đưa ô đó vào giữa
    vp.addEventListener("focusin", function (e) {
      var n = e.target.closest(".tnode");
      if (n && !trongKhung(n.dataset.id)) { vp.scrollTop = 0; vp.scrollLeft = 0; denNguoi(n.dataset.id, false); }
    });
    shell.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { dongBang(); vp.focus(); } });
    panel.addEventListener("click", function (e) {
      if (e.target.closest("[data-dong]")) { dongBang(); S.chon = null; veLai(); apDung(false); vp.focus(); }
    });
    container.querySelector(".tree-zoom").addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      var kt = kichThuoc();
      if (b.dataset.z === "vao") zoomTai(1.25, kt.w / 2, kt.h / 2, true);
      if (b.dataset.z === "ra") zoomTai(0.8, kt.w / 2, kt.h / 2, true);
      if (b.dataset.z === "vua") vuaManHinh(true);
      if (b.dataset.z === "full") {
        if (document.fullscreenElement) document.exitFullscreen(); else shell.requestFullscreen().catch(function () {});
      }
    });
    function doiToanMan() {
      var b = container.querySelector('[data-z="full"]');
      if (!b) return;
      var dang = document.fullscreenElement === shell;
      b.innerHTML = icon(dang ? "thoatman" : "toanman");
      b.setAttribute("aria-label", dang ? "Thoát toàn màn hình" : "Toàn màn hình");
      b.title = b.getAttribute("aria-label");
      setTimeout(function () { vuaManHinh(false); }, 60);
    }
    document.addEventListener("fullscreenchange", doiToanMan);

    // ---------- Khởi động ----------
    veLai();
    if (tuyChon && tuyChon.focusId && g.byId[tuyChon.focusId]) {
      S.view = S.view || { x: 0, y: 0, k: 1 };
      timVaDen(tuyChon.focusId);
    } else if (S.view && tuyChon && tuyChon.giuKhung) {
      apDung(false);
      if (S.chon) moBang(S.chon);
    } else {
      khungBanDau();
    }

    return {
      timVaDen: timVaDen,
      datChi: function (c) { S.chi = c; S.chon = null; dongBang(); veLai(); vuaManHinh(true); },
      moDenDoi: function (n) { moDenDoi(n); veLai(); vuaManHinh(true); },
      moHet: function () { S.thuGon.clear(); veLai(); vuaManHinh(true); },
      huy: function () { document.removeEventListener("fullscreenchange", doiToanMan); }
    };
  }

  // ---------- Dạng danh sách (giữ từ bản đầu, dùng chung trạng thái chi) ----------
  function veDanhSach(container, tuyChon) {
    var g = G(), ui = UI(), esc = g.esc, icon = window.UI_ICON.icon;
    khoiTao();
    if (tuyChon && tuyChon.chi !== undefined) S.chi = tuyChon.chi;
    function nut(p, moDen) {
      var cs = g.con(p);
      if (S.chi) cs = cs.filter(function (c) { return g.coChi(c, S.chi); });
      var vc = g.voChong(p), ns = g.namSong(p);
      var the = '<span class="lnode' + (g.daMat(p) ? " mat" : "") + (tuyChon && tuyChon.focusId === p.id ? " chon" : "") + '" id="ln-' + esc(p.id) + '">' +
        (cs.length ? '<span class="lnode-mo" aria-hidden="true">' + icon("phai") + "</span>" : '<span class="lnode-la" aria-hidden="true"></span>') +
        '<a class="ten" href="#/nguoi/' + esc(p.id) + '">' + esc(p.ten) + "</a>" +
        '<span class="tag">Đời ' + (p.doi || "?") + "</span>" + (p.chi ? ui.tagChi(p.chi) : "") +
        (ns ? '<span class="nam">' + esc(ns) + "</span>" : "") +
        (cs.length ? '<span class="nam">' + cs.length + " con</span>" : "") +
        (vc.length ? '<span class="vc">' + (p.gioiTinh === "nu" ? "Chồng: " : "Vợ: ") + vc.map(function (v) { return '<a href="#/nguoi/' + esc(v.id) + '">' + esc(v.ten) + "</a>"; }).join(", ") + "</span>" : "") +
        "</span>";
      if (!cs.length) return "<li>" + the + "</li>";
      return '<li><details' + (!S.thuGon.has(p.id) ? " open" : "") + ' data-id="' + esc(p.id) + '"><summary>' + the + "</summary><ul>" +
        cs.map(function (c) { return nut(c, moDen); }).join("") + "</ul></details></li>";
    }
    container.innerHTML = '<div class="tree-list"><ul>' + g.thuyTo.map(function (p) { return nut(p); }).join("") + "</ul></div>";
    // Đồng bộ trạng thái mở/thu với sơ đồ
    container.querySelectorAll("details").forEach(function (d) {
      d.addEventListener("toggle", function () { if (d.open) S.thuGon.delete(d.dataset.id); else S.thuGon.add(d.dataset.id); });
    });
    container.querySelectorAll("summary a").forEach(function (a) { a.addEventListener("click", function (e) { e.stopPropagation(); }); });
    if (tuyChon && tuyChon.focusId) {
      var el = container.querySelector("#ln-" + CSS.escape(tuyChon.focusId));
      if (el) {
        for (var c = el.parentElement; c && c !== container; c = c.parentElement) if (c.tagName === "DETAILS") c.open = true;
        setTimeout(function () { el.scrollIntoView({ block: "center" }); }, 30);
      }
    }
    return {
      moHet: function () { container.querySelectorAll("details").forEach(function (d) { d.open = true; }); },
      moDenDoi: function (n) { moDenDoi(n); veDanhSach(container, tuyChon); }
    };
  }

  window.CayGiaPha = { ve: ve, veDanhSach: veDanhSach, trangThai: S };
})();
