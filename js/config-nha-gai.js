/**
 * CẤU HÌNH THIỆP CƯỚI NHÀ GÁI (LỄ VU QUY) — THẢO NGUYÊN & ANH PHÚ
 * Ngày 16/01/2027 (Tức 09/12 năm Bính Ngọ) — Tông Hồng Pastel Luxury
 */
window.WEDDING_CONFIG = {
  // Dán URL Web App Google Apps Script vào đây nếu muốn lưu RSVP chung về Google Sheets
  GAS_WEB_APP_URL: "",
  storageKey: "wedding_tn_ap_nhagai_rsvps_v1",
  theme: "pastel-pink",

  couple: {
    brideFull: "Trần Thị Thảo Nguyên",
    brideShort: "Thảo Nguyên",
    brideRole: "Trưởng Nữ",
    groomFull: "Trương Vũ Anh Phú",
    groomShort: "Anh Phú",
    groomRole: "Út Nam",
    monogram: "N & P",
    // Bạn có thể thay số điện thoại liên hệ nhà gái tại đây nếu muốn
    phone: "0393413233",
    phoneDisplay: "0393 413 233"
  },

  families: {
    bride: {
      title: "Bà",
      names: ["Lê Thị Tuyết"],
      address: "Thôn An Vinh, xã Tân Lập, Tỉnh Lâm Đồng"
    },
    groom: {
      title: "Ông Bà",
      names: ["Trương Đình Minh", "Lê Thị Kim Liên"],
      address: "Số 310, đường số 10, thôn Tà Mon, xã Tân Lập, Tỉnh Lâm Đồng"
    }
  },

  event: {
    ceremonyISO: "2027-01-16T09:00:00+07:00",
    partyISO: "2027-01-16T11:00:00+07:00",
    ceremonyTime: "09:00",
    partyTime: "11:00",
    dayOfWeek: "THỨ BẢY",
    day: 16,
    month: "01",
    year: "2027",
    lunarDate: "TỨC NGÀY 09 THÁNG 12 NĂM BÍNH NGỌ",
    venueName: "Tư Gia Nhà Gái",
    venueAddress: "Thôn An Vinh, xã Tân Lập, Tỉnh Lâm Đồng",
    mapsUrl: "https://maps.app.goo.gl/xGYwaBsZqguHKni28",
    lat: 10.849030,
    lng: 107.772118,
    icsStartUTC: "20270116T020000Z",
    icsEndUTC: "20270116T070000Z",
    icsSummary: "Lễ Vu Quy & Tiệc Cưới Nhà Gái — Thảo Nguyên & Anh Phú",
    icsDescription: "09:00 Lễ Vu Quy | 11:00 Đón khách & Tiệc cưới tại Tư gia nhà gái. Google Maps: https://maps.app.goo.gl/xGYwaBsZqguHKni28",
    icsFilename: "Le-Vu-Quy-Thao-Nguyen-Anh-Phu-16-01-2027.ics"
  },

  bank: {
    // Bạn có thể thay ảnh QR và thông tin tài khoản nhà gái/cô dâu tại đây nếu cần
    bankName: "MBBank — Ngân hàng Quân Đội",
    accountNumber: "0393413233",
    accountHolder: "TRƯƠNG VŨ ANH PHÚ",
    qrImage: "assets/images/qr-mbbank.jpg"
  },

  music: {
    localMp3: "",
    youtubeVideoId: "gBQSL84bKYw",
    startSeconds: 2,
    fallbackYoutubeId: "IOe0tNoUGv8",
    fallbackStartSeconds: 11,
    songTitle: "I Do — 911"
  },

  loveStory: [
    {
      date: "22 · 08 · 2016",
      title: "Ngày Chính Thức Quen Nhau",
      description:
        "Từ những rung động đầu tiên ngọt ngào của tuổi trẻ, hai trái tim chính thức nắm tay nhau bước vào hành trình yêu thương và đồng hành qua bao năm tháng.",
      image: "assets/images/garden-classic.webp"
    },
    {
      date: "09 · 09 · 2023",
      title: "Ngày Đính Hôn",
      description:
        "Sau 7 năm bên nhau, chúng mình trao nhau lời hứa hẹn thiêng liêng trong ngày đính hôn ấm áp — đánh dấu bước ngoặt gắn kết hai gia đình thành một nhà.",
      image: "assets/images/sunset-rooftop.webp"
    },
    {
      date: "Năm 2024",
      title: "Thiên Thần Nhỏ Ra Đời",
      description:
        "Món quà quý giá nhất của cuộc đời xuất hiện, mang theo tiếng cười giòn tan và biến tổ ấm nhỏ của bố mẹ trở nên trọn vẹn, rực rỡ hơn bao giờ hết.",
      image: "assets/images/family-white.webp"
    },
    {
      date: "14 · 02 · 2026",
      title: "Chính Thức Nhận Lời Kết Hôn",
      description:
        "Giữa ngày Lễ Tình Nhân lãng mạn, lời cầu hôn chân thành và cái gật đầu hạnh phúc đã mở ra chương mới: cùng nhau về chung một mái nhà vào tháng 01/2027.",
      image: "assets/images/velvet-vows.webp"
    }
  ],

  gallery: [
    { src: "assets/images/sunset-rooftop.webp", caption: "Hoàng hôn dịu dàng bên nhau" },
    { src: "assets/images/veil-kiss.webp", caption: "Nụ hôn ngọt ngào dưới khăn voan" },
    { src: "assets/images/studio-white-veil.webp", caption: "Dịu dàng nâng khăn voan" },
    { src: "assets/images/studio-white-dance.webp", caption: "Vũ điệu tình yêu" },
    { src: "assets/images/family-white.webp", caption: "Tổ ấm nhỏ ngập tràn yêu thương" },
    { src: "assets/images/garden-classic.webp", caption: "Nắm tay nhau đi hết cuộc đời" },
    { src: "assets/images/garden-clap.webp", caption: "Niềm vui rạng ngời" },
    { src: "assets/images/hero-red-traditional.webp", caption: "Sắc đỏ truyền thống — Song Hỷ lâm môn" },
    { src: "assets/images/velvet-confetti.webp", caption: "Khoảnh khắc vỡ òa hạnh phúc" },
    { src: "assets/images/velvet-celebrate.webp", caption: "Rạng rỡ trong ngày trọng đại" },
    { src: "assets/images/velvet-vows.webp", caption: "Trao nhau lời thề nguyện trọn đời" },
    { src: "assets/images/velvet-present.webp", caption: "Nàng dâu xinh đẹp nhất đời anh" },
    { src: "assets/images/studio-dark-classic.webp", caption: "Vẻ đẹp vượt thời gian" },
    { src: "assets/images/family-dark-closing.webp", caption: "Hạnh phúc trọn vẹn bên thiên thần nhỏ" }
  ],

  defaultWishes: [
    {
      name: "Gia đình & Bạn bè",
      side: "Nhà Gái",
      attendance: "yes",
      guests: 2,
      message: "Chúc Thảo Nguyên và Anh Phú trăm năm hạnh phúc, mãi luôn dịu dàng, yêu thương và rạng rỡ bên thiên thần nhỏ nhé!",
      createdAt: "2026-12-24T09:00:00+07:00"
    }
  ]
};
