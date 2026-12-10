/*
 * Gia phả — các trang và điều hướng.
 * Logic nghiệp vụ: js/logic.js (window.GP). Component: js/ui.js (window.UI).
 * Cây gia phả: js/cay.js. Quy chuẩn thiết kế: .claude/skills/genealogy-design
 */
(function () {
  "use strict";
  var app = document.getElementById("app");
  var icon = window.UI_ICON.icon, matTrongDong = window.UI_ICON.matTrongDong;

  // ================= DỮ LIỆU LỖI =================
  if (!window.GP || window.GP.loi) {
    app.innerHTML = window.UI.errorState("Chưa đọc được dữ liệu gia phả",
      "<p>File <code>data/giapha.js</code> có thể đang bị sai cú pháp. Thường gặp:</p><ol>" +
      "<li>Thiếu dấu phẩy <code>,</code> ở cuối một dòng người.</li>" +
      "<li>Thiếu dấu ngoặc kép <code>\"</code> quanh tên hoặc ngày.</li>" +
      "<li>Thiếu dấu ngoặc <code>}</code> hoặc <code>]</code>.</li></ol>" +
      "<p>Trên GitHub, mở tab <b>History</b> của file để so với lần sửa trước.</p>");
    return;
  }

  var G = window.GP, UI = window.UI;
  var D = G.D, TT = G.TT, NGUOI = G.NGUOI, byId = G.byId, esc = G.esc;
  // Công tắc trong thongTin (data/giapha.js). Không ghi gì = hiện.
  var HIEN_CHI = TT.hienChi !== false, HIEN_QUY = TT.hienQuyHo !== false;
  if (!HIEN_CHI) {
    NGUOI.forEach(function (p) { delete p.chi; });
    ((D.quyHo && D.quyHo.dongGop) || []).forEach(function (x) { delete x.chi; });
    window.CayGiaPha.trangThai.chi = "";
  }
  var HOANH_PHI = TT.hoanhPhi || "Uống nước nhớ nguồn";
  var CAU_DOI = TT.cauDoi && TT.cauDoi.length === 2 ? TT.cauDoi
    : ["Cây có cội mới nở cành xanh ngọn", "Nước có nguồn mới bể rộng sông sâu"];
  var BAO_TRUOC = TT.soNgayBaoTruoc || 30;
  var THANG_AM = ["", "Giêng", "Hai", "Ba", "Tư", "Năm", "Sáu", "Bảy", "Tám", "Chín", "Mười", "Mười Một", "Chạp"];

  function link(p) { return '<a href="#/nguoi/' + esc(p.id) + '">' + esc(p.ten) + "</a>"; }
  function dsChi() { return G.uniq(NGUOI.map(function (p) { return p.chi; }).filter(Boolean)).sort(); }
  function dsDoi() { return G.uniq(NGUOI.map(function (p) { return p.doi; }).filter(Boolean)).sort(function (a, b) { return a - b; }); }
  function tenGio(g) { return g.loai === "sukien" ? "<strong>" + esc(g.s.ten) + "</strong>" : "Giỗ " + G.ongBa(g.p) + " " + link(g.p); }
  function moTaGio(g) {
    if (g.loai === "sukien") return esc(g.s.ghiChu || "Ngày chung của cả họ");
    var s = UI.moTaNgan(g.p), nm = G.namMat(g.p);
    if (nm && g.ngay.getFullYear() - nm > 0) s += ". Giỗ lần thứ " + (g.ngay.getFullYear() - nm);
    return esc(s);
  }
  function eventItem(g) {
    if (g.loai === "sinhnhat") {
      var tuoi = +g.p.namSinh ? g.ngay.getFullYear() - g.p.namSinh : 0;
      return '<li class="event"><span class="to-lich" aria-hidden="true"><span class="thang">Tháng ' + (g.ngay.getMonth() + 1) + '</span><span class="ngay">' +
        g.ngay.getDate() + '</span><span class="am">Sinh nhật</span></span><div><div class="tieu-de">Sinh nhật ' + link(g.p) + '</div><div class="chi-tiet">' +
        G.THU[g.ngay.getDay()] + ", " + G.fmtNgay(g.ngay) + (tuoi > 0 ? ". Tròn " + tuoi + " tuổi" : "") + "<br>" + esc(UI.moTaNgan(g.p)) + "</div></div>" +
        UI.demNguoc(g.con) + "</li>";
    }
    return '<li class="event">' + UI.toLich(g.ngay, g.am) +
      '<div><div class="tieu-de">' + tenGio(g) + '</div><div class="chi-tiet">' +
      G.THU[g.ngay.getDay()] + ", " + G.fmtNgay(g.ngay) + " (âm lịch " + G.fmtAm(g.am) + ")<br>" + moTaGio(g) + "</div></div>" +
      UI.demNguoc(g.con) + "</li>";
  }
  /** Sinh nhật (dương lịch) của người còn sống có ghi ngaySinh "ngày/tháng" hoặc "ngày/tháng/năm" */
  function dsSinhNhat() {
    var out = [];
    NGUOI.forEach(function (p) {
      var m = p.ngaySinh && String(p.ngaySinh).match(/^\s*(\d{1,2})\/(\d{1,2})/);
      if (!m || G.daMat(p)) return;
      var y = G.homNay.getFullYear(), nd = new Date(y, m[2] - 1, +m[1]);
      if (nd < G.homNay) nd = new Date(y + 1, m[2] - 1, +m[1]);
      out.push({ loai: "sinhnhat", p: p, ngay: nd, con: Math.round((nd - G.homNay) / G.MS_NGAY) });
    });
    return out;
  }
  /** Khung báo trên trang chủ: việc hôm nay, nếu không có thì việc gần nhất sắp tới */
  function khungBao() {
    var tatCa = G.dsGio.concat(dsSinhNhat()).sort(function (a, b) { return a.con - b.con; });
    if (!tatCa.length) return "";
    var gan = tatCa[0].con, ds = tatCa.filter(function (x) { return x.con === gan; }), ngay = ds[0].ngay;
    var tieuDe = gan === 0 ? "Hôm nay" : gan === 1 ? "Ngày mai" : "Sắp tới, còn " + gan + " ngày";
    var am = ds.filter(function (x) { return x.am; })[0];
    var ngayChu = G.THU[ngay.getDay()] + ", " + G.fmtNgay(ngay) + (am ? " (âm lịch " + G.fmtAm(am.am) + ")" : "");
    return '<section class="gio-homnay" aria-live="polite"><h2>' + icon("lich") + tieuDe + '</h2><p class="ngay-bao">' + ngayChu + "</p><ul>" +
      ds.map(function (x) {
        if (x.loai === "sinhnhat") {
          var tuoi = +x.p.namSinh ? x.ngay.getFullYear() - x.p.namSinh : 0;
          return "<li>Sinh nhật " + link(x.p) + '<span class="chi-tiet">' + esc(UI.moTaNgan(x.p)) + (tuoi > 0 ? ". Tròn " + tuoi + " tuổi" : "") + "</span></li>";
        }
        return "<li>" + (x.loai === "sukien" ? "<b>" + esc(x.s.ten) + "</b>" : "Giỗ " + G.ongBa(x.p) + " " + link(x.p)) +
          '<span class="chi-tiet">' + moTaGio(x) + "</span></li>";
      }).join("") + "</ul></section>";
  }
  function selectHtml(id, nhan, opts, chon) {
    if (/-chi$/.test(id) && !dsChi().length) return "";
    return '<div class="field"><label class="field-label" for="' + id + '">' + nhan + '</label><select class="select" id="' + id + '">' +
      opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(chon || "") === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>"; }).join("") +
      "</select></div>";
  }
  /** Người đứng đầu mỗi chi: người trong họ có chi X mà cha không thuộc chi X */
  function dauChi() {
    return dsChi().map(function (c) {
      var dau = NGUOI.filter(function (p) {
        var cha = byId[p.cha];
        return G.huyetThong[p.id] && p.chi === c && (!cha || cha.chi !== c);
      }).sort(function (a, b) { return (a.doi || 0) - (b.doi || 0); });
      return { chi: c, dau: dau, so: NGUOI.filter(function (p) { return p.chi === c; }).length };
    });
  }

  // ================= KHUNG: HEADER, MENU, FOOTER =================
  var MENU = [
    ["", "Trang chủ", "nha", "Ngày giỗ sắp tới, nguồn cội dòng họ"],
    ["cay", "Cây gia phả", "cay", "Xem các đời, các chi"],
    ["tim", "Tìm người", "tim", "Gõ tên, không cần dấu"],
    ["gio", "Ngày giỗ", "lich", "Lịch giỗ cả năm theo âm lịch"],
    ["xungho", "Cách xưng hô", "xungho", "Người này là gì của mình?"],
    ["tulieu", "Lịch sử họ", "sach", "Nguồn gốc, nhà thờ họ, tộc ước"]
  ];
  var coQuy = HIEN_QUY && D.quyHo && ((D.quyHo.dongGop || []).length || (D.quyHo.khuyenHoc || []).length);
  if (coQuy) MENU.push(["quyho", "Quỹ họ", "quy", "Đóng góp và khuyến học"]);

  document.getElementById("brand").innerHTML = matTrongDong(1) + '<span class="brand-ten">' + esc(TT.tieuDe || "Gia phả") + "</span>";
  document.getElementById("masthead-ngay").innerHTML =
    '<span class="dai">' + G.THU[G.homNay.getDay()] + ", </span><b>" + G.fmtNgay(G.homNay) + "</b><br>Âm lịch <b>" +
    G.amHomNay.ngay + "/" + G.amHomNay.thang + (G.amHomNay.nhuan ? " nhuận" : "") + "</b><span class=\"dai\"> năm " + G.AL.canChiNam(G.amHomNay.nam) + "</span>";
  document.getElementById("nav-list").innerHTML = MENU.map(function (m) {
    return '<li><a href="#/' + m[0] + '" data-r="' + m[0] + '">' + icon(m[2]) + m[1] + "</a></li>";
  }).join("");
  var CHINH = 4; // 4 mục đầu nằm ở thanh đáy, còn lại trong "Thêm"
  document.getElementById("bottom-nav").innerHTML = MENU.slice(0, CHINH).map(function (m) {
    return '<a href="#/' + m[0] + '" data-r="' + m[0] + '">' + icon(m[2]) + "<span>" + m[1] + "</span></a>";
  }).join("") + '<button type="button" id="nut-them" aria-haspopup="dialog">' + icon("them") + "<span>Thêm</span></button>";
  var sheet = document.getElementById("sheet-them");
  sheet.querySelector(".sheet-links").innerHTML = MENU.slice(CHINH).map(function (m) {
    return '<li><a href="#/' + m[0] + '" data-r="' + m[0] + '">' + icon(m[2]) + "<span>" + m[1] + '<span class="mo-ta">' + m[3] + "</span></span></a></li>";
  }).join("");
  UI.ganSheet(sheet);
  document.getElementById("nut-them").addEventListener("click", function () { UI.moSheet(sheet); });
  document.getElementById("footer").innerHTML = matTrongDong(1) +
    "<p><b>" + esc(TT.tieuDe || "Gia phả") + "</b></p>" + (TT.queQuan ? "<p>" + esc(TT.queQuan) + "</p>" : "") +
    "<p>Thông tin cần bổ sung hoặc sửa, xin báo cho trưởng chi.</p>";

  // ================= TRANG CHỦ =================
  function trangChu() {
    var sap = G.dsGio.concat(dsSinhNhat()).filter(function (g) { return g.con > 0 && g.con <= BAO_TRUOC; })
      .sort(function (a, b) { return a.con - b.con; });
    var coSinhNhat = sap.some(function (g) { return g.loai === "sinhnhat"; });
    var soDoi = dsDoi().length, chi = dauChi();
    function veDoi(cau) {
      return '<p class="cau-doi"><span class="sr-only">' + esc(cau) + "</span>" +
        cau.split(/\s+/).map(function (w) { return '<span aria-hidden="true">' + esc(w) + "</span>"; }).join("") + "</p>";
    }
    var h = "";
    if (TT.duLieuMau) h += '<div class="notice">' + icon("canhbao") + "<span>Đây là <b>dữ liệu mẫu</b> để xem thử. Thay bằng thông tin thật trong file <code>data/giapha.js</code>.</span></div>";

    h += '<section class="hero" aria-labelledby="ten-ho">' + matTrongDong(3, "hero-van") +
      '<div class="hero-grid">' + veDoi(CAU_DOI[1]) +
      '<div class="hero-chinh"><p class="hoanh-phi">' + esc(HOANH_PHI) + "</p>" +
      '<span class="tien-to">Gia phả</span><h1 id="ten-ho">' + esc(TT.tenHo || TT.tieuDe || "Dòng họ") + "</h1>" +
      '<p class="cau-doi-ngang"><span>' + esc(CAU_DOI[0]) + "</span><span>" + esc(CAU_DOI[1]) + "</span></p>" +
      (TT.queQuan ? '<p class="que">Quê gốc: ' + esc(TT.queQuan) + "</p>" : "") +
      '<div class="hero-search"><form id="f-tim" role="search">' +
      '<div class="field" style="flex:1"><label class="field-label" for="q-home">Tìm người trong họ</label>' +
      '<div style="display:flex;gap:var(--sp-2)"><div class="search-box" style="flex:1">' + icon("tim") +
      '<input class="input input-lon" type="search" id="q-home" name="q" placeholder="Ví dụ: Thái Doãn A…" autocomplete="off" spellcheck="false"></div>' +
      '<button class="btn" type="submit" style="min-height:3.5rem">Tìm</button></div></div></form></div>' +
      '<div class="hero-loi-tat"><a class="btn btn-nhe" href="#/cay">' + icon("cay") + "Xem cây gia phả</a>" +
      '<a class="btn btn-nhe" href="#/xungho">' + icon("xungho") + "Cách xưng hô</a></div>" +
      "</div>" + veDoi(CAU_DOI[0]) + "</div></section>";

    h += khungBao();

    h += '<div class="home-grid"><section aria-labelledby="h-sap"><div class="section-head"><h2 id="h-sap">' + (coSinhNhat ? "Giỗ, sinh nhật sắp tới" : "Ngày giỗ sắp tới") + '</h2>' +
      '<a href="#/gio">Xem cả năm</a></div>';
    h += sap.length ? '<ul class="event-list">' + sap.map(eventItem).join("") + "</ul>"
      : '<p class="muted">Không có ngày giỗ nào trong ' + BAO_TRUOC + " ngày tới.</p>";
    h += "</section>";

    var ls = (D.tuLieu && D.tuLieu.lichSu) || [];
    h += '<section class="nguon-coi" aria-labelledby="h-nc"><div class="section-head"><h2 id="h-nc">Nguồn cội</h2></div>' +
      (ls[0] ? "<p>" + esc(ls[0]) + "</p>" : "") +
      '<p class="tong-ket">Gia phả hiện ghi ' + NGUOI.length + " người, qua " + soDoi + " đời" + (chi.length ? ", chia làm " + chi.length + " chi" : "") + ".</p>" +
      '<a href="#/tulieu">Đọc lịch sử dòng họ</a></section></div>';

    if (chi.length) {
      h += '<div class="hoa-van-ke">' + matTrongDong(1) + "</div>";
      h += '<section aria-labelledby="h-chi"><div class="section-head"><h2 id="h-chi">Các chi trong họ</h2><p>Bấm vào một chi để xem trên cây gia phả.</p></div><ul class="cac-chi">' +
        chi.map(function (c) {
          var d = c.dau[0];
          return '<li><a href="#/cay?chi=' + encodeURIComponent(c.chi) + '" data-chi="' + esc(c.chi) + '"><span class="so-chi">' + esc(c.chi) + '</span><span class="noi-dung"><span class="ten">Chi ' + esc(c.chi) +
            (d ? ", cụ " + esc(d.ten) + " đứng đầu" : "") + '</span><span class="mo-ta">' + c.so + " người trong gia phả" + (d && d.doi ? ", bắt đầu từ đời " + d.doi : "") + "</span></span>" + icon("phai") + "</a></li>";
        }).join("") + "</ul></section>";
    }
    if (TT.loiNgo) h += '<div class="hoa-van-ke">' + matTrongDong(1) + '</div><p class="loi-ngo">“' + esc(TT.loiNgo) + "”</p>";

    app.innerHTML = h;
    document.getElementById("f-tim").addEventListener("submit", function (e) {
      e.preventDefault();
      location.hash = "#/tim?q=" + encodeURIComponent(document.getElementById("q-home").value.trim());
    });
  }

  // ================= TÌM NGƯỜI =================
  var MOI_TRANG = 30;
  function timNguoi(query) {
    var doiOpts = [["", "Tất cả các đời"]].concat(dsDoi().map(function (d) { return [d, "Đời " + d]; }));
    var chiOpts = [["", "Tất cả"]].concat(dsChi().map(function (c) { return [c, "Chi " + c]; }));
    app.innerHTML = '<div class="page-head"><h1>Tìm người</h1><p>Gõ tên, tên húy hoặc tên thường gọi. Không cần gõ dấu.</p></div>' +
      '<div class="field"><label class="field-label" for="q">Tên người cần tìm</label><div class="search-box">' + icon("tim") +
      '<input class="input input-lon" type="search" id="q" name="q" value="' + esc(query.q || "") + '" placeholder="Ví dụ: Thái Doãn A…" autocomplete="off" spellcheck="false"></div></div>' +
      '<div class="filters">' + selectHtml("f-doi", "Đời", doiOpts, query.doi) + selectHtml("f-chi", "Chi", chiOpts, query.chi) +
      selectHtml("f-gt", "Giới tính", [["", "Tất cả"], ["nam", "Nam"], ["nu", "Nữ"]], query.gt) +
      selectHtml("f-tt", "Tình trạng", [["", "Tất cả"], ["song", "Còn sống"], ["mat", "Đã mất"]], query.tt) + "</div>" +
      '<p class="result-count" id="count" aria-live="polite"></p><div id="kq"></div>';
    var trang = Math.max(1, +query.trang || 1);
    ["q", "f-doi", "f-chi", "f-gt", "f-tt"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener(id === "q" ? "input" : "change", function () { trang = 1; chay(); });
    });
    if (!query.q) document.getElementById("q").focus({ preventScroll: true });
    chay();

    function chay() {
      var qRaw = document.getElementById("q").value.trim(), qv = G.khongDau(qRaw);
      var tu = qv ? qv.split(/\s+/) : [];
      var f = { doi: val("f-doi"), chi: val("f-chi"), gt: val("f-gt"), tt: val("f-tt") };
      var kq = NGUOI.filter(function (p) {
        if (f.doi && String(p.doi) !== f.doi) return false;
        if (f.chi && p.chi !== f.chi) return false;
        if (f.gt && (p.gioiTinh || "nam") !== f.gt) return false;
        if (f.tt === "song" && G.daMat(p)) return false;
        if (f.tt === "mat" && !G.daMat(p)) return false;
        return G.khop(p, tu);
      });
      kq.sort(function (a, b) {
        var ea = qv && G.khongDau(a.ten) === qv ? 0 : 1, eb = qv && G.khongDau(b.ten) === qv ? 0 : 1;
        return ea - eb || (a.doi || 0) - (b.doi || 0);
      });
      var trung = qv && kq.filter(function (p) { return G.khongDau(p.ten) === qv; }).length > 1;
      document.getElementById("count").textContent = kq.length ? "Tìm thấy " + kq.length + " người." + (trung ? " Có người trùng tên, xem dòng mô tả để phân biệt." : "") : "";
      var soTrang = Math.ceil(kq.length / MOI_TRANG);
      if (trang > soTrang) trang = Math.max(1, soTrang);
      var params = [];
      if (qRaw) params.push("q=" + encodeURIComponent(qRaw));
      Object.keys(f).forEach(function (k) { if (f[k]) params.push(k + "=" + encodeURIComponent(f[k])); });
      function taoLink(n) { return "#/tim?" + params.concat(n > 1 ? ["trang=" + n] : []).join("&"); }
      document.getElementById("kq").innerHTML = kq.length
        ? '<ul class="member-list">' + kq.slice((trang - 1) * MOI_TRANG, trang * MOI_TRANG).map(function (p) { return UI.memberRow(p, tu); }).join("") + "</ul>" + UI.pagination(trang, soTrang, taoLink)
        : UI.emptyState("Không tìm thấy ai", "Thử gõ ít chữ hơn (ví dụ chỉ gõ tên), hoặc chọn lại “Tất cả” ở các ô lọc.",
          '<button type="button" class="btn btn-phu" id="xoa-loc">Xóa bộ lọc</button>');
      var xoa = document.getElementById("xoa-loc");
      if (xoa) xoa.addEventListener("click", function () { location.hash = "#/tim"; });
      history.replaceState(null, "", taoLink(trang).replace(/\?$/, ""));
    }
    function val(id) { var el = document.getElementById(id); return el ? el.value : ""; }
  }

  // ================= CÂY GIA PHẢ =================
  var cayHienTai = null;
  function cayGiaPha(param, query) {
    var S = window.CayGiaPha.trangThai;
    var dsDs = query.xem === "ds";
    var chiChon = !HIEN_CHI ? "" : query.chi !== undefined ? query.chi : (S.chi || "");
    var maxDoi = Math.max.apply(null, dsDoi().concat([1]));
    var chiOpts = [["", "Tất cả"]].concat(dsChi().map(function (c) { return [c, "Chi " + c]; }));
    var doiOpts = [["", "Chọn…"]].concat(G.range(1, maxDoi).map(function (d) { return [d, "Đời " + d]; }));
    app.innerHTML = '<div class="page-head"><h1>Cây gia phả</h1><p>' +
      (dsDs ? "Bấm vào tên để xem thông tin, bấm vào dòng để mở hoặc thu gọn con cháu."
        : "Bấm vào một người để xem thông tin. Nút tròn dưới mỗi ô để mở hoặc thu gọn con cháu.") + "</p></div>" +
      '<div class="tree-toolbar"><div class="tim-trong-cay" id="tim-cay"></div>' +
      selectHtml("t-chi", "Chi", chiOpts, chiChon) + selectHtml("t-doi", "Mở đến đời", doiOpts, "") +
      '<div class="segmented" role="tablist" aria-label="Cách xem">' +
      '<a role="tab" href="#/cay' + (chiChon ? "?chi=" + encodeURIComponent(chiChon) : "") + '" aria-selected="' + !dsDs + '">' + icon("sodo") + "Sơ đồ</a>" +
      '<a role="tab" href="#/cay?xem=ds' + (chiChon ? "&chi=" + encodeURIComponent(chiChon) : "") + '" aria-selected="' + dsDs + '">' + icon("danhsach") + "Danh sách</a></div></div>" +
      '<div id="tree-area"></div>';

    var area = document.getElementById("tree-area");
    var tuyChon = {
      chi: chiChon, focusId: param && byId[param] ? param : null, giuKhung: !!S.view,
      onChi: function (c) { var el = document.getElementById("t-chi"); if (el) el.value = c; }
    };
    if (cayHienTai && cayHienTai.huy) cayHienTai.huy();
    cayHienTai = dsDs ? window.CayGiaPha.veDanhSach(area, tuyChon) : window.CayGiaPha.ve(area, tuyChon);

    UI.picker(document.getElementById("tim-cay"), "Tìm trong cây", null, function (p) {
      if (!p) return;
      if (dsDs) location.hash = "#/cay/" + p.id + "?xem=ds";
      else cayHienTai.timVaDen(p.id);
    });
    var tChi = document.getElementById("t-chi");
    if (tChi) tChi.addEventListener("change", function () {
      var c = this.value;
      var q = [];
      if (dsDs) q.push("xem=ds");
      if (c) q.push("chi=" + encodeURIComponent(c));
      history.replaceState(null, "", "#/cay" + (q.length ? "?" + q.join("&") : ""));
      if (dsDs) { S.chi = c; cayHienTai = window.CayGiaPha.veDanhSach(area, { chi: c }); }
      else cayHienTai.datChi(c);
    });
    document.getElementById("t-doi").addEventListener("change", function () {
      if (+this.value) cayHienTai.moDenDoi(+this.value);
      this.value = "";
    });

    var conLai = NGUOI.filter(function (p) {
      return !G.huyetThong[p.id] && !G.voChong(p).some(function (v) { return G.huyetThong[v.id]; });
    });
    if (conLai.length) {
      var div = document.createElement("section");
      div.className = "chua-xep";
      div.innerHTML = "<h2>Chưa xếp được vào cây</h2><p class=\"muted\">Những người này chưa có cha, mẹ hoặc vợ, chồng trong cây. Kiểm tra lại các trường <code>cha</code>, <code>me</code>, <code>voChong</code> trong dữ liệu.</p>" +
        '<ul class="member-list">' + conLai.map(function (p) { return UI.memberRow(p, [], true); }).join("") + "</ul>";
      app.appendChild(div);
    }
  }

  // ================= HỒ SƠ THÀNH VIÊN =================
  function trangNguoi(id) {
    var p = byId[id];
    if (!p) { trang404(); return; }
    var cha = byId[p.cha], me = byId[p.me], vc = G.voChong(p), cs = G.con(p);
    var anhEm = (cha || me) ? NGUOI.filter(function (x) {
      return x.id !== p.id && ((p.cha && x.cha === p.cha) || (p.me && x.me === p.me));
    }).sort(G.soSanhThuTu) : [];
    var laDauRe = !G.huyetThong[p.id] && vc.some(function (v) { return G.huyetThong[v.id]; });
    document.title = p.ten + " — " + (TT.tieuDe || "Gia phả");

    var h = UI.breadcrumb([["Trang chủ", "#/"], ["Tìm người", "#/tim"], [p.ten]]);
    h += '<header class="profile-head">' + UI.avatar(p, true) + "<div><h1>" + esc(p.ten) + "</h1>" +
      (p.tenKhac ? '<p class="ten-khac">' + esc(p.tenKhac) + "</p>" : "") +
      '<div class="tags">' + (p.doi ? '<span class="tag">Đời ' + p.doi + "</span>" : "") + (p.chi ? UI.tagChi(p.chi) : "") +
      (laDauRe ? '<span class="tag">' + (p.gioiTinh === "nu" ? "Con dâu trong họ" : "Con rể trong họ") + "</span>" : "") +
      (G.daMat(p) ? '<span class="tag tag-mat">Đã mất</span>' : "") + "</div>" +
      '<div class="btn-row"><a class="btn" href="#/cay/' + esc(p.id) + '">' + icon("cay") + "Xem trên cây</a>" +
      '<a class="btn btn-phu" href="#/xungho?a=' + esc(p.id) + '">' + icon("xungho") + "Người này là gì của tôi?</a></div></div></header>";

    var rows = [["Giới tính", p.gioiTinh === "nu" ? "Nữ" : "Nam"]];
    if (p.ngaySinh) rows.push(["Ngày sinh", esc(p.ngaySinh) + ' <span class="phu">Dương lịch' + (p.namSinh ? ", năm " + G.AL.canChiNam(+p.namSinh) : "") + "</span>"]);
    else if (p.namSinh) rows.push(["Năm sinh", esc(p.namSinh) + ' <span class="phu">Năm ' + G.AL.canChiNam(+p.namSinh) + "</span>"]);
    if (G.daMat(p)) {
      rows.push(["Ngày mất", p.ngayMat ? esc(p.ngayMat) + ' <span class="phu">Dương lịch</span>' : G.namMat(p) ? "Năm " + G.namMat(p) : "Không rõ"]);
      var gio = G.ngayGioAm(p);
      if (gio) {
        var lt = G.lanToi(gio.ngay, gio.thang), con = lt ? Math.round((lt - G.homNay) / G.MS_NGAY) : null;
        rows.push(["Ngày giỗ", "<b>Ngày " + gio.ngay + " tháng " + gio.thang + " âm lịch</b>" +
          (lt ? '<span class="phu">Lần tới: ' + G.THU[lt.getDay()] + ", " + G.fmtNgay(lt) + (con === 0 ? " (hôm nay)" : " (còn " + con + " ngày)") + "</span>" : "")]);
      }
      if (p.mo) rows.push(["Nơi an táng", esc(p.mo) + (p.moBanDo ? '<span class="phu"><a href="' + esc(p.moBanDo) + '" target="_blank" rel="noopener">' + icon("ghim") + " Xem bản đồ</a></span>" : "")]);
    }

    h += '<div class="profile-grid"><div><section><h2>Thông tin</h2><dl class="facts">' +
      rows.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("") + "</dl></section>";
    if (p.tieuSu) h += '<section><h2>Tiểu sử</h2><p class="tieu-su">' + esc(p.tieuSu) + "</p></section>";
    h += "</div><section aria-labelledby=\"h-gd\"><h2 id=\"h-gd\">Gia đình</h2>";
    function nhom(tieuDe, ds) {
      return ds.length ? '<div class="family-group"><h3>' + tieuDe + '</h3><ul class="member-list">' + ds.map(function (x) { return UI.memberRow(x, [], true); }).join("") + "</ul></div>" : "";
    }
    var gd = nhom("Cha mẹ", [cha, me].filter(Boolean)) + nhom(p.gioiTinh === "nu" ? "Chồng" : "Vợ", vc) +
      nhom("Anh chị em", anhEm) + nhom("Con (" + cs.length + ")", cs);
    h += (gd || '<p class="muted">Chưa có thông tin gia đình.</p>') + "</section></div>";
    app.innerHTML = h;
  }

  // ================= NGÀY GIỖ =================
  function trangGio(query) {
    var chiOpts = [["", "Tất cả"]].concat(dsChi().map(function (c) { return [c, "Chi " + c]; }));
    var chi = HIEN_CHI ? query.chi || "" : "";
    var ds = G.dsGio.filter(function (g) { return !chi || g.loai === "sukien" || g.p.chi === chi || (G.voChong(g.p)[0] && G.voChong(g.p)[0].chi === chi); });
    var h = '<div class="page-head"><h1>Ngày giỗ trong năm</h1><p>Sắp xếp theo ngày gần nhất. Ngày âm lịch được đổi sang dương lịch của năm nay.</p></div>' +
      '<div class="filters">' + selectHtml("g-chi", "Chi", chiOpts, chi) + "</div>";
    if (!ds.length) h += UI.emptyState("Chưa có ngày giỗ", "Thêm <code>gio: \"ngày/tháng\"</code> (âm lịch) hoặc <code>ngayMat</code> cho người đã mất trong file dữ liệu.");
    var nhom = [], theoThang = {};
    ds.forEach(function (g) {
      var k = g.am.thang;
      if (!theoThang[k]) { theoThang[k] = []; nhom.push(k); }
      theoThang[k].push(g);
    });
    nhom.forEach(function (t) {
      h += '<section class="thang-am"><h2>Tháng ' + THANG_AM[t] + " <small>âm lịch</small></h2>" +
        theoThang[t].map(function (g) {
          return '<div class="gio-row' + (g.con === 0 ? " homnay" : "") + '"><span class="ngay-am">' + g.am.ngay + "<small>âm lịch</small></span>" +
            '<div class="ten">' + tenGio(g) + '<span class="chi-tiet">' + G.THU[g.ngay.getDay()] + ", " + G.fmtNgay(g.ngay) + ". " + moTaGio(g) + "</span></div>" +
            UI.demNguoc(g.con) + "</div>";
        }).join("") + "</section>";
    });
    app.innerHTML = h;
    var gChi = document.getElementById("g-chi");
    if (gChi) gChi.addEventListener("change", function () {
      location.hash = "#/gio" + (this.value ? "?chi=" + encodeURIComponent(this.value) : "");
    });
  }

  // ================= CÁCH XƯNG HÔ =================
  function trangXungHo(query) {
    var A = null, B = null;
    app.innerHTML = '<div class="page-head"><h1>Cách xưng hô</h1><p>Chọn hai người để biết họ là gì của nhau và gọi nhau thế nào.</p></div>' +
      '<div class="sheet"><div class="qh-grid"><div id="pk-a"></div>' +
      '<button type="button" class="btn btn-phu btn-icon qh-swap" id="doi" aria-label="Đổi chỗ hai người" title="Đổi chỗ hai người">' + icon("doi") + "</button>" +
      '<div id="pk-b"></div></div></div><div id="qh-kq" class="qh-result" aria-live="polite"></div>';
    var pa = UI.picker(document.getElementById("pk-a"), "Người thứ nhất (ví dụ: bạn)", query.a, function (p) { A = p; ketQua(); });
    var pb = UI.picker(document.getElementById("pk-b"), "Người thứ hai", query.b, function (p) { B = p; ketQua(); });
    A = byId[query.a] || null; B = byId[query.b] || null;
    document.getElementById("doi").addEventListener("click", function () { var a = A; pa.dat(B); pb.dat(a); });
    ketQua();

    function ketQua() {
      var out = document.getElementById("qh-kq");
      if (!A || !B) { out.innerHTML = ""; return; }
      history.replaceState(null, "", "#/xungho?a=" + encodeURIComponent(A.id) + "&b=" + encodeURIComponent(B.id));
      var r1 = G.quanHe(A, B), r2 = G.quanHe(B, A);
      if (!r1) { out.innerHTML = UI.emptyState("Chưa xác định được quan hệ", "Hai người này chưa có tổ tiên chung hoặc quan hệ vợ chồng trong dữ liệu gia phả."); return; }
      if (r1.goi === "chính mình") { out.innerHTML = '<p class="muted">Bạn đang chọn cùng một người ở cả hai ô.</p>'; return; }
      var h = '<p class="qh-cau">' + esc(A.ten) + " gọi " + esc(B.ten) + " là <b>" + esc(r1.goi) + "</b></p>";
      if (r2) h += '<p class="qh-cau">' + esc(B.ten) + " gọi " + esc(A.ten) + " là <b>" + esc(r2.goi) + "</b></p>";
      if (r1.path && r1.path.length > 1) {
        h += '<h2 style="font-size:var(--fs-md);margin-top:var(--sp-6)">Đường quan hệ' + (r1.lca ? '</h2><p class="muted" style="margin:0">Tổ tiên chung: ' + esc(r1.lca.ten) + "</p>" : "</h2>") +
          '<div class="qh-path">' + r1.path.map(function (p, i) {
            return (i ? '<span class="arr" aria-hidden="true">' + icon("phai") + "</span>" : "") + '<a class="chip' + (r1.lca && p.id === r1.lca.id ? " lca" : "") +
              '" href="#/nguoi/' + esc(p.id) + '">' + esc(p.ten) + " <small>Đời " + (p.doi || "?") + "</small></a>";
          }).join("") + "</div>";
      }
      h += '<p class="muted" style="margin-top:var(--sp-5);font-size:var(--fs-sm)">Cách gọi có thể khác nhau theo vùng miền. Trong họ, vai vế tính theo ngành (ngành trên, ngành dưới), không tính theo tuổi.</p>';
      out.innerHTML = h;
    }
  }

  // ================= LỊCH SỬ DÒNG HỌ =================
  function trangTuLieu() {
    var t = D.tuLieu || {};
    var h = '<div class="editorial"><div class="page-head"><h1>Lịch sử dòng họ</h1></div>';
    if (t.lichSu && t.lichSu.length) h += '<div class="lead">' + t.lichSu.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") + "</div>";
    if (TT.loiNgo) h += '<blockquote class="trich-dan">' + esc(TT.loiNgo) + "</blockquote>";

    // Các đời: tóm tắt lấy trực tiếp từ dữ liệu (không suy diễn)
    var chiTheoDoi = {};
    dauChi().forEach(function (c) { c.dau.forEach(function (d) { (chiTheoDoi[d.doi] = chiTheoDoi[d.doi] || []).push({ chi: c.chi, p: d }); }); });
    var doiHtml = dsDoi().map(function (d) {
      var ng = NGUOI.filter(function (p) { return p.doi === d && G.huyetThong[p.id]; });
      var nam = ng.map(function (p) { return p.namSinh; }).filter(Boolean);
      var mo = ng.length + " người trong họ" + (nam.length ? ", sinh trong khoảng " + Math.min.apply(null, nam) + (Math.max.apply(null, nam) !== Math.min.apply(null, nam) ? " – " + Math.max.apply(null, nam) : "") : "") + ".";
      var tieuDe = d === 1 && G.thuyTo.length ? "Cụ Thủy tổ " + G.thuyTo.map(link).join(", ") : "";
      var chia = chiTheoDoi[d] ? "Chia chi: " + chiTheoDoi[d].map(function (x) { return "Chi " + esc(x.chi) + " (cụ " + link(x.p) + ")"; }).join(", ") + "." : "";
      return '<li><span class="moc">Đời ' + d + '</span><div class="noi-dung">' + (tieuDe ? "<h3>" + tieuDe + "</h3>" : "") + "<p>" + mo + (chia ? "<br>" + chia : "") + "</p></div></li>";
    }).join("");
    h += '<section class="section"><h2 style="margin-bottom:var(--sp-5)">Các đời trong gia phả</h2><ol class="timeline">' + doiHtml + "</ol></section>";

    if (t.nhaTho) {
      h += '<section class="section"><h2 style="margin-bottom:var(--sp-3)">Nhà thờ họ</h2>' +
        (t.nhaTho.moTa ? "<p>" + esc(t.nhaTho.moTa) + "</p>" : "") +
        (t.nhaTho.diaChi ? '<p><b>Địa chỉ:</b> ' + esc(t.nhaTho.diaChi) + "</p>" : "") +
        (t.nhaTho.banDo ? '<a class="btn" href="' + esc(t.nhaTho.banDo) + '" target="_blank" rel="noopener">' + icon("ghim") + "Chỉ đường đến nhà thờ họ</a>" : "") + "</section>";
    }
    var sk = G.dsGio.filter(function (g) { return g.loai === "sukien"; });
    if (sk.length) h += '<section class="section"><h2 style="margin-bottom:var(--sp-3)">Ngày chung của cả họ</h2><ul class="event-list">' + sk.map(eventItem).join("") + "</ul></section>";
    if (t.tocUoc && t.tocUoc.length) h += '<section class="section"><h2 style="margin-bottom:var(--sp-3)">Tộc ước</h2><ol class="toc-uoc">' + t.tocUoc.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></section>";
    app.innerHTML = h + "</div>";
  }

  // ================= QUỸ HỌ =================
  function trangQuy() {
    var q = D.quyHo || {};
    var h = '<div class="page-head"><h1>Quỹ họ và khuyến học</h1>' + (q.ghiChu ? "<p>" + esc(q.ghiChu) + "</p>" : "") + "</div>";
    var dg = q.dongGop || [];
    if (dg.length) {
      var tong = dg.reduce(function (s, x) { return s + (+x.soTien || 0); }, 0);
      h += '<section><h2 style="margin-bottom:var(--sp-3)">Danh sách đóng góp</h2><div class="table-wrap"><table class="bang"><thead><tr><th scope="col">Họ tên</th>' + (HIEN_CHI ? '<th scope="col">Chi</th>' : "") + '<th scope="col">Năm</th><th scope="col" class="so">Số tiền</th><th scope="col">Ghi chú</th></tr></thead><tbody>' +
        dg.map(function (x) { return "<tr><td>" + esc(x.ten) + "</td>" + (HIEN_CHI ? "<td>" + esc(x.chi || "") + "</td>" : "") + '<td class="so">' + esc(x.nam || "") + '</td><td class="so">' + G.soTien(x.soTien) + "</td><td>" + esc(x.ghiChu || "") + "</td></tr>"; }).join("") +
        '</tbody><tfoot><tr><td colspan="' + (HIEN_CHI ? 3 : 2) + '">Tổng cộng</td><td class="so">' + G.soTien(tong) + "</td><td></td></tr></tfoot></table></div></section>";
    }
    var kh = q.khuyenHoc || [];
    if (kh.length) {
      h += '<section class="section"><h2 style="margin-bottom:var(--sp-3)">Bảng vàng khuyến học</h2><div class="table-wrap"><table class="bang"><thead><tr><th scope="col">Họ tên</th><th scope="col">Thành tích</th><th scope="col">Năm</th></tr></thead><tbody>' +
        kh.map(function (x) { return "<tr><td>" + esc(x.ten) + "</td><td>" + esc(x.thanhTich) + '</td><td class="so">' + esc(x.nam || "") + "</td></tr>"; }).join("") + "</tbody></table></div></section>";
    }
    app.innerHTML = h;
  }

  function trang404() {
    app.innerHTML = UI.errorState("Không có trang này", '<p>Đường dẫn có thể đã cũ hoặc gõ nhầm.</p><a class="btn" href="#/">' + icon("nha") + "Về trang chủ</a>");
  }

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

  var TRANG = { "": trangChu, cay: cayGiaPha, tim: timNguoi, nguoi: trangNguoi, gio: trangGio, xungho: trangXungHo, tulieu: trangTuLieu, quyho: trangQuy };
  var lanDau = true;
  function render() {
    var r = parseHash();
    var tuyen = r.route === "nguoi" ? "tim" : r.route;
    document.querySelectorAll("[data-r]").forEach(function (a) {
      if (a.dataset.r === tuyen) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
    var them = document.getElementById("nut-them");
    if (MENU.slice(CHINH).some(function (m) { return m[0] === tuyen; })) them.setAttribute("aria-current", "page"); else them.removeAttribute("aria-current");
    var m = MENU.filter(function (x) { return x[0] === tuyen; })[0];
    document.title = (m && m[0] ? m[1] + " — " : "") + (TT.tieuDe || "Gia phả");
    if (cayHienTai && cayHienTai.huy && r.route !== "cay") { cayHienTai.huy(); cayHienTai = null; }
    try {
      if (r.route === "quyho" && !coQuy) trang404();
      else if (TRANG.hasOwnProperty(r.route)) TRANG[r.route](r.param || r.query, r.query);
      else trang404();
    } catch (err) {
      console.error(err);
      app.innerHTML = UI.errorState("Trang này gặp lỗi khi hiển thị", "<p>Thử tải lại trang. Nếu vẫn lỗi, có thể dữ liệu của một người đang ghi sai định dạng (ví dụ ngày mất không theo dạng ngày/tháng/năm).</p>");
    }
    if (!lanDau) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); }
    lanDau = false;
  }
  // Các trang nhận (param, query): chuẩn hóa lại cho đúng chữ ký
  TRANG.tim = (function (f) { return function (_, q) { f(q); }; })(timNguoi);
  TRANG.gio = (function (f) { return function (_, q) { f(q); }; })(trangGio);
  TRANG.xungho = (function (f) { return function (_, q) { f(q); }; })(trangXungHo);
  TRANG.cay = function (param, q) { cayGiaPha(typeof param === "string" ? param : "", q); };

  window.addEventListener("hashchange", render);
  render();
})();
