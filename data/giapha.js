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
    { id: "1", ten: "Thái Doãn Diện", gioiTinh: "nam", doi: 1, daMat: true, namMat: 1962, ngayMatAm: "16/1" },
    // ===== ĐỜI 2 =====
    { id: "2", ten: "Thái Doãn Biểu", gioiTinh: "nam", doi: 2, cha: "1", voChong: ["3"], daMat: true, ngayMatAm: "7/6" },
    { id: "3", ten: "Phan Thị Nhỏ", gioiTinh: "nu", doi: 2, voChong: ["2"], daMat: true, ngayMatAm: "2/8" },
    { id: "4", ten: "Thái Thị Ngoéch", gioiTinh: "nu", doi: 2, cha: "1", voChong: ["5"], daMat: true },
    { id: "5", ten: "Nguyễn Huệ", gioiTinh: "nam", doi: 2, voChong: ["4"], daMat: true, ngayMatAm: "2/8" },
    { id: "6", ten: "Thái Doãn Cọt", gioiTinh: "nam", doi: 2, cha: "1", daMat: true, ngayMatAm: "2/8" },
    { id: "7", ten: "Thái Thị Kế", gioiTinh: "nu", doi: 2, cha: "1" },
    // ===== ĐỜI 3 =====
    { id: "8", ten: "Thái Doãn Biểu", gioiTinh: "nam", doi: 3, cha: "2", me: "3", voChong: ["9"], daMat: true, ngayMatAm: "22/5" },
    { id: "9", ten: "Tô Thị Tư", gioiTinh: "nu", doi: 3, voChong: ["8"], daMat: true, ngayMatAm: "2/10" },
    { id: "10", ten: "Thái Doãn Chất", gioiTinh: "nam", doi: 3, cha: "2", me: "3", voChong: ["11"], daMat: true, ngayMatAm: "14/11" },
    { id: "11", ten: "Phan Thị Sàng", gioiTinh: "nu", doi: 3, voChong: ["10"], daMat: true },
    { id: "12", ten: "Thái Doãn Long", gioiTinh: "nam", doi: 3, cha: "2", me: "3", daMat: true, ngayMatAm: "30/12" },
    { id: "13", ten: "Thái Thị Đối", gioiTinh: "nu", doi: 3, cha: "2", me: "3", voChong: ["14"], daMat: true, ngayMatAm: "8/1" },
    { id: "14", ten: "Phan Đăng Chu", gioiTinh: "nam", doi: 3, voChong: ["13"], daMat: true },
    // ===== ĐỜI 4 =====
    { id: "15", ten: "Thái Doãn Biểu", gioiTinh: "nam", doi: 4, cha: "8", me: "9", voChong: ["16"], namSinh: 1948, ngaySinh: "1/6" },
    { id: "16", ten: "Trần Thị Hường", gioiTinh: "nu", doi: 4, voChong: ["15"], namSinh: 1946, ngaySinh: "20/10" },
    { id: "17", ten: "Thái Doãn Tuất", gioiTinh: "nam", doi: 4, cha: "8", me: "9", voChong: ["18"], namSinh: 1958 },
    { id: "18", ten: "Phạm Thị Vân", gioiTinh: "nu", doi: 4, voChong: ["17"] },
    { id: "19", ten: "Thái Thị Xuân", gioiTinh: "nu", doi: 4, cha: "8", me: "9", ngayMatAm: "9/3" },
    { id: "20", ten: "Thái Thị Mai", gioiTinh: "nu", doi: 4, cha: "8", me: "9", voChong: ["21"], namSinh: 1963 },
    { id: "21", ten: "Phan Đăng Công", gioiTinh: "nam", doi: 4, voChong: ["20"] },
    { id: "22", ten: "Thái Thị Huệ", gioiTinh: "nu", doi: 4, cha: "8", me: "9", voChong: ["23"], namSinh: 1966 },
    { id: "23", ten: "Tống Nguyên Hạ", gioiTinh: "nam", doi: 4, voChong: ["22"], namSinh: 1963 },
    // ===== ĐỜI 5 =====
    { id: "24", ten: "Thái Thị Sâm", gioiTinh: "nu", doi: 5, cha: "15", me: "16", namSinh: 1971, ngaySinh: "1/6" },
    { id: "25", ten: "Thái Doãn Nam", gioiTinh: "nam", doi: 5, cha: "15", me: "16", voChong: ["26"], namSinh: 1974, ngaySinh: "1/6" },
    { id: "26", ten: "Nguyễn Thị Phượng", gioiTinh: "nu", doi: 5, voChong: ["25"], namSinh: 1976 }
  ]
};
