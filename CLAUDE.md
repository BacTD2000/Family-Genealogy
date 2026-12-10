# Website gia phả dòng họ

Trang tĩnh (HTML, CSS, JavaScript thuần), không có bước build, chạy trên GitHub Pages.
Dữ liệu nằm trong `data/giapha.js`. Hướng dẫn cho người sửa dữ liệu: `HUONG-DAN.md`.

## Khi sửa giao diện
Luôn đọc và làm theo skill **genealogy-design** (`.claude/skills/genealogy-design/SKILL.md`) trước.

Các skill khác, chỉ dùng để tham khảo khi cần:

| Skill | Dùng khi |
|---|---|
| `frontend-design` | Cần ý tưởng bố cục hoặc thẩm mỹ cho trang mới |
| `ui-ux-pro-max` | Tra cứu nguyên tắc UX hoặc khả năng truy cập. Không chạy các script Python của skill này. |
| `web-design-guidelines` | Rà soát giao diện trước khi bàn giao |

Nếu các skill mâu thuẫn nhau, theo thứ tự ưu tiên: genealogy-design → web-design-guidelines → các skill còn lại.

## Nguyên tắc
- Giữ nguyên dữ liệu và logic (`js/amlich.js`, `js/logic.js`). Không đổi tên trường dữ liệu.
- Không đưa thông tin cá nhân của người còn sống (số điện thoại, địa chỉ, giấy tờ) lên trang.
- Không gửi dữ liệu dòng họ đến dịch vụ bên ngoài.
- Không tự commit, push hoặc deploy khi chưa được chủ dự án đồng ý.
- Kiểm tra trên trình duyệt ở cả khổ điện thoại và máy tính trước khi báo xong.
