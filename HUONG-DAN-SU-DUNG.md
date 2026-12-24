# Hướng Dẫn Sử Dụng Thiệp Cưới Online — Anh Phú & Thảo Nguyên

Thiệp cưới đã được tối ưu ảnh WebP siêu nhẹ (giảm hơn 70% dung lượng) và xuất bản miễn phí vĩnh viễn trên **GitHub Pages** (HTTPS, CDN toàn cầu):

* **Link thiệp cưới chính:** https://anhphu-arc.github.io/thiep-cuoi/
* **Trang tạo link riêng & quản lý khách mời (chỉ dành cho bạn):** https://anhphu-arc.github.io/thiep-cuoi/tao-link.html
* **Thư mục mã nguồn trên máy:** `D:\00. WorkSpace\thiep-cuoi-anh-phu-thao-nguyen`

---

## 1. Cách điền tên khách mời & tạo link gửi từng người

1. Mở trang: **https://anhphu-arc.github.io/thiep-cuoi/tao-link.html**
2. Ở mục **Tạo Link Riêng Cho Khách Mời**:
   * **Tên khách mời:** gõ tên hiển thị trên thiệp (VD: `Anh Minh & Gia đình`, `Chị Lan`, `Bạn Huy`).
   * **Lời mời:** chọn `Trân trọng kính mời` / `Thân mời` / `Kính mời`.
   * **Nhóm khách:** chọn `Nhà Trai`, `Nhà Gái`, `Bạn chung` hoặc `Đồng nghiệp`.
3. Bấm:
   * **Lưu & Copy Link** → dán link trực tiếp vào Zalo/Messenger.
   * **Lưu & Copy Tin Nhắn Zalo** → có sẵn lời mời lịch sự kèm link, chỉ cần dán và gửi!
4. Muốn tạo nhiều khách cùng lúc: chọn tab **2. Nhập Nhiều Khách Hàng Loạt**, dán danh sách (mỗi dòng 1 tên) rồi bấm **Tạo Link & Lưu Tất Cả**.
5. Mọi khách đã tạo đều được lưu tự động trong bảng bên dưới, có tích chọn **Đã gửi**, tìm kiếm, lọc và **Xuất Excel (CSV)**.

---

## 2. Lưu dữ liệu khách xác nhận tham dự (RSVP) & Lời chúc về Google Sheets

Nếu bạn muốn toàn bộ xác nhận tham dự & lời chúc của khách mời từ mọi điện thoại đều tự động đổ về 1 bảng Google Sheets chung:

1. Mở file `google-apps-script.js` và làm theo 7 bước hướng dẫn ở đầu file (tạo Google Sheet → Extensions → Apps Script → dán code → Deploy dạng Web App chọn *Anyone*).
2. Copy URL Web App và dán vào dòng `GAS_WEB_APP_URL` trong file `js/config.js`.
3. Đẩy cập nhật lên GitHub (`git add . && git commit -m "Connect Google Sheets" && git push`) là xong!

---

## 3. Tùy chỉnh nhạc nền "I Do"

* Mặc định thiệp phát bài **I Do — 911** từ YouTube chính thức ngay khi khách bấm **Mở Thiệp Cưới**.
* Muốn đổi sang bản **Đức Phúc x 911 — Em Đồng Ý (I Do)**: mở `js/config.js` và đổi `youtubeVideoId` thành `"IOe0tNoUGv8"`.
* Muốn phát nhạc MP3 cục bộ (tốc độ nhanh nhất trong Zalo trên iPhone): chép file nhạc vào `assets/music/i-do.mp3` rồi điền `localMp3: "assets/music/i-do.mp3"` trong `js/config.js` và push lên GitHub.
