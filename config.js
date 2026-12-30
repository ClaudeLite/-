/* SỬA NỘI DUNG WEB Ở ĐÂY

   Thêm file:      chép một khối { ten: ... } rồi đổi chữ.
   Thêm danh mục:  chép cả khối { danhmuc: ..., file: [ ... ] }. Nút lọc tự hiện.

   ten   tên file
   mota  một câu nói file dùng để làm gì
   link  dán thẳng link vào. Để "" nếu chưa có.
   anh   tên ảnh trong thư mục icon/ (bỏ trống cũng được)
   mac   nhãn nhỏ, viết chữ gì hiện chữ đó, ví dụ ["GitHub"]
   moi   true để gắn chữ Mới
   loai  chữ cho nút bộ lọc (bỏ trống cũng được)
   mo    true nếu link là trang web (nút ghi "Mở link" thay vì "Tải file") */

const CONFIG = {
  brand:  "Hanh Onusメ",
  owner:  "Hanh Onus",
  handle: "Hanh",
  TikTok: "@hanhonus0",
  theme:  "pink",                 // pink | garden | beldam | bobinsky | tunnel (xem theme.css)
  iconBase: "icon/",

  /* AVATAR: tối đa 4 mục, đặt trong icon/. Không ghi đuôi file = tự dò .mp4 .png .jpg .jpeg .webp
     Video (ava.mp4) được CHIẾU thẳng trong khuôn tròn avatar: tự lặp, tắt tiếng, không hiện nút hay ô xem video.
     Hết `seconds` giây thì tan thành mảnh vải rồi đổi avatar khác ngẫu nhiên.
     focus = điểm của khung hình được giữ ở GIỮA khuôn để thấy rõ chủ thể: "x% y%" (50% 0% = sát mép trên, 50% 100% = sát mép dưới).
       Mặc định "50% 30%" (lấy phần trên khung hình, nơi thường có mặt người).
     Riêng từng avatar: { name:"ava2", seconds:25, focus:"50% 15%" } */
  avatar: { dir: "icon/", list: ["ava", "ava2", "ava3", "ava4"], seconds: 15, focus: "50% 30%" },

  /* HOẠT CẢNH ĐẦU TRANG (slender.js): mụ nhện khâu rượt hai bé, giữ chuột/ngón tay lên mụ để chặn lại.
     chase = số giây rượt trước khi mụ bắt được bé.
     sprites (tuỳ chọn) = ảnh PNG riêng của bạn đặt trong icon/ thay cho hình pixel có sẵn (nền trong suốt, nhân vật đứng thẳng):
       girl = bé thứ nhất, boy = bé thứ hai, watcher = người ném bé ra. Ví dụ: sprites: { girl:"be1.png", boy:"be2.png" } */
  slender: { chase: 15, sprites: {} },

  /* NHẠC: web chọn NGẪU NHIÊN 1 bài ngay khi người dùng vào, nạp sẵn nên bấm là phát liền.
     GitHub Pages không đọc được danh sách thư mục, nên có 2 cách:
       a) ghi tên file vào files: ["a.mp3", "b.mp3"]   ← nên dùng
       b) để files rỗng [] và đặt tên 1.mp3, 2.mp3 … 20.mp3 hoặc nhac.mp3 trong music/ (tự dò) */
  music: { dir: "music/", files: ["nhac.mp4", "timem.m4a", "dung.m4a"] },
  volume: 1,

  background: { streaks: 3, floor: true },

  links: {
    youtube:  "https://youtube.com/channel/UCtSS9p79j4PzeTMh6L1FKRA",
    tiktok:   "https://www.tiktok.com/@hanhonus0?_t=ZS-9CE9jxUSB2D",
    telegram: "https://t.me/darkJPT",
    discord:  "https://discord.gg/KYUqyCCm",
    admin:    "https://www.tiktok.com/@hanhonus0?_t=ZS-9CE9jxUSB2D",   // nút ADMIN trong cửa sổ chi tiết
    download: "#"   // nút "Sử Dụng Dịch Vụ Ngay" ("#" = cuộn xuống danh sách)
  },

  views: 5044,
  updates: 2026,

  /* Thông báo (chuông). go = tên ứng dụng sẽ mở khi bấm. */
  notices: [
    { ic:"bolt", t:"WebSite 20/10 Hành Tinh", d:"Vừa cập nhật bản mới", tm:"Hôm nay", go:"APP 3105 CRACK 2.1" },
    { ic:"shield", t:"DNS ANTIBAN • FF / FFM V2", d:"Đã sửa lỗi kết nối", tm:"Hôm qua", go:"DNS ANTIBAN • FF / FFM V2" },
    { ic:"note", t:"Nhạc nền đã sẵn sàng", d:"Bấm nút phát ở góc phải", tm:"2 ngày trước" },
    { ic:"heart", t:"Mẹo: thả tim để lưu file", d:"Xem lại ở mục Yêu thích", tm:"Tuần này" }
  ],
};

