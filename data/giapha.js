/*
 * ============================================================
 *  DỮ LIỆU GIA PHẢ — CHỈ CẦN SỬA FILE NÀY
 * ============================================================
 *  Đây là DỮ LIỆU MẪU (người hư cấu). Hãy thay bằng người trong họ.
 *  Xem hướng dẫn chi tiết trong file HUONG-DAN.md
 *
 *  LƯU Ý RIÊNG TƯ: web này ai cũng xem được.
 *  KHÔNG ghi số điện thoại, địa chỉ nhà, số CCCD của người còn sống.
 * ============================================================
 */
window.GIA_PHA = {

  // ----- THÔNG TIN CHUNG -----
  thongTin: {
    tenHo: "Con cháu Cố Biểu",
    tieuDe: "Gia phả Con cháu Cố Biểu",
    queQuan: "Xóm Mới, Xuân Lộc, Hà Tĩnh",
    hoanhPhi: "Uống nước nhớ nguồn",   // dòng chữ trên cùng trang chủ (có thể bỏ)
    cauDoi: [                          // câu đối ở trang chủ: [vế trên, vế dưới] (có thể bỏ)
      "Cây có cội mới nở cành xanh ngọn",
      "Nước có nguồn mới bể rộng sông sâu"
    ],
    loiNgo: "Cây có cội, nước có nguồn. Trang gia phả này giúp con cháu trong họ biết nguồn gốc tổ tiên, nhớ ngày giỗ và biết cách xưng hô với nhau.",
    thuyTo: ["1"],          // id của cụ Thủy tổ (người đứng đầu cây)
    soNgayBaoTruoc: 30,     // trang chủ báo trước các ngày giỗ trong bao nhiêu ngày
    hienChi: false,           // false = ẩn mọi phần về Chi (dữ liệu chi vẫn giữ nguyên)
    hienQuyHo: false,         // false = ẩn mục Quỹ họ
    duLieuMau: false         // đổi thành false khi đã nhập dữ liệu thật
  },

  // ----- NGÀY CHUNG CỦA CẢ HỌ (tính theo âm lịch "ngày/tháng") -----
  suKien: [
    { ten: "Giỗ Tổ họ Thái Doãn", ngayAm: "10/3", ghiChu: "Con cháu về nhà thờ họ dự lễ." },
    { ten: "Tảo mộ cuối năm", ngayAm: "20/12", ghiChu: "Tập trung tại nhà thờ họ lúc 7 giờ sáng." }
  ],

  // ----- TƯ LIỆU DÒNG HỌ -----
  tuLieu: {
    lichSu: [
      "Theo bản gia phả chữ Hán còn lưu tại nhà thờ, cụ Thủy tổ Thái Doãn Phúc về khai hoang lập nghiệp tại làng Phúc Lộc vào khoảng cuối thế kỷ XIX.",
      "Cụ sinh được hai người con trai, từ đó chia thành hai chi: Chi 1 (cụ Thái Doãn Lộc) và Chi 2 (cụ Thái Doãn Thọ)."
    ],
    nhaTho: {
      diaChi: "Xóm Đình, làng Phúc Lộc (dữ liệu mẫu)",
      banDo: "",            // dán link Google Maps vào đây
      moTa: "Nhà thờ họ được dựng lại năm 1998 do con cháu trong họ cùng góp công góp của."
    },
    tocUoc: [
      "Con cháu trong họ đoàn kết, thương yêu, giúp đỡ lẫn nhau.",
      "Hằng năm về dự Giỗ Tổ ngày 10 tháng 3 âm lịch.",
      "Khi trong họ có hiếu, hỷ thì báo cho trưởng chi để cả họ cùng biết."
    ]
  },

  // ----- QUỸ HỌ & KHUYẾN HỌC (để trống [] nếu không dùng) -----
  quyHo: {
    ghiChu: "Quỹ họ do ông Thái Doãn Hải giữ. Mọi khoản thu chi đều công khai tại Giỗ Tổ.",
    dongGop: [
      { ten: "Thái Doãn Hải", chi: "1", soTien: 2000000, nam: 2026, ghiChu: "Tu sửa nhà thờ" },
      { ten: "Thái Doãn Khánh", chi: "2", soTien: 1000000, nam: 2026, ghiChu: "" },
      { ten: "Thái Doãn Minh", chi: "1", soTien: 500000, nam: 2026, ghiChu: "Quỹ khuyến học" }
    ],
    khuyenHoc: [
      { ten: "Thái Doãn Phong", thanhTich: "Tốt nghiệp Đại học loại Giỏi", nam: 2022 },
      { ten: "Thái Thị Quỳnh", thanhTich: "Học sinh giỏi cấp tỉnh", nam: 2026 }
    ]
  },

  /*
   * ----- DANH SÁCH NGƯỜI -----
   * id        : mã riêng, không trùng (ví dụ "1", "25")
   * ten       : họ tên
   * tenKhac   : tên húy / tên tự / tên thường gọi (nếu có)
   * gioiTinh  : "nam" hoặc "nu"
   * doi       : đời thứ mấy (Thủy tổ là đời 1)
   * chi       : chi mấy (để "" nếu chưa chia chi)
   * cha, me   : id của cha, của mẹ
   * voChong   : danh sách id vợ/chồng, ví dụ ["7"] hoặc ["7","8"]
   * thuTu     : con thứ mấy trong nhà (để biết anh/em)
   * namSinh   : năm sinh, ví dụ 1945
   * ngaySinh  : ngày sinh DƯƠNG lịch "ngày/tháng/năm" hoặc "ngày/tháng" -> trang chủ báo sinh nhật
   *             (ghi đủ năm thì không cần ghi namSinh)
   * ngayMat   : ngày mất DƯƠNG lịch "ngày/tháng/năm" -> web tự tính ngày giỗ âm lịch
   * gio       : ngày giỗ ÂM lịch "ngày/tháng", ví dụ gio: "27/04"
   *             -> dùng cho các cụ không nhớ năm sinh, năm mất, chỉ nhớ ngày giỗ
   * ngayMatAm : giống "gio" (cách ghi cũ, vẫn dùng được)
   * daMat     : true nếu đã mất mà không rõ ngày
   * namMat    : năm mất (nếu biết)
   * mo        : nơi an táng;  moBanDo: link Google Maps của mộ
   * tieuSu    : vài dòng về người đó
   * anh       : đường dẫn ảnh, ví dụ "anh/thai-doan-phuc.jpg"
   */
  nguoi: [
    // ===== ĐỜI 1 =====
    { id: "1", ten: "Thái Doãn Phúc", tenKhac: "Tên húy: Phúc Đức", gioiTinh: "nam", doi: 1, chi: "",
      voChong: ["2"], namSinh: 1850, namMat: 1920, ngayMatAm: "15/8",
      mo: "Nghĩa trang làng Phúc Lộc, khu A", tieuSu: "Cụ Thủy tổ, người khai hoang lập nghiệp tại làng Phúc Lộc." },
    { id: "2", ten: "Lê Thị Hiền", gioiTinh: "nu", doi: 1, voChong: ["1"], namSinh: 1855, namMat: 1925, ngayMatAm: "2/11",
      mo: "Nghĩa trang làng Phúc Lộc, khu A" },

    // ===== ĐỜI 2 =====
    { id: "3", ten: "Thái Doãn Lộc", gioiTinh: "nam", doi: 2, chi: "1", cha: "1", me: "2", thuTu: 1,
      voChong: ["4"], namSinh: 1880, namMat: 1950, ngayMatAm: "15/11", tieuSu: "Trưởng Chi 1." },
    { id: "4", ten: "Phạm Thị Lan", gioiTinh: "nu", doi: 2, voChong: ["3"], namSinh: 1884, namMat: 1960, ngayMatAm: "8/4" },
    { id: "5", ten: "Thái Doãn Thọ", gioiTinh: "nam", doi: 2, chi: "2", cha: "1", me: "2", thuTu: 2,
      voChong: ["6"], namSinh: 1885, namMat: 1955, ngayMatAm: "20/11", tieuSu: "Trưởng Chi 2." },
    { id: "6", ten: "Đỗ Thị Mai", gioiTinh: "nu", doi: 2, voChong: ["5"], namSinh: 1888, namMat: 1962, ngayMatAm: "3/1" },
    { id: "7", ten: "Thái Thị Hoa", gioiTinh: "nu", doi: 2, cha: "1", me: "2", thuTu: 3, namSinh: 1890, namMat: 1970, ngayMatAm: "30/12" },

    // ===== ĐỜI 3 =====
    { id: "8", ten: "Thái Doãn An", gioiTinh: "nam", doi: 3, chi: "1", cha: "3", me: "4", thuTu: 1,
      voChong: ["9"], namSinh: 1920, ngayMat: "12/12/1985", mo: "Nghĩa trang làng Phúc Lộc, khu B" },
    { id: "9", ten: "Trần Thị Tâm", gioiTinh: "nu", doi: 3, voChong: ["8"], namSinh: 1924, ngayMat: "5/6/2001" },
    { id: "10", ten: "Thái Doãn Bình", gioiTinh: "nam", doi: 3, chi: "1", cha: "3", me: "4", thuTu: 2, namSinh: 1923, ngayMat: "20/1/1990" },
    { id: "11", ten: "Thái Thị Cúc", gioiTinh: "nu", doi: 3, chi: "1", cha: "3", me: "4", thuTu: 3, namSinh: 1926, daMat: true },
    { id: "12", ten: "Thái Doãn Dũng", gioiTinh: "nam", doi: 3, chi: "2", cha: "5", me: "6", thuTu: 1,
      voChong: ["13"], namSinh: 1918, ngayMat: "3/3/1980" },
    { id: "13", ten: "Vũ Thị Nga", gioiTinh: "nu", doi: 3, voChong: ["12"], namSinh: 1922, ngayMat: "17/9/1995" },
    { id: "14", ten: "Thái Doãn Đức", gioiTinh: "nam", doi: 3, chi: "2", cha: "5", me: "6", thuTu: 2, namSinh: 1925, ngayMat: "30/10/1978" },

    // ===== ĐỜI 4 =====
    { id: "15", ten: "Thái Doãn Hải", gioiTinh: "nam", doi: 4, chi: "1", cha: "8", me: "9", thuTu: 1,
      voChong: ["16"], namSinh: 1945, tieuSu: "Hiện là trưởng Chi 1, người giữ quỹ họ." },
    { id: "16", ten: "Hoàng Thị Thu", gioiTinh: "nu", doi: 4, voChong: ["15"], namSinh: 1948 },
    { id: "17", ten: "Thái Doãn Hùng", gioiTinh: "nam", doi: 4, chi: "1", cha: "8", me: "9", thuTu: 2, namSinh: 1948, ngayMat: "2/1/2020" },
    { id: "18", ten: "Thái Doãn Khánh", gioiTinh: "nam", doi: 4, chi: "2", cha: "12", me: "13", thuTu: 1, namSinh: 1950 },
    { id: "19", ten: "Thái Thị Linh", gioiTinh: "nu", doi: 4, chi: "2", cha: "12", me: "13", thuTu: 2, namSinh: 1953 },

    // ===== ĐỜI 5 =====
    { id: "20", ten: "Thái Doãn Minh", gioiTinh: "nam", doi: 5, chi: "1", cha: "15", me: "16", thuTu: 1, namSinh: 1972 },
    { id: "21", ten: "Thái Thị Ngọc", gioiTinh: "nu", doi: 5, chi: "1", cha: "15", me: "16", thuTu: 2, namSinh: 1975 },
    { id: "22", ten: "Thái Doãn An", tenKhac: "Thường gọi: An con", gioiTinh: "nam", doi: 5, chi: "1", cha: "17", thuTu: 1, namSinh: 1978 },
    { id: "23", ten: "Thái Doãn Nam", gioiTinh: "nam", doi: 5, chi: "2", cha: "18", thuTu: 1, namSinh: 1976 },

    // ===== ĐỜI 6 =====
    { id: "24", ten: "Thái Doãn Phong", gioiTinh: "nam", doi: 6, chi: "1", cha: "20", thuTu: 1, namSinh: 2000 },
    { id: "25", ten: "Thái Thị Quỳnh", gioiTinh: "nu", doi: 6, chi: "1", cha: "20", thuTu: 2, namSinh: 2008 }
  ]
};
