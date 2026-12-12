"""
Chuyển dữ liệu gia phả giữa file Excel và data/giapha.js.

  python tools/giapha_excel.py xuat  [file.xlsx]   # data/giapha.js  -> Excel (tạo file để điền)
  python tools/giapha_excel.py nhap  [file.xlsx]   # Excel -> data/giapha.js (kiểm tra lỗi trước khi ghi)

Chỉ thay hai phần "nguoi" (danh sách người) và "suKien" (ngày chung của họ) trong data/giapha.js.
Thông tin chung, lịch sử, quỹ họ... giữ nguyên.
Cần: pip install openpyxl
"""
import datetime
import json
import os
import re
import sys

from openpyxl import Workbook, load_workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Border, Font, PatternFill, Side
from openpyxl.utils import get_column_letter
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation

GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILE_DATA = os.path.join(GOC, "data", "giapha.js")
FILE_EXCEL = os.path.join(GOC, "Nhap-gia-pha.xlsx")

SHEET_NGUOI = "Danh sách người"
SHEET_SUKIEN = "Ngày chung của họ"
SHEET_HD = "Hướng dẫn"

# (tiêu đề cột, khóa trong giapha.js, kiểu, độ rộng, ghi chú cho ô tiêu đề)
COT = [
    ("Mã số *", "id", "ma", 9, "Mã riêng của mỗi người, không trùng nhau. Ví dụ: 1, 2, 3... hoặc 101, 102."),
    ("Họ và tên *", "ten", "chu", 24, "Họ tên đầy đủ, ví dụ: Thái Doãn Phúc"),
    ("Tên khác", "tenKhac", "chu", 20, "Tên húy, tên tự, tên thường gọi (nếu có)"),
    ("Giới tính *", "gioiTinh", "gioitinh", 10, "Chọn Nam hoặc Nữ"),
    ("Đời", "doi", "so", 7, "Bấm mũi tên để chọn đời. Cụ Thủy tổ là đời 1."),
    ("Chi", "chi", "chu", 7, "Bấm mũi tên để chọn chi (để trống nếu chưa chia chi)"),
    ("Mã số cha", "cha", "nguoi", 26, "Bấm mũi tên, chọn người cha trong danh sách. Người cha phải có dòng riêng trước."),
    ("Mã số mẹ", "me", "nguoi", 26, "Bấm mũi tên, chọn người mẹ trong danh sách (nếu mẹ có trong danh sách)."),
    ("Mã số vợ/chồng", "voChong", "dsnguoi", 26, "Bấm mũi tên, chọn vợ/chồng. Nhiều vợ: gõ thêm mã số, cách nhau dấu phẩy, ví dụ: 2, 30"),
    ("Con thứ", "thuTu", "so", 8, "Bấm mũi tên: con thứ mấy trong nhà, để biết anh/em"),
    ("Năm sinh", "namSinh", "so", 9, "Ví dụ: 1945. Không nhớ thì để trống."),
    ("Ngày sinh (dương lịch)", "ngaySinh", "ngay", 14, "ngày/tháng/năm, ví dụ 28/10/1990. Trang chủ sẽ báo sinh nhật. Chỉ ghi nếu người đó đồng ý."),
    ("Đã mất", "daMat", "co", 8, "Chọn Có nếu người này đã mất mà không rõ ngày, năm mất và ngày giỗ"),
    ("Năm mất", "namMat", "so", 9, "Ví dụ: 1920. Không nhớ thì để trống."),
    ("Ngày mất (dương lịch)", "ngayMat", "ngay", 14, "ngày/tháng/năm, ví dụ 12/12/1985. Web tự đổi ra ngày giỗ âm lịch."),
    ("Ngày giỗ (âm lịch)", "ngayMatAm", "giỗ", 12, "ngày/tháng ÂM lịch, ví dụ 27/04. Dùng khi chỉ nhớ ngày giỗ."),
    ("Nơi an táng", "mo", "chu", 22, "Mộ ở đâu"),
    ("Link bản đồ mộ", "moBanDo", "chu", 16, "Link Google Maps vị trí mộ (nếu có)"),
    ("Tiểu sử", "tieuSu", "chu", 36, "Vài dòng về người này"),
    ("Ảnh", "anh", "chu", 14, "Tên file ảnh trong thư mục anh/, ví dụ anh/thai-doan-phuc.jpg"),
]
COT_SUKIEN = [
    ("Tên ngày *", "ten", 28, "Ví dụ: Giỗ Tổ họ Thái Doãn"),
    ("Ngày âm lịch *", "ngayAm", 14, "ngày/tháng ÂM lịch, ví dụ 10/03"),
    ("Ghi chú", "ghiChu", 50, "Ví dụ: Con cháu về nhà thờ họ dự lễ."),
]
THU_TU_KHOA = [c[1] for c in COT if c[1]]
SO_DONG_CONG_THUC = 1000  # các ô chọn (dropdown) có sẵn tới dòng này
SHEET_DM = "Danh mục"  # trang ẩn chứa danh sách "mã - tên" cho ô chọn cha, mẹ, vợ/chồng