/* Bộ màu cho nút 🎨 (khớp với tên trong theme.css) — 5 bộ màu Coraline */
const THEMES = [
  ["pink", "Pink Palace"],
  ["garden", "Other World Garden"],
  ["beldam", "The Beldam"],
  ["bobinsky", "Bobinsky"],
  ["tunnel", "The Tunnel"]
];

const favicon = d => `https://www.google.com/s2/favicons?domain=${d}&sz=128`;


/* ===== ICONS — tên ngắn → link ảnh. Đổi 1 chỗ, mọi mục dùng tên đó đều đổi theo ===== */
const ICONS = {
  "cat-all":        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSxUI6Ng_NAhtPB3MyC5MP8GxuaPPUs93_uhUUMK7p3DA&s=10",
  "lienquan-garena":favicon("lienquan.garena.vn"),
  "cat-ff":         "https://cellphones.com.vn/sforum/wp-content/uploads/2021/12/11-11.jpg",
  "cat-app":        "https://anhmeme.com/wp-content/uploads/2026/05/imagesqtbnANd9GcTOJhIQeBeITfbRaoqUEW21MH0a4D4fDKPz9wamps.jpg",
  "cat-src":        "https://cdn.pico.vn/2026/01/15/176847124416252639803.jpeg",
  "cat-pubg":       "https://upload.wikimedia.org/wikipedia/commons/2/2f/Icon_PUBGM.jpg?utm_source=vi.wikipedia.org&utm_campaign=index&utm_content=original",
  "icloud":         favicon("icloud.com"),
  "premium10":      "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQKvXS8HHWwxDQ5cwxK0mb4Xgqg-NzNqTWLgOnxMF0zPJrWYBMBqAzssATT&s=10",
  "lq-logo":        "https://gamelandvn.com/wp-content/uploads/anh/2019/06/lien-quan-mobile-logo-moi-thumbnail.jpg",
  "ea":             favicon("ea.com"),
  "locketcamera":   favicon("locketcamera.com"),
  "king":           favicon("king.com"),
  "pubg-logo":      "https://skylinepost.org/wp-content/uploads/2025/02/lTe3c3paRnaEXpDIfhl9We7scmqZM7WDWwlDBAs7.jpg",
  "capcut":         favicon("capcut.com"),
  "deepseek":       favicon("deepseek.com"),
  "claude":         favicon("claude.ai"),
  "chatgpt":        favicon("chatgpt.com"),
  "ff-garena":      favicon("ff.garena.com"),
  "sing-box-sagernet":favicon("sing-box.sagernet.org"),
  "gemini-google":  favicon("gemini.google.com"),
  "fc-mobile":      "https://sm.ign.com/ign_cz/cover/e/ea-sports-/ea-sports-fc-mobile_965z.jpg",
  "8bp":            "https://img.utdstc.com/icon/325/c26/325c26800882a7d32dc1ce6b256a360a88de712fd71e358382b4be183db4e947:600",
  "apple":          favicon("apple.com"),
  "duolingo":       favicon("duolingo.com"),
  "messenger":      favicon("messenger.com"),
  "youtube":        favicon("youtube.com"),
  "filza":          "https://share.google/RGu1QDZnO7y0Nguyb",
  "facebook":       favicon("facebook.com"),
  "spotify":        favicon("spotify.com"),
  "discord":        favicon("discord.com")
};

const BLOG_URL = "https://hanhonuslink.blogspot.com/2026/12/tai-ung-dung-hanh-onus-root-color_0706270745.html";

