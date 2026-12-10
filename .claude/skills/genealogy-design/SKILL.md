---
name: genealogy-design
description: Quy chuẩn giao diện của website gia phả dòng họ (truyền thống Việt Nam + hiện đại, dành cho người trung niên và lớn tuổi). Dùng khi sửa hoặc thêm bất kỳ trang, component, CSS nào trong dự án này.
---

# Genealogy Design — website gia phả

## Khi nào dùng
Mọi thay đổi giao diện: trang mới, sửa trang, component, màu, chữ, cây gia phả.
Không dùng cho dữ liệu (`data/giapha.js`) hay logic âm lịch, xưng hô (`js/amlich.js`, `js/logic.js`).

## Người dùng
Người trung niên và lớn tuổi, nhiều người dùng điện thoại, mắt kém, ít rành công nghệ.
Ưu tiên: **đọc được, bấm trúng, không bị lạc**.

## Cấu trúc code
| File | Vai trò |
|---|---|
| `css/tokens.css` | Toàn bộ màu, chữ, khoảng cách, bo góc, chuyển động. **Chỉ sửa giá trị ở đây.** |
| `css/style.css` | Bố cục và component chung. Chỉ dùng biến `var(--…)`, không viết mã màu cứng. |
| `css/tree.css` | Cây gia phả. |
| `js/icons.js` | Bộ icon SVG (`UI_ICON.icon(ten)`) và họa tiết trống đồng. |
| `js/ui.js` | Component dùng lại: `memberRow`, `avatar`, `tagChi`, `breadcrumb`, `pagination`, `emptyState`, `errorState`, `picker`, `toLich`, `demNguoc`. |
| `js/app.js` | Các trang và điều hướng. |

Tái sử dụng component trong `ui.js` trước khi viết HTML mới.

## Màu (tokens)
- Đỏ son `#781F25`: nút chính, tiêu đề, liên kết.
- Vàng đồng `#B28B46`: **chỉ để trang trí** (viền, họa tiết). Trên nền giấy chỉ đạt 2.9:1, không dùng cho chữ. Chữ màu vàng dùng `--color-gold-text`.
- Nền giấy `#FAF5E8`, chữ nâu mực `#392A20`, chữ phụ `#6B5E52`.
- Chữ thường cần độ tương phản ≥ 4.5:1, viền ô nhập ≥ 3:1.

## Chữ
- Tiêu đề: Noto Serif. Nội dung: Be Vietnam Pro. Hai font này hiển thị đủ dấu tiếng Việt; **không dùng Georgia**, vì font này lỗi dấu.
- Gốc 18px (`--fs-root:112.5%`), không có chữ nội dung nào dưới 16px.
- Số (năm, ngày, tiền) dùng `font-variant-numeric: tabular-nums`.

## Quy tắc
1. Vùng bấm ≥ 44px (`--tap-min`). Nút có chữ, không dùng icon trơn. Nếu buộc chỉ có icon thì phải có `aria-label`.
2. Ô nhập luôn có nhãn hiển thị (`.field-label`), không chỉ có placeholder.
3. Điện thoại dùng thanh menu dưới, 4 mục chính và nút "Thêm". Máy tính dùng menu ngang. Không quá 7 mục.
4. Viết câu tự nhiên, ví dụ "Đời 3, Chi 1. Con ông X". Không viết chuỗi "A · B · C".
5. Trang trí nhẹ: câu đối, hoành phi, họa tiết trống đồng mờ. **Không** dùng gradient, kính mờ (glassmorphism), 3D, bóng đậm, emoji làm icon.
6. Chuyển động dưới 300ms, dùng `--ease-out`, tôn trọng `prefers-reduced-motion`. Không có hiệu ứng tự chạy.
7. Mỗi trang có một `h1`. Có trạng thái rỗng và trạng thái lỗi dễ hiểu, kèm hướng dẫn cách sửa.
8. Không hiển thị số điện thoại, địa chỉ nhà, số giấy tờ của người còn sống, vì trang là công khai.
9. Cây gia phả phải thấy rõ đời (nhãn "Đời n"), chi (chấm màu `--chi-n`) và quan hệ (đường nối, vợ chồng ghi trong ô). Tìm, phóng to, thu nhỏ, kéo đều làm được bằng tay, chuột và bàn phím.

## Kiểm tra trước khi xong
- [ ] Mở ở 360px, 768px và 1440px: không có thanh cuộn ngang, chữ không bị cắt.
- [ ] Console không có lỗi. Mọi trang, kể cả trang 404, đều hiển thị.
- [ ] Bấm qua được bằng phím Tab và thấy rõ khung focus.
- [ ] Kết quả xưng hô và ngày giỗ không đổi so với trước khi sửa.
- [ ] Đổi phiên bản `?v=` trong `index.html` khi sửa CSS hoặc JS, để máy người thân không giữ bản cũ.