MAU_SON, MAU_GIAY, MAU_DONG = "781F25", "FAF5E8", "B28B46"
FONT = "Arial"


# ---------------- Đọc / ghi data/giapha.js ----------------
def _ket_thuc_chuoi(s, i):
    q = s[i]
    i += 1
    while s[i] != q:
        i += 2 if s[i] == "\\" else 1
    return i


def tim_mang(s, khoa):
    """Vị trí [bat_dau, ket_thuc] của mảng `khoa: [ ... ]` (đã bỏ qua chuỗi, chú thích)."""
    m = re.search(r"(^|\n)\s*" + khoa + r"\s*:\s*\[", s)
    if not m:
        raise SystemExit("Không tìm thấy phần '%s' trong data/giapha.js" % khoa)
    i = m.end() - 1
    bat_dau, sau = i, 0
    while i < len(s):
        c = s[i]
        if c in "\"'":
            i = _ket_thuc_chuoi(s, i)
        elif s.startswith("//", i):
            i = s.index("\n", i)
        elif s.startswith("/*", i):
            i = s.index("*/", i) + 1
        elif c == "[":
            sau += 1
        elif c == "]":
            sau -= 1
            if sau == 0:
                return bat_dau, i
        i += 1
    raise SystemExit("Phần '%s' trong data/giapha.js thiếu dấu ]" % khoa)


def js_sang_json(t):
    """Đổi một mảng/đối tượng viết kiểu JavaScript sang JSON (khóa không ngoặc kép, chú thích, dấu phẩy thừa)."""
    out, i = [], 0
    while i < len(t):
        c = t[i]
        if c in "\"'":
            j = _ket_thuc_chuoi(t, i)
            noi = t[i + 1:j]
            if c == "'":
                noi = noi.replace('\\"', '"').replace('"', '\\"').replace("\\'", "'")
            out.append('"' + noi + '"')
            i = j + 1
        elif t.startswith("//", i):
            i = t.index("\n", i) if "\n" in t[i:] else len(t)
        elif t.startswith("/*", i):
            i = t.index("*/", i) + 2
        elif re.match(r"[A-Za-z_$]", c):
            m = re.match(r"[A-Za-z_$][\w$]*", t[i:])
            tu = m.group(0)
            sau = t[i + len(tu):].lstrip()
            out.append('"%s"' % tu if sau.startswith(":") else tu)
            i += len(tu)
        else:
            out.append(c)
            i += 1
    j = "".join(out)
    j = re.sub(r",(\s*[\]}])", r"\1", j)
    return json.loads(j)


def doc_data():
    s = open(FILE_DATA, encoding="utf-8").read()
    a, b = tim_mang(s, "nguoi")
    c, d = tim_mang(s, "suKien")
    return s, js_sang_json(s[a:b + 1]), js_sang_json(s[c:d + 1])


def gia_tri_js(v):
    return json.dumps(v, ensure_ascii=False)


def doi_tuong_js(o, thu_tu):
    khoa = [k for k in thu_tu if k in o] + [k for k in o if k not in thu_tu]
    return "{ " + ", ".join("%s: %s" % (k, gia_tri_js(o[k])) for k in khoa) + " }"


def ghi_data(nguoi, sukien):
    s = open(FILE_DATA, encoding="utf-8").read()
    dong, doi_truoc = [], object()
    for p in nguoi:
        if p.get("doi") != doi_truoc:
            doi_truoc = p.get("doi")
            dong.append("    // ===== %s =====" % ("ĐỜI %s" % doi_truoc if doi_truoc else "CHƯA RÕ ĐỜI"))
        dong.append("    " + doi_tuong_js(p, THU_TU_KHOA) + ",")
    if dong:
        dong[-1] = dong[-1].rstrip(",")
    moi_nguoi = "[\n" + "\n".join(dong) + "\n  ]"
    moi_sk = "[\n" + ",\n".join("    " + doi_tuong_js(x, ["ten", "ngayAm", "ghiChu"]) for x in sukien) + "\n  ]"
    a, b = tim_mang(s, "nguoi")
    s = s[:a] + moi_nguoi + s[b + 1:]
    c, d = tim_mang(s, "suKien")
    s = s[:c] + moi_sk + s[d + 1:]
    open(FILE_DATA, "w", encoding="utf-8", newline="\n").write(s)


# ---------------- XUẤT: giapha.js -> Excel ----------------
def sang_o(p, khoa, kieu):
    v = p.get(khoa)
    if khoa == "ngayMatAm" and v is None:
        v = p.get("gio")
    if v is None or v == "":
        return None
    if kieu == "gioitinh":
        return "Nữ" if v == "nu" else "Nam"
    if kieu == "co":
        return "Có" if v else None
    if kieu == "dsnguoi":
        return ", ".join(str(x) for x in v)
    if kieu in ("ma", "nguoi", "ngay", "giỗ", "chu"):
        return str(v)
    return v


def xuat(duong_dan):
    _, nguoi, sukien = doc_data()
    biet = set(THU_TU_KHOA) | {"gio"}
    la = sorted({k for p in nguoi for k in p} - biet)
    if la:
        raise SystemExit("Dữ liệu có trường chưa có cột trong Excel: %s. Dừng để không làm mất dữ liệu." % ", ".join(la))

    wb = Workbook()
    vien = Border(bottom=Side(style="thin", color="C9B98F"))
    tieu_de_font = Font(name=FONT, bold=True, color="FFFFFF", size=11)
    tieu_de_nen = PatternFill("solid", fgColor=MAU_SON)
    thuong = Font(name=FONT, size=11)

    # --- Hướng dẫn ---
    hd = wb.active
    hd.title = SHEET_HD
    hd.sheet_view.showGridLines = False
    hd.column_dimensions["A"].width = 3
    hd.column_dimensions["B"].width = 100
    noi_dung = [
        ("CÁCH NHẬP GIA PHẢ BẰNG FILE EXCEL NÀY", "tieude"),
        ("", None),
        ("1. Mở trang \"%s\". Mỗi dòng là một người (cả con dâu, con rể)." % SHEET_NGUOI, None),
        ("2. Các cột có dấu * là bắt buộc: Mã số, Họ và tên, Giới tính.", None),
        ("3. Mỗi người có một MÃ SỐ riêng, không trùng nhau (1, 2, 3...). Đã dùng rồi thì đừng đổi.", None),
        ("4. Các cột Giới tính, Đời, Chi, Con thứ, Cha, Mẹ, Vợ/chồng, Đã mất có MŨI TÊN: bấm vào ô rồi chọn, khỏi gõ.", None),
        ("   Cha, mẹ, vợ/chồng hiện dạng \"mã số - họ tên\", ví dụ \"3 - Thái Đình 1\". Hãy nhập dòng của cha mẹ trước, rồi mới chọn.", None),
        ("   Gõ tay chỉ mã số (ví dụ 3) cũng được. Người có hai vợ: chọn một bà, rồi gõ thêm \", 30\" cho bà thứ hai.", None),
        ("5. Ngày tháng gõ theo dạng ngày/tháng/năm, ví dụ 28/10/1990. Ngày giỗ âm lịch gõ ngày/tháng, ví dụ 27/04.", None),
        ("", None),
        ("NGƯỜI ĐÃ MẤT, chọn MỘT trong các cách:", "dam"),
        ("   • Biết ngày mất dương lịch: điền \"Ngày mất (dương lịch)\" → web tự tính ngày giỗ âm lịch.", None),
        ("   • Chỉ nhớ ngày giỗ: điền \"Ngày giỗ (âm lịch)\", ví dụ 27/04. Năm sinh, năm mất để trống cũng được.", None),
        ("   • Không nhớ gì: chọn \"Có\" ở cột \"Đã mất\".", None),
        ("", None),
        ("NGƯỜI CÒN SỐNG: muốn trang chủ báo sinh nhật thì điền \"Ngày sinh (dương lịch)\", ví dụ 28/10/1990.", None),
        ("", None),
        ("LƯU Ý RIÊNG TƯ: trang gia phả ai có link cũng xem được.", "dam"),
        ("   Không ghi số điện thoại, địa chỉ nhà, số CCCD. Ngày sinh chỉ ghi khi người đó đồng ý.", None),
        ("", None),
        ("Các dòng có sẵn là DỮ LIỆU MẪU để xem cách điền: hãy sửa hoặc xóa đi rồi nhập người thật.", "dam"),
        ("Trang \"%s\": các ngày chung của cả họ (Giỗ Tổ, tảo mộ...)." % SHEET_SUKIEN, None),
        ("Điền xong, lưu file và gửi lại để cập nhật lên trang web.", None),
    ]
    for i, (t, kieu) in enumerate(noi_dung, start=2):
        o = hd.cell(row=i, column=2, value=t)
        o.font = Font(name=FONT, size=16 if kieu == "tieude" else 12, bold=kieu in ("tieude", "dam"),
                      color=MAU_SON if kieu == "tieude" else "392A20")
        o.alignment = Alignment(wrap_text=True, vertical="top")

    # --- Danh sách người ---
    ws = wb.create_sheet(SHEET_NGUOI)
    vi_tri = {c[1]: i for i, c in enumerate(COT, start=1) if c[1]}
    for j, (td, khoa, kieu, rong, ghi_chu) in enumerate(COT, start=1):
        o = ws.cell(row=1, column=j, value=td)
        o.font = tieu_de_font
        o.fill = tieu_de_nen if khoa else PatternFill("solid", fgColor="8A6A2F")
        o.alignment = Alignment(wrap_text=True, vertical="center", horizontal="center")
        o.comment = Comment(ghi_chu, "Gia phả")
        ws.column_dimensions[get_column_letter(j)].width = rong
        if kieu in ("ma", "nguoi", "dsnguoi", "ngay", "giỗ", "chu"):
            for r in range(2, SO_DONG_CONG_THUC + 1):
                ws.cell(row=r, column=j).number_format = "@"
    ws.row_dimensions[1].height = 48

    ten_theo_ma = {str(p["id"]): p.get("ten", "") for p in nguoi}

    def nhan(ma):  # "3" -> "3 - Thái Đình 1", giống chữ trong ô chọn
        return "%s - %s" % (ma, ten_theo_ma[ma]) if ma in ten_theo_ma else ma

    for r, p in enumerate(nguoi, start=2):
        for j, (td, khoa, kieu, _, _) in enumerate(COT, start=1):
            if khoa:
                v = sang_o(p, khoa, kieu)
                if v and kieu in ("nguoi", "dsnguoi"):
                    v = ", ".join(nhan(x.strip()) for x in v.split(","))
                o = ws.cell(row=r, column=j, value=v)
                o.font = thuong
                o.border = vien
                o.alignment = Alignment(vertical="top", wrap_text=khoa == "tieuSu")

    def chon(cot, nguon, bat_loi, loi=""):
        dv = DataValidation(type="list", formula1=nguon, allow_blank=True, showErrorMessage=bat_loi,
                            error=loi, errorTitle="Chọn trong danh sách")
        ws.add_data_validation(dv)
        for khoa in cot:
            c = get_column_letter(vi_tri[khoa])
            dv.add("%s2:%s%d" % (c, c, SO_DONG_CONG_THUC))

    chon(["gioiTinh"], '"Nam,Nữ"', True, "Chọn Nam hoặc Nữ")
    chon(["daMat"], '"Có"', False)
    chon(["doi"], '"%s"' % ",".join(str(i) for i in range(1, 31)), False)
    chon(["thuTu"], '"%s"' % ",".join(str(i) for i in range(1, 21)), False)
    chon(["chi"], '"%s"' % ",".join(str(i) for i in range(1, 21)), False)
    # Cha, mẹ, vợ/chồng: chọn từ danh sách "mã - tên" tự cập nhật theo các dòng đã nhập
    dm = wb.create_sheet(SHEET_DM)
    dm["A1"] = "Danh sách để chọn (tự tạo, đừng sửa)"
    cot_ma = get_column_letter(vi_tri["id"])
    cot_ten = get_column_letter(vi_tri["ten"])
    for r in range(2, SO_DONG_CONG_THUC + 1):
        dm.cell(row=r, column=1, value="=IF('%s'!%s%d=\"\",\"\",'%s'!%s%d&\" - \"&'%s'!%s%d)"
                % (SHEET_NGUOI, cot_ma, r, SHEET_NGUOI, cot_ma, r, SHEET_NGUOI, cot_ten, r))
    dm.sheet_state = "hidden"
    wb.defined_names["DS_NGUOI"] = DefinedName("DS_NGUOI", attr_text="OFFSET('%s'!$A$2,0,0,MAX(1,COUNTA('%s'!$%s:$%s)-1),1)"
                                               % (SHEET_DM, SHEET_NGUOI, cot_ma, cot_ma))
    chon(["cha", "me", "voChong"], "DS_NGUOI", False)
    ws.freeze_panes = "C2"
    ws.auto_filter.ref = "A1:%s1" % get_column_letter(len(COT))

    # --- Ngày chung của họ ---
    sk = wb.create_sheet(SHEET_SUKIEN)
    for j, (td, khoa, rong, ghi_chu) in enumerate(COT_SUKIEN, start=1):
        o = sk.cell(row=1, column=j, value=td)
        o.font = tieu_de_font
        o.fill = tieu_de_nen
        o.alignment = Alignment(vertical="center")
        o.comment = Comment(ghi_chu, "Gia phả")
        sk.column_dimensions[get_column_letter(j)].width = rong
        for r in range(2, 200):
            sk.cell(row=r, column=j).number_format = "@"
    sk.row_dimensions[1].height = 30
    for r, x in enumerate(sukien, start=2):
        for j, (td, khoa, _, _) in enumerate(COT_SUKIEN, start=1):
            o = sk.cell(row=r, column=j, value=x.get(khoa))
            o.font = thuong
            o.border = vien
    sk.freeze_panes = "A2"

    wb.active = wb.sheetnames.index(SHEET_HD)
    wb.calculation.fullCalcOnLoad = True
    wb.save(duong_dan)
    print("Đã tạo %s: %d người, %d ngày chung." % (duong_dan, len(nguoi), len(sukien)))


# ---------------- NHẬP: Excel -> giapha.js ----------------
def chu(v):
    if v is None:
        return ""
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v).strip()


def lay_ma(v):
    """Ô chọn ghi "3 - Thái Đình 1" hoặc chỉ "3": lấy mã số đứng trước dấu " - "."""
    return re.split(r"\s+-\s+|\s+-$", chu(v), maxsplit=1)[0].strip()


def doc_ngay(v, can_nam):
    """Trả về chuỗi 'd/m/yyyy' (can_nam) hoặc 'd/m'; None nếu trống; ValueError nếu sai."""
    if v is None or chu(v) == "":
        return None
    if isinstance(v, (datetime.datetime, datetime.date)):
        # Excel tự đổi ô thành kiểu ngày: ngày giỗ âm lịch chỉ lấy ngày/tháng, còn lại giữ cả năm
        return "%d/%d" % (v.day, v.month) if can_nam is False else "%d/%d/%d" % (v.day, v.month, v.year)
    t = re.sub(r"\s", "", chu(v)).replace("-", "/").replace(".", "/")
    m = re.fullmatch(r"(\d{1,2})/(\d{1,2})(?:/(\d{4}))?", t)
    if not m:
        raise ValueError
    d, th, n = int(m.group(1)), int(m.group(2)), m.group(3)
    am = can_nam is False  # ngày âm lịch: tối đa 30 ngày, không ghi năm
    if not (1 <= th <= 12) or not (1 <= d <= (30 if am else 31)):
        raise ValueError
    if n:
        if am:
            raise ValueError
        datetime.date(int(n), th, d)  # ngày không có thật (31/4, 30/2) -> ValueError
        return "%d/%d/%s" % (d, th, n)
    if can_nam is True:  # ngày mất dương lịch bắt buộc có năm
        raise ValueError
    if can_nam is None:  # ngày sinh chỉ có ngày/tháng
        datetime.date(2000, th, d)
    return "%d/%d" % (d, th)


def nhap(duong_dan):
    if not os.path.exists(duong_dan):
        raise SystemExit("Không thấy file %s" % duong_dan)
    wb = load_workbook(duong_dan, data_only=True)
    if SHEET_NGUOI not in wb.sheetnames:
        raise SystemExit("File Excel không có trang \"%s\"." % SHEET_NGUOI)
    ws = wb[SHEET_NGUOI]
    tieu_de = [chu(o.value) for o in ws[1]]
    cot = {}
    for td, khoa, kieu, _, _ in COT:
        if khoa:
            if td not in tieu_de:
                raise SystemExit("Thiếu cột \"%s\" trong trang \"%s\". Đừng đổi tên hay xóa tiêu đề cột." % (td, SHEET_NGUOI))
            cot[khoa] = (tieu_de.index(td), kieu)

    loi, canh_bao, nguoi, dong_cua = [], [], [], {}
    for r, hang in enumerate(ws.iter_rows(min_row=2, values_only=True), start=2):
        o = {k: hang[i] if i < len(hang) else None for k, (i, _) in cot.items()}
        if all(chu(v) == "" for k, v in o.items() if k != "id"):
            continue  # dòng trống (có thể chỉ điền sẵn mã số)
        p = {}

        def bao(msg):
            loi.append("Dòng %d (%s): %s" % (r, chu(o["ten"]) or "chưa có tên", msg))

        p["id"] = chu(o["id"])
        p["ten"] = chu(o["ten"])
        if not p["id"]:
            bao("thiếu Mã số")
        elif p["id"] in dong_cua:
            bao("Mã số %s bị trùng với dòng %d" % (p["id"], dong_cua[p["id"]]))
        else:
            dong_cua[p["id"]] = r
        if not p["ten"]:
            bao("thiếu Họ và tên")
        if chu(o["tenKhac"]):
            p["tenKhac"] = chu(o["tenKhac"])
        gt = chu(o["gioiTinh"]).lower()
        if gt in ("nam", "trai"):
            p["gioiTinh"] = "nam"
        elif gt in ("nữ", "nu", "gái", "gai"):
            p["gioiTinh"] = "nu"
        else:
            bao("Giới tính phải là Nam hoặc Nữ")
        for khoa in ("doi", "thuTu", "namSinh", "namMat"):
            t = chu(o[khoa])
            if t:
                if re.fullmatch(r"\d+", t):
                    p[khoa] = int(t)
                else:
                    bao("cột %s phải là số, đang ghi \"%s\"" % ([c[0] for c in COT if c[1] == khoa][0], t))
        if chu(o["chi"]):
            p["chi"] = chu(o["chi"])
        for khoa in ("cha", "me"):
            if lay_ma(o[khoa]):
                p[khoa] = lay_ma(o[khoa])
        vc = [lay_ma(x) for x in re.split(r"[,;]", chu(o["voChong"])) if lay_ma(x)]
        if vc:
            p["voChong"] = vc
        try:
            v = doc_ngay(o["ngaySinh"], None)
            if v:
                p["ngaySinh"] = v
        except (ValueError, TypeError):
            bao("Ngày sinh \"%s\" chưa đúng dạng ngày/tháng/năm (ví dụ 28/10/1990)" % chu(o["ngaySinh"]))
        try:
            v = doc_ngay(o["ngayMat"], True)
            if v:
                p["ngayMat"] = v
        except (ValueError, TypeError):
            bao("Ngày mất \"%s\" chưa đúng dạng ngày/tháng/năm (ví dụ 12/12/1985)" % chu(o["ngayMat"]))
        try:
            v = doc_ngay(o["ngayMatAm"], False)
            if v:
                p["ngayMatAm"] = v
        except (ValueError, TypeError):
            bao("Ngày giỗ \"%s\" chưa đúng dạng ngày/tháng âm lịch (ví dụ 27/04)" % chu(o["ngayMatAm"]))
        if chu(o["daMat"]).lower() in ("có", "co", "x", "đã mất", "1", "true"):
            p["daMat"] = True
        for khoa in ("mo", "moBanDo", "tieuSu", "anh"):
            if chu(o[khoa]):
                p[khoa] = chu(o[khoa])
        if p.get("ngaySinh") and p.get("namSinh") and p["ngaySinh"].count("/") == 2 \
                and int(p["ngaySinh"].split("/")[2]) != p["namSinh"]:
            bao("Năm sinh %s khác năm trong ngày sinh %s" % (p["namSinh"], p["ngaySinh"]))
        p["_dong"] = r
        nguoi.append(p)

    theo_ma = {p["id"]: p for p in nguoi if p.get("id")}
    for p in nguoi:
        r = p["_dong"]
        for khoa, ten in (("cha", "Mã số cha"), ("me", "Mã số mẹ")):
            if p.get(khoa) and p[khoa] not in theo_ma:
                loi.append("Dòng %d (%s): %s %s không có trong danh sách (hãy chọn bằng mũi tên)" % (r, p["ten"], ten, p[khoa]))
            if p.get(khoa) == p.get("id"):
                loi.append("Dòng %d (%s): %s trùng chính mình" % (r, p["ten"], ten))
        for m in p.get("voChong", []):
            if m not in theo_ma:
                loi.append("Dòng %d (%s): Mã số vợ/chồng %s không có trong danh sách" % (r, p["ten"], m))
            elif p["id"] not in theo_ma[m].get("voChong", []):
                canh_bao.append("Dòng %d: %s có vợ/chồng là %s, nhưng dòng của %s chưa ghi lại mã %s (web vẫn hiểu)."
                                % (r, p["ten"], theo_ma[m]["ten"], theo_ma[m]["ten"], p["id"]))
        cha = theo_ma.get(p.get("cha"))
        if cha and cha.get("doi") and p.get("doi") and p["doi"] != cha["doi"] + 1:
            canh_bao.append("Dòng %d: %s ghi đời %s nhưng cha (%s) là đời %s." % (r, p["ten"], p["doi"], cha["ten"], cha["doi"]))

    sukien = []
    if SHEET_SUKIEN in wb.sheetnames:
        for r, hang in enumerate(wb[SHEET_SUKIEN].iter_rows(min_row=2, max_col=3, values_only=True), start=2):
            ten, ngay, ghi = (chu(x) for x in (list(hang) + [None] * 3)[:3])
            if not (ten or ngay or ghi):
                continue
            try:
                n = doc_ngay(hang[1], False)
            except (ValueError, TypeError):
                n = None
            if not ten or not n:
                loi.append("Trang \"%s\", dòng %d: cần Tên ngày và Ngày âm lịch dạng ngày/tháng (ví dụ 10/03)" % (SHEET_SUKIEN, r))
                continue
            x = {"ten": ten, "ngayAm": n}
            if ghi:
                x["ghiChu"] = ghi
            sukien.append(x)

    s = open(FILE_DATA, encoding="utf-8").read()
    m = re.search(r"thuyTo\s*:\s*\[([^\]]*)\]", s)
    if m:
        for t in re.findall(r"[\"']([^\"']+)[\"']", m.group(1)):
            if t not in theo_ma:
                canh_bao.append("Cụ Thủy tổ (thuyTo) đang là mã %s nhưng không có trong danh sách. Sửa thuyTo trong data/giapha.js." % t)

    for c in canh_bao:
        print("CẢNH BÁO:", c)
    if loi:
        print("\nCÓ %d LỖI, CHƯA CẬP NHẬT WEB:" % len(loi))
        for x in loi:
            print("  -", x)
        sys.exit(1)
    for p in nguoi:
        del p["_dong"]
    ghi_data(nguoi, sukien)
    print("Đã cập nhật data/giapha.js: %d người, %d ngày chung." % (len(nguoi), len(sukien)))


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 2 or sys.argv[1] not in ("xuat", "nhap"):
        raise SystemExit(__doc__)
    f = sys.argv[2] if len(sys.argv) > 2 else FILE_EXCEL
    xuat(f) if sys.argv[1] == "xuat" else nhap(f)
