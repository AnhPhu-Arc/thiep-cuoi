/**
 * CẤU HÌNH THIỆP CƯỚI ONLINE — ANH PHÚ & THẢO NGUYÊN
 * Bạn có thể chỉnh sửa link Google Apps Script hoặc bài nhạc tại đây.
 */
window.WEDDING_CONFIG = {
  // Dán URL Web App từ Google Apps Script vào đây để lưu RSVP, Lời chúc & Danh sách khách lên Google Sheets.
  // Nếu để trống "", dữ liệu vẫn hoạt động và lưu tạm trong trình duyệt (localStorage).
  GAS_WEB_APP_URL: "",

  couple: {
    groomFull: "Trương Vũ Anh Phú",
    groomShort: "Anh Phú",
    groomRole: "Út Nam",
    brideFull: "Trần Thị Thảo Nguyên",
    brideShort: "Thảo Nguyên",
    brideRole: "Trưởng Nữ",
    monogram: "P & N",
    phone: "0393413233",
    phoneDisplay: "0393 413 233"
  },

  families: {
    groom: {
      title: "Ông Bà",
      names: ["Trương Đình Minh", "Lê Thị Kim Liên"],
      address: "Số 310, đường số 10, thôn Tà Mon, xã Tân Lập, Tỉnh Lâm Đồng"
    },
    bride: {
      title: "Bà",
      names: ["Lê Thị Tuyết"],
      address: "Thôn An Vinh, xã Tân Lập, Tỉnh Lâm Đồng"
    }
  },

  event: {
    ceremonyISO: "2027-01-17T09:00:00+07:00",
    partyISO: "2027-01-17T11:00:00+07:00",
    ceremonyTime: "09:00",
    partyTime: "11:00",
    dayOfWeek: "CHỦ NHẬT",
    day: "17",
    month: "01",
    year: "2027",
    lunarDate: "TỨC NGÀY 10 THÁNG 12 NĂM BÍNH NGỌ",
    venueName: "Tư Gia",
    venueAddress: "Số 310, đường số 10, thôn Tà Mon, xã Tân Lập, Tỉnh Lâm Đồng",
    mapsUrl: "https://maps.app.goo.gl/j5jzBXPAFWyhd1ZU7",
    lat: 10.855476,
    lng: 107.806216,
    icsStartUTC: "20270117T020000Z",
    icsEndUTC: "20270117T070000Z",
    icsSummary: "Lễ Tân Hôn & Tiệc Cưới — Anh Phú & Thảo Nguyên",
    icsDescription: "09:00 Lễ Tân Hôn | 11:00 Đón khách & Tiệc cưới tại Tư gia. Google Maps: https://maps.app.goo.gl/j5jzBXPAFWyhd1ZU7",
    icsFilename: "Le-Tan-Hon-Anh-Phu-Thao-Nguyen-17-01-2027.ics"
  },

  bank: {
    bankName: "MBBank — Ngân hàng Quân Đội",
    accountNumber: "0393413233",
    accountHolder: "TRƯƠNG VŨ ANH PHÚ",
    qrImage: "assets/images/qr-mbbank.jpg"
  },

  music: {
    // Nếu bạn chép file MP3 vào assets/music/vay-cuoi.mp3, hãy điền đường dẫn vào dòng dưới đây:
    localMp3: "",
    // Phát nhạc chính thức từ YouTube: ERIK x Kai Đinh — Váy Cưới
    youtubeVideoId: "hSxQln8dIQQ",
    startSeconds: 1,
    fallbackYoutubeId: "Y5VoCfbB6As",
    fallbackStartSeconds: 1,
    songTitle: "Váy Cưới — ERIK"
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
        "Giữa ngày Lễ Tình Nhân lãng mạn, lời cầu hôn chân thành và cái gật đầu hạnh phúc đã mở ra chương mới: cùng nhau về chung một mái nhà vào ngày 17/01/2027.",
      image: "assets/images/velvet-vows.webp"
    }
  ],

  gallery: [
    { src: "assets/images/hero-red-traditional.webp", caption: "Sắc đỏ truyền thống — Song Hỷ lâm môn", featured: true },
    { src: "assets/images/velvet-confetti.webp", caption: "Khoảnh khắc vỡ òa hạnh phúc" },
    { src: "assets/images/velvet-celebrate.webp", caption: "Rạng rỡ trong ngày trọng đại" },
    { src: "assets/images/velvet-vows.webp", caption: "Trao nhau lời thề nguyện trọn đời" },
    { src: "assets/images/velvet-present.webp", caption: "Nàng dâu xinh đẹp nhất đời anh" },
    { src: "assets/images/veil-kiss.webp", caption: "Nụ hôn ngọt ngào dưới khăn voan" },
    { src: "assets/images/sunset-rooftop.webp", caption: "Hoàng hôn dịu dàng bên nhau" },
    { src: "assets/images/garden-classic.webp", caption: "Nắm tay nhau đi hết cuộc đời" },
    { src: "assets/images/garden-clap.webp", caption: "Niềm vui rạng ngời" },
    { src: "assets/images/studio-white-dance.webp", caption: "Vũ điệu tình yêu" },
    { src: "assets/images/studio-white-veil.webp", caption: "Dịu dàng nâng khăn voan" },
    { src: "assets/images/family-white.webp", caption: "Tổ ấm nhỏ ngập tràn yêu thương", featured: true },
    { src: "assets/images/studio-dark-classic.webp", caption: "Vẻ đẹp vượt thời gian" },
    { src: "assets/images/family-dark-closing.webp", caption: "Hạnh phúc trọn vẹn bên thiên thần nhỏ" }
  ],

  defaultWishes: [
    {
      name: "Gia đình & Bạn bè",
      side: "Bạn chung",
      attendance: "yes",
      guests: 2,
      message: "Chúc Anh Phú và Thảo Nguyên trăm năm hạnh phúc, mãi luôn yêu thương và rạng rỡ bên thiên thần nhỏ nhé!",
      createdAt: "2026-12-24T09:00:00+07:00"
    }
  ]
};
