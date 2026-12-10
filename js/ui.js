/*
 * COMPONENT DÙNG CHUNG — trả về chuỗi HTML hoặc gắn hành vi.
 * Danh mục đầy đủ: docs/design/COMPONENT_INVENTORY.md
 * Mọi trang dùng các hàm này thay vì tự viết lại markup.
 */
(function () {
  "use strict";
  var icon = window.UI_ICON.icon;
  function G() { return window.GP; }
  function esc(s) { return G().esc(s); }

  /** Avatar: ảnh nếu có, không thì chữ cái cuối của tên */
  function avatar(p, lon) {
    var g = G();
    var cls = "avatar" + (lon ? " avatar-lon" : "") + (p.gioiTinh === "nu" ? " nu" : "") + (g.daMat(p) ? " mat" : "");
    var inner = p.anh
      ? '<img src="' + esc(p.anh) + '" alt="Ảnh ' + esc(p.ten) + '" width="240" height="240" loading="lazy">'
      : '<span aria-hidden="true">' + esc(g.chuCai(p)) + "</span>";
    return '<span class="' + cls + '">' + inner + "</span>";
  }

  function tagChi(chi) {
    return '<span class="tag tag-chi" data-chi="' + esc(chi) + '">Chi ' + esc(chi) + "</span>";
  }

  /** Mô tả ngắn để phân biệt người trùng tên — câu văn tự nhiên */
  function moTaNgan(p) {
    var g = G(), cau = [];
    var dau = [];
    if (p.doi) dau.push("Đời " + p.doi);
    if (p.chi) dau.push("Chi " + p.chi);
    if (dau.length) cau.push(dau.join(", "));
    var cha = g.byId[p.cha], me = g.byId[p.me];
    var con = p.gioiTinh === "nu" ? "Con gái" : "Con";
    if (cha) cau.push(con + " ông " + cha.ten);
    else if (me) cau.push(con + " bà " + me.ten);
    else if (!g.huyetThong[p.id]) {
      var vc = g.voChong(p)[0];
      if (vc) cau.push((p.gioiTinh === "nu" ? "Vợ ông " : "Chồng bà ") + vc.ten);
    }
    var ns = g.namSong(p);
    if (ns) cau.push(ns);
    return cau.join(". ");
  }

  /** Một dòng thành viên (link tới hồ sơ). tu: các từ khóa để tô sáng */
  function memberRow(p, tu, gon) {
    var g = G();
    tu = tu || [];
    return '<li><a class="member-row' + (gon ? " member-row-gon" : "") + '" href="#/nguoi/' + esc(p.id) + '">' + avatar(p) +
      '<span class="noi-dung"><span class="ten">' + g.toSang(p.ten, tu) + "</span>" +
      (p.tenKhac && !gon ? ' <span class="ten-khac">(' + g.toSang(p.tenKhac, tu) + ")</span>" : "") +
      '<span class="mo-ta">' + esc(gon ? g.namSong(p) || moTaNgan(p) : moTaNgan(p)) + "</span></span>" +
      icon("phai") + "</a></li>";
  }

  function breadcrumb(items) {
    return '<nav class="breadcrumb" aria-label="Đường dẫn"><ol>' + items.map(function (it, i) {
      return "<li>" + (it[1] && i < items.length - 1 ? '<a href="' + it[1] + '">' + esc(it[0]) + "</a>" : '<span aria-current="page">' + esc(it[0]) + "</span>") + "</li>";
    }).join("") + "</ol></nav>";
  }

  /** Phân trang: taoLink(n) trả về href cho trang n */
  function pagination(trang, soTrang, taoLink) {
    if (soTrang <= 1) return "";
    var h = '<nav class="pagination" aria-label="Phân trang">';
    if (trang > 1) h += '<a href="' + taoLink(trang - 1) + '" aria-label="Trang trước">' + icon("trai") + "</a>";
    for (var i = 1; i <= soTrang; i++) {
      if (soTrang > 7 && i > 2 && i < soTrang - 1 && Math.abs(i - trang) > 1) {
        if (i === 3 || i === soTrang - 2) h += '<span aria-hidden="true">…</span>';
        continue;
      }
      h += i === trang ? '<span aria-current="page">' + i + "</span>" : '<a href="' + taoLink(i) + '">' + i + "</a>";
    }
    if (trang < soTrang) h += '<a href="' + taoLink(trang + 1) + '" aria-label="Trang sau">' + icon("phai") + "</a>";
    return h + "</nav>";
  }

  function emptyState(tieuDe, noiDung, hanhDong) {
    return '<div class="state" role="status">' + icon("tim") + "<h2>" + esc(tieuDe) + "</h2>" +
      (noiDung ? "<p>" + noiDung + "</p>" : "") + (hanhDong || "") + "</div>";
  }
  function errorState(tieuDe, noiDungHtml) {
    return '<div class="state state-loi" role="alert">' + icon("canhbao") + "<h2>" + esc(tieuDe) + "</h2>" + noiDungHtml + "</div>";
  }

  function toLich(d, am) {
    return '<span class="to-lich" aria-hidden="true"><span class="thang">Tháng ' + (d.getMonth() + 1) + '</span><span class="ngay">' +
      d.getDate() + '</span><span class="am">Âm ' + am.ngay + "/" + am.thang + "</span></span>";
  }
  function demNguoc(n) {
    if (n === 0) return '<span class="dem-nguoc gan">Hôm nay</span>';
    if (n === 1) return '<span class="dem-nguoc gan">Ngày mai</span>';
    return '<span class="dem-nguoc' + (n <= 7 ? " gan" : "") + '">Còn ' + n + " ngày</span>";
  }

  /**
   * Ô chọn người theo mẫu ARIA combobox (gõ tên → danh sách gợi ý).
   * Phím: ↑ ↓ chọn, Enter xác nhận, Esc đóng.
   */
  var demPicker = 0;
  function picker(box, nhan, chonId, onChon, goiY) {
    var g = G(), id = "pk" + (++demPicker);
    box.innerHTML = '<div class="field"><label class="field-label" for="' + id + '">' + esc(nhan) + "</label>" +
      '<div class="picker search-box">' + icon("tim") +
      '<input class="input" type="text" id="' + id + '" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="' + id + '-ds" placeholder="' + esc(goiY || "Gõ tên, ví dụ: nguyen van an…") + '" autocomplete="off" spellcheck="false">' +
      '<ul class="picker-list" id="' + id + '-ds" role="listbox" hidden></ul></div>' +
      '<div class="picker-chosen" aria-live="polite"></div></div>';
    var inp = box.querySelector("input"), list = box.querySelector("ul"), chosen = box.querySelector(".picker-chosen");
    var kq = [], viTri = -1;
    function dong() { list.hidden = true; inp.setAttribute("aria-expanded", "false"); inp.removeAttribute("aria-activedescendant"); viTri = -1; }
    function dat(p, imLang) {
      inp.value = p ? p.ten : "";
      chosen.textContent = p ? moTaNgan(p) : "";
      dong();
      if (!imLang) onChon(p);
    }
    function danhDau(i) {
      viTri = i;
      list.querySelectorAll('[role="option"]').forEach(function (o, j) { o.setAttribute("aria-selected", j === i ? "true" : "false"); });
      var o = list.querySelector("#" + id + "-o" + i);
      if (o) { inp.setAttribute("aria-activedescendant", o.id); o.scrollIntoView({ block: "nearest" }); }
    }
    if (chonId && g.byId[chonId]) dat(g.byId[chonId], true);
    inp.addEventListener("input", function () {
      var tu = g.khongDau(inp.value).split(/\s+/).filter(Boolean);
      if (!tu.length) { dong(); return; }
      kq = g.NGUOI.filter(function (p) { return g.khop(p, tu); }).slice(0, 12);
      list.innerHTML = kq.length ? kq.map(function (p, i) {
        return '<li role="option" id="' + id + "-o" + i + '" data-id="' + esc(p.id) + '" aria-selected="false">' + g.toSang(p.ten, tu) +
          '<span class="mo-ta">' + esc(moTaNgan(p)) + "</span></li>";
      }).join("") : '<li class="trong" role="presentation">Không thấy ai có tên này. Thử gõ ít chữ hơn.</li>';
      list.hidden = false; inp.setAttribute("aria-expanded", "true"); viTri = -1;
    });
    list.addEventListener("mousedown", function (e) { e.preventDefault(); });
    list.addEventListener("click", function (e) {
      var o = e.target.closest('[role="option"]');
      if (o) dat(g.byId[o.dataset.id]);
    });
    inp.addEventListener("keydown", function (e) {
      if (list.hidden) return;
      var n = list.querySelectorAll('[role="option"]').length;
      if (e.key === "ArrowDown") { e.preventDefault(); danhDau(Math.min(n - 1, viTri + 1)); }
      else if (e.key === "ArrowUp") { e.preventDefault(); danhDau(Math.max(0, viTri - 1)); }
      else if (e.key === "Enter") { if (n) { e.preventDefault(); dat(kq[Math.max(0, viTri)]); } }
      else if (e.key === "Escape") { e.preventDefault(); dong(); }
    });
    inp.addEventListener("blur", function () { setTimeout(dong, 120); });
    return { dat: dat, input: inp };
  }

  /** Bảng trượt (native <dialog>): có sẵn bẫy focus, phím Esc, nền mờ */
  function moSheet(dialog) {
    if (typeof dialog.showModal === "function") dialog.showModal(); else dialog.setAttribute("open", "");
  }
  function ganSheet(dialog) {
    dialog.addEventListener("click", function (e) {
      if (e.target === dialog || e.target.closest("[data-dong-sheet]")) dialog.close();
      if (e.target.closest("a")) dialog.close();
    });
  }

  window.UI = {
    icon: icon, avatar: avatar, tagChi: tagChi, moTaNgan: moTaNgan, memberRow: memberRow,
    breadcrumb: breadcrumb, pagination: pagination, emptyState: emptyState, errorState: errorState,
    toLich: toLich, demNguoc: demNguoc, picker: picker, moSheet: moSheet, ganSheet: ganSheet
  };
})();
