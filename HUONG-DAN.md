# Hướng dẫn cập nhật gia phả

Cả trang web chỉ lấy dữ liệu từ **một file duy nhất**: `data/giapha.js`.
Muốn thêm người, sửa ngày giỗ hay đổi tên họ thì chỉ cần sửa file này.

## 0. Nhập nhiều người bằng Excel (khuyên dùng)

1. Mở file **Nhap-gia-pha.xlsx**, đọc trang "Hướng dẫn", điền trang "Danh sách người" (mỗi dòng một người).
2. Gửi file đã điền cho người quản lý trang (hoặc Claude). Người đó chạy:
   `python tools/giapha_excel.py nhap Nhap-gia-pha.xlsx`
   Công cụ kiểm tra lỗi (trùng mã, sai mã cha, sai ngày...). Có lỗi thì báo số dòng và **không** ghi gì.
3. Không lỗi thì `data/giapha.js` được cập nhật, sau đó đưa lên GitHub.

Muốn lấy dữ liệu đang có trên web ra Excel: `python tools/giapha_excel.py xuat Nhap-gia-pha.xlsx`.
File Excel chứa thông tin cá nhân nên **không** đưa lên GitHub (đã chặn trong `.gitignore`).

## 1. Sửa trực tiếp trên GitHub (không cần cài gì)

1. Mở kho mã trên GitHub, vào thư mục `data`, bấm vào file `giapha.js`.
2. Bấm biểu tượng ✏️ (Edit) ở góc phải.
3. Sửa nội dung, rồi bấm **Commit changes**.
4. Chờ khoảng 1–2 phút, trang web sẽ tự cập nhật.

## 2. Thông tin chung

```js
thongTin: {
  tenHo: "Họ Nguyễn",
  tieuDe: "Gia phả Họ Nguyễn",
  queQuan: "Làng ..., xã ..., tỉnh ...",
  hoanhPhi: "Uống nước nhớ nguồn",   // chữ trên cùng trang chủ (có thể bỏ)
  cauDoi: ["Vế trên...", "Vế dưới..."], // câu đối hai bên trang chủ (có thể bỏ)
  loiNgo: "Cây có cội, nước có nguồn...",
  thuyTo: ["1"],          // id của cụ Thủy tổ
  soNgayBaoTruoc: 30,     // trang chủ báo trước giỗ trong 30 ngày
  hienChi: true,          // false = ẩn mọi phần về Chi (dữ liệu chi vẫn giữ nguyên)
  hienQuyHo: true,        // false = ẩn mục Quỹ họ
  duLieuMau: false        // để false thì dòng "dữ liệu mẫu" sẽ không hiện nữa
}
```

## 3. Thêm một người

Chép một dòng có sẵn rồi sửa lại. Ví dụ thêm con trai của ông Nguyễn Văn Minh (id "20"):

```js
{ id: "26", ten: "Nguyễn Văn Sơn", gioiTinh: "nam", doi: 6, chi: "1", cha: "20", thuTu: 3, namSinh: 2010 },
```

- **id** không được trùng với người khác. Nên lấy số tiếp theo.
- **cha / me** điền id của cha, mẹ. Cây gia phả sẽ tự nối.
- **thuTu** là con thứ mấy, dùng để biết ai là anh, ai là em (phục vụ trang Cách xưng hô).
- Mỗi dòng kết thúc bằng dấu phẩy `,`.

### Thêm vợ / chồng (con dâu, con rể)

```js
{ id: "27", ten: "Lê Thị Hạnh", gioiTinh: "nu", doi: 5, voChong: ["20"], namSinh: 1974 },
```

Sau đó thêm `voChong: ["27"]` vào dòng của người chồng (id "20").
Nếu có mẹ thì thêm `me: "27"` vào dòng của các con.

## 4. Ngày giỗ

Chọn **một** trong hai cách:

| Biết ngày mất theo... | Ghi | Ví dụ |
|---|---|---|
| Dương lịch | `ngayMat: "ngày/tháng/năm"` | `ngayMat: "12/12/1985"` → web tự đổi sang âm lịch |
| Âm lịch | `gio: "ngày/tháng"` | `gio: "15/8"` (biết năm mất thì ghi thêm `namMat: 1920`) |
| Chỉ nhớ ngày giỗ, không nhớ năm sinh, năm mất | `gio: "ngày/tháng"` | `{ id: "40", ten: "Thái Doãn A", gioiTinh: "nam", doi: 2, cha: "1", gio: "27/04" }` |

- Đến ngày giỗ, khung đỏ trên trang chủ sẽ báo **"Hôm nay"**. Khi chưa đến, khung báo việc gần nhất sắp tới.
- Các ngày giỗ trong 30 ngày tới cũng được hiện ở trang chủ.
- Giỗ ngày 30 mà năm đó tháng âm chỉ có 29 ngày thì web lấy ngày 29.
- Người đã mất mà không rõ ngày thì ghi `daMat: true`.

### Sinh nhật

Muốn trang chủ báo sinh nhật của người còn sống, thêm `ngaySinh` (dương lịch):
- Đủ ngày tháng năm: `ngaySinh: "28/10/1990"` → web tự lấy năm sinh 1990 và tính tuổi.
- Chỉ ngày tháng: `ngaySinh: "28/10"`.

Không bắt buộc. Trang là công khai, nên chỉ ghi ngày sinh của người đồng ý.

Khung trên trang chủ báo việc **hôm nay**; nếu hôm nay không có gì thì báo việc **gần nhất sắp tới** (giỗ, ngày chung của họ hoặc sinh nhật).

## 5. Ngày chung của cả họ (Giỗ Tổ, tảo mộ...)

```js
suKien: [
  { ten: "Giỗ Tổ họ Nguyễn", ngayAm: "10/3", ghiChu: "Tại nhà thờ họ" }
]
```

## 6. Ảnh

1. Trên GitHub, vào thư mục `anh` → **Add file** → **Upload files** → chọn ảnh (nên đặt tên không dấu, ví dụ `nguyen-van-phuc.jpg`).
2. Trong dòng của người đó thêm: `anh: "anh/nguyen-van-phuc.jpg"`.

## 7. Bản đồ mộ / nhà thờ họ

Mở Google Maps → tìm vị trí → bấm **Chia sẻ** → **Sao chép đường liên kết**, rồi dán vào:
- `moBanDo: "https://maps.app.goo.gl/..."` (trong dòng của người đó), hoặc
- `banDo: "..."` trong phần `nhaTho`.

## ⚠️ Lưu ý về riêng tư

Trang web **ai có đường link cũng xem được**. Vì vậy **không** ghi số điện thoại, địa chỉ nhà,
số CCCD hay ngày sinh đầy đủ của người **còn sống**. Với người còn sống chỉ nên ghi năm sinh.

## Khi trang bị trắng sau khi sửa

Thường là do thiếu dấu phẩy `,`, thiếu dấu ngoặc kép `"` hoặc ngoặc `}`.
Bấm vào tab **History** của file trên GitHub để xem lại lần sửa gần nhất và đối chiếu.