const THU_VIEN = [
  {
    danhmuc: "Source web",
    anh: "cat-src",
    file: [
      {
        ten:  "Source web 20/10 Hành Tinh",
        mota: "Chỉnh lại tên lời nhắn rồi push lên (sửa tên và lời nhắn rồi đẩy lên web)",
        loai: "SCR",
        link: `${BLOG_URL}#src2010`,
        anh:  "phunu.jpeg",
        mac:  ["GitHub"],
        moi:  true,
        mo:   true
      },
      {
        ten:  "Source Hanh Dev",
        mota: "Sắp ra mắt",
        loai: "SCR",
        link: "",
        anh:  "hanh.jpeg",
        mac:  ["GitHub"],
        mo:   true
      }
    ]
  },
  {
    danhmuc: "FAKE GPS + CONFIG",
    anh: "cat-app",
    file: [
      {
        ten:  "HƯỚNG DẪN FAKE GPS VỊ TRÍ FULL IOS",
        mota: "Bằng Shadowrocket — Nhớ xem video hướng dẫn",
        loai: "CONFIG",
        link: "",
        anh:  "https://s3-api.fpt.vn/fptvn-storage/2025-07-02/1751434633_xem-nha-tren-google-maps-thumb.jpg",
        mac:  ["iOS"]
      },
      {
        ten:  "MỞ KHÓA ICLOUD VIP",
        mota: "Dành cho con vợ bị khóa",
        loai: "TOOL",
        link: "",
        anh:  "icloud",
        mac:  ["iOS"]
      },
      {
        ten:  "CONFIG UNLOCK PREMIUM 10 APP",
        mota: "YouTube, Spotify, PicsArt,...",
        loai: "CONFIG",
        link: `${BLOG_URL}#config10`,
        anh:  "premium10",
        mac:  ["iOS"],
        mo:   true
      }
    ]
  },
  {
    danhmuc: "HÌNH NỀN + PASSCODE THEMES",
    anh: "apple",
    file: [
      {
        ten:  "IPA AIRCARD",
        mota: "Cài passcode — Nhớ xem video PATCH bằng 3105",
        loai: "IPA",
        link: `${BLOG_URL}#aircard`,
        anh:  "https://github.com/Mak5er/AirCard-iOS/blob/main/ios-app/Assets.xcassets/AppIcon.appiconset/AppIcon.png?raw=true",
        mac:  ["iOS"],
        mo:   true
      },
    ]
  },
  {
    danhmuc: "PATCH LIÊN QUÂN",
    anh: "lienquan-garena",
    file: [
      {
        ten:  "PATCH LQ AIM + FULL SKIN",
        mota: "Dùng cho app 3105 — Nhớ xem video PATCH bằng 3105",
        loai: "PATCH",
        link: "",
        anh:  "lq-logo",
        mac:  ["iOS"]
      },
      {
        ten:  "PATCH FULL SKIN, ESP, CAM XA, HUD",
        mota: "Dùng cho app 3105 — Nhớ xem video PATCH bằng 3105",
        loai: "PATCH",
        link: "",
        anh:  "lq-logo",
        mac:  ["iOS"]
      },
      {
        ten:  "RESET TRẬN LQ",
        mota: "Dùng cho app 3105 — Nhớ xem video PATCH bằng 3105",
        loai: "PATCH",
        link: "",
        anh:  "lq-logo",
        mac:  ["iOS"]
      },
      {
        ten:  "PATCH LQ ESP + FULL SKIN + CAM XA",
        mota: "Dùng cho app 3105 — Nhớ xem video PATCH bằng 3105",
        loai: "PATCH",
        link: "",
        anh:  "lq-logo",
        mac:  ["iOS"]
      },
      {
        ten:  "PATCH HACK PVZ2",
        mota: "Dùng cho app 3105 — Nhớ xem video PATCH bằng 3105",
        loai: "PATCH",
        link: "",
        anh:  "ea",
        mac:  ["iOS"]
      },
      {
        ten:  "PATCH LOCKET GOLD 30s",
        mota: "Up Locket Gold, quay 30s,... — Nhớ xem video PATCH bằng 3105",
        loai: "PATCH",
        link: "",
        anh:  "locketcamera",
        mac:  ["iOS"]
      },
      {
        ten:  "PATCH CADY CRUSH",
        mota: "Dùng cho app 3105 — Nhớ xem video PATCH bằng 3105",
        loai: "PATCH",
        link: "",
        anh:  "king",
        mac:  ["iOS"]
      },
      {
        ten:  "NGUỒN RAW FULL LQ",
        mota: "Dán vào app 3105 — Nhớ xem video hướng dẫn",
        loai: "RAW",
        link: "",
        anh:  "lq-logo",
        mac:  ["iOS"]
      },
      {
        ten:  "NGUỒN RAW PUBG",
        mota: "Dán vào app 3105 — Nhớ xem video hướng dẫn",
        loai: "RAW",
        link: "",
        anh:  "pubg-logo",
        mac:  ["iOS"]
      },
      {
        ten:  "NGUỒN HÌNH NỀN + APP",
        mota: "CapCut, DazzCam, iScreen Premium — Nhớ xem video hướng dẫn",
        loai: "RAW",
        link: "",
        anh:  "capcut",
        mac:  ["iOS"]
      }
    ]
  },
  {
    danhmuc: "BYPASS + ANTIBAN",
    anh: "cat-ff",
    file: [
      {
        ten:  "FILE BYPASS AI DEEPSEEK",
        mota: "Dán vào chat",
        loai: "TOOL",
        link: "",
        anh:  "deepseek",
        mac:  ["iOS"]
      },
      {
        ten:  "FILE BYPASS AI CLAUDE",
        mota: "Dán instruction",
        loai: "TOOL",
        link: "",
        anh:  "claude",
        mac:  ["iOS"]
      },
      {
        ten:  "FILE BYPASS AI CHATGPT",
        mota: "Dán vào chat",
        loai: "TOOL",
        link: "",
        anh:  "chatgpt",
        mac:  ["iOS"]
      },
      {
        ten:  "IPA + TOOL ĐỔI PASS CHỨNG CHỈ",
        mota: "Cho cả iOS + PC",
        loai: "IPA",
        link: "",
        anh:  "",
        mac:  ["WINDOW", "iOS", "ns"]
      }
    ]
  },
  {
    danhmuc: "ANTIBAN",
    anh: "cat-ff",
    file: [
      {
        ten:  "DNS ANTIBAN • FF / FFM V2",
        mota: "Dùng cho 3105 & Filza",
        loai: "MOD",
        link: "",
        anh:  "ff-garena",
        mac:  ["iOS", "Antiban"],
        moi:  true
      },
      {
        ten:  "SING BOX ANTIBAN FF V2",
        mota: "Fix ban ID",
        loai: "MOD",
        link: "",
        anh:  "sing-box-sagernet",
        mac:  ["iOS", "Antiban"]
      }
    ]
  },
  {
    danhmuc: "APP CRACK + MODS GAME",
    anh: "cat-pubg",
    file: [
      {
        ten:  "UNLOCK GEMINI PRO",
        mota: "Pro VIPP",
        loai: "IPA",
        link: "",
        anh:  "gemini-google",
        mac:  ["v1", "ns"],
        mo:   true
      },
      {
        ten:  "APP 3105",
        mota: "Cập nhật 28/9",
        loai: "IPA",
        link: "",
        anh:  "https://mwallx.com/ipa/3105/app-icon.png",
        mo:   true
      },
      {
        ten:  "APP 3105 CRACK 2.1",
        mota: "Cập nhật 3/10",
        loai: "IPA",
        link: "",
        anh:  "https://mwallx.com/ipa/3105/app-icon.png",
        moi:  true,
        mo:   true
      },
      {
        ten:  "Fc Mobile",
        mota: "Cập nhật 3/10",
        loai: "IPA",
        link: `${BLOG_URL}#fcmobile`,
        anh:  "fc-mobile",
        mo:   true
      },
      {
        ten:  "UNLOCK 3105",
        mota: "Cập nhật 10/10",
        loai: "IPA",
        link: "",
        anh:  "https://mwallx.com/ipa/3105/app-icon.png",
        mo:   true
      },
      {
        ten:  "APP 3105 CRACK BETA 3",
        mota: "Cập nhật 8/10",
        loai: "IPA",
        link: "",
        anh:  "https://mwallx.com/ipa/3105/app-icon.png",
        mo:   true
      },
      {
        ten:  "APP 3105 CŨ",
        mota: "v1.1.1",
        loai: "IPA",
        link: "",
        anh:  "https://mwallx.com/ipa/3105/app-icon.png",
        mo:   true
      },
      {
        ten:  "IPA MENU NO KEY 8BP",
        mota: "Đã cập nhật 29/8",
        loai: "MOD",
        link: "",
        anh:  "8bp",
        mac:  ["iOS", "Antiban"],
        mo:   true
      },
      {
        ten:  "UNLOCK 120HZ IOS",
        mota: "Giúp màn hình mượt hơn",
        loai: "TOOL",
        link: "",
        anh:  "apple",
        mo:   true
      },
      {
        ten:  "UNLOCK DUOLINGO MAX",
        mota: "Có chế độ gọi",
        loai: "IPA",
        link: "",
        anh:  "duolingo",
        mo:   true
      },
      {
        ten:  "MESSENGER VIPP",
        mota: "Xem được tin nhắn thu hồi,...",
        loai: "IPA",
        link: "",
        anh:  "messenger",
        mo:   true
      },
      {
        ten:  "YOUTUBE PREMIUM",
        mota: "Đã cập nhật 14/12",
        loai: "IPA",
        link: `${BLOG_URL}#youtube`,
        anh:  "youtube",
        mo:   true,
        moi:  true
      },
      {
        ten:  "CAPCUT PRO",
        mota: "Đã cập nhật 9/9",
        loai: "IPA",
        link: "",
        anh:  "capcut",
        mo:   true
      },
      {
        ten:  "Filza Mod",
        mota: "Filza Ứng Dụng Sửa Đổi File",
        loai: "TOOL",
        link: "",
        anh:  "https://media.idownloadblog.com/wp-content/uploads/2023/04/Filza-App-Icon.jpg",
        mo:   true
      },
      {
        ten:  "PUBG IOS ZERO",
        mota: "Menu VIP • No Key",
        loai: "MOD",
        link: "",
        anh:  "pubg-logo",
      },
      {
        ten:  "FACEBOOK MENU IQ+PLUS",
        mota: "Update 26/9",
        loai: "MOD",
        link: "",
        anh:  "facebook",
        mo:   true
      },
      {
        ten:  "IPA SPOTIFY TauRus",
        mota: "Unlock Premium • Mod Apple Music",
        loai: "IPA",
        link: `${BLOG_URL}#spotify`,
        anh:  "spotify",
        mo:   true,
        moi: true
      },
      {
        ten:  "IPA Facebook",
        mota: "Kháng Cáo Mở Khoá Acc",
        loai: "IPA",
        link: `${BLOG_URL}#facebook`,
        anh:  "https://static.vecteezy.com/system/resources/previews/021/495/985/non_2x/facebook-social-media-logo-icon-free-png.png",
        mo:   true,
        moi: true
      },
      {
        ten:  "DISCORD FAKE GIỌNG",
        mota: "Vào cuộc gọi rồi chọn giọng",
        loai: "MOD",
        link: "https://cdn.topzone.vn/News/Thumb/1556539/IGN-Nordic-copy-1200x675.jpg",
        anh:  "discord",
        mo:  true
      },
      {
        ten:  "Call",
        mota: "Nhập Số Điện Thoại Rồi Run",
        loai: "IPA",
        link: `${BLOG_URL}#call`,
        anh:  "https://marketplace.canva.com/4b6zY/MAEhqC4b6zY/1/tl/canva-call-MAEhqC4b6zY.png",
        mo:   true,
        moi:  true
      },
            {
        ten:  "5031 IPA",
        mota: "App 5031 Tiện Ích Hơn 3105",
        loai: "IPA",
        link: `${BLOG_URL}#5031`,
        anh:  "./icon/5031.png",
        mo:   true,
        moi: true
      },
      {
        ten:  "Nightflix IPA",
        mota: "Xem Phim Miễn Phí Trên iOS",
        loai: "IPA",
        link: `${BLOG_URL}#nightflix`,
        anh:  "./icon/nightflix.png",
        mo:   true,
        moi: true
      },
      {
        ten:  "Spotify Evee",
        mota: "Spotify Nghe Nhạc Có Evee",
        loai: "IPA",
        link: `${BLOG_URL}#nightflix`,
        anh:  "spotify",
        mo:   true,
        moi: true
      }
     ]
   },
   {
    danhmuc: "File 3105",
    anh: "cat-3105",
    file: [
      {
        ten:  "CapCut Pro",
        mota: "Thêm Vào 3105/5031",
        loai: "3105",
        link: `${BLOG_URL}#capcut3105`,
        anh:  "https://mwallx.com/ipa/3105/app-icon.png",
        mac:  ["iOS"],
        mo:   true
      }
    ]
  }
];