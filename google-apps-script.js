/**
 * ============================================================================
 * GOOGLE APPS SCRIPT — LƯU DỮ LIỆU KHÁCH MỜI, XÁC NHẬN RSVP & LỜI CHÚC
 * Thiệp cưới Trương Vũ Anh Phú & Trần Thị Thảo Nguyên (17/01/2027)
 * ============================================================================
 *
 * HƯỚNG DẪN CÀI ĐẶT NHANH (2 PHÚT — MIỄN PHÍ 100%):
 * 1. Tạo 1 file Google Sheets mới trên Google Drive của bạn (VD: "Quan ly khach cuoi").
 * 2. Trên thanh menu Google Sheets, chọn: Tiện ích mở rộng (Extensions) -> Apps Script.
 * 3. Xóa hết code mẫu, dán toàn bộ file này vào và bấm Lưu (Ctrl + S).
 * 4. Bấm nút "Triển khai" (Deploy) -> "Tùy chọn triển khai mới" (New deployment).
 * 5. Chọn loại: "Ứng dụng web" (Web app):
 *    - Thực thi với tư cách (Execute as): Tôi (Me)
 *    - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 6. Bấm "Triển khai" (Deploy), cấp quyền cho tài khoản Google của bạn và copy URL Web App.
 * 7. Dán URL đó vào dòng GAS_WEB_APP_URL trong file js/config.js. Xong!
 */

function getOrCreateSheet(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold");
  }
  return sheet;
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents || "{}");
    const now = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");

    if (data.action === "guest") {
      const sheet = getOrCreateSheet("KhachMoi", [
        "Thời gian tạo",
        "Tên khách mời",
        "Lời mời",
        "Nhóm",
        "Ghi chú",
        "Link riêng"
      ]);
      sheet.appendRow([
        now,
        data.name || "",
        data.prefix || "",
        data.side || "",
        data.note || "",
        data.link || ""
      ]);
    } else {
      const sheet = getOrCreateSheet("RSVP_LoiChuc", [
        "Thời gian",
        "Tên khách",
        "Số điện thoại",
        "Nhóm",
        "Tham dự",
        "Số người",
        "Lời chúc",
        "Link mời gốc"
      ]);
      sheet.appendRow([
        now,
        data.name || "",
        data.phone || "",
        data.side || "",
        data.attendance === "yes" ? "Sẽ tham dự" : "Từ xa",
        Number(data.guests) || 0,
        data.message || "",
        data.invitedAs || ""
      ]);
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    const action = (e && e.parameter && e.parameter.action) || "rsvps";
    if (action === "rsvps") {
      const sheet = getOrCreateSheet("RSVP_LoiChuc", [
        "Thời gian",
        "Tên khách",
        "Số điện thoại",
        "Nhóm",
        "Tham dự",
        "Số người",
        "Lời chúc",
        "Link mời gốc"
      ]);
      const values = sheet.getDataRange().getValues();
      const rows = values.slice(1).reverse().map(function (r) {
        return {
          createdAt: r[0],
          name: r[1],
          phone: r[2],
          side: r[3],
          attendance: r[4] === "Sẽ tham dự" ? "yes" : "no",
          guests: Number(r[5]) || 0,
          message: r[6]
        };
      });
      return ContentService.createTextOutput(JSON.stringify({ ok: true, items: rows })).setMimeType(
        ContentService.MimeType.JSON
      );
    }

    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
      ContentService.MimeType.JSON
    );
  } catch (err) {
    return ContentService.createTextOutput(
      JSON.stringify({ ok: false, error: String(err) })
    ).setMimeType(ContentService.MimeType.JSON);
  }
}
