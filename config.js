/* ==========================================================================
   CONFIG.JS: sửa nội dung web ở file này.

   THÊM LINK TẢI     thêm 1 dòng vào LINK_TAI:   "ten-ngan": "https://..."
   THÊM DANH MỤC     thêm 1 dòng vào DANH_MUC:   { ma:"nhac", ten:"Nhạc", anh:"spotify" }
   THÊM FILE         chép 1 dòng { ten: ... } trong NHOM_FILE rồi đổi chữ
   THÊM MÁC          thêm 1 dòng vào MAC, rồi ghi tên mác đó vào  mac:[...]
   ========================================================================== */

const CONFIG = {
  brand:  "Hanh Devメ",
  owner:  "Hanh Lười Tập",
  handle: "Hanh",
  TikTok: "@hanhluoitap",
  iconBase: "icon/",

  /* AVATAR: tối đa 4 mục, đặt trong icon/. Không ghi đuôi file = tự dò .mp4 .png .jpg .jpeg .webp
     Video (ava.mp4) được CHIẾU thẳng trong khuôn tròn avatar: tự lặp, tắt tiếng, không hiện nút hay ô xem video.
     Hết `seconds` giây thì tan thành mảnh vải rồi đổi avatar khác ngẫu nhiên.
     focus = điểm của khung hình được giữ ở GIỮA khuôn để thấy rõ chủ thể: "x% y%" (50% 0% = sát mép trên, 50% 100% = sát mép dưới).
       Mặc định "50% 30%" (lấy phần trên khung hình, nơi thường có mặt người).
     Riêng từng avatar: { name:"ava2", seconds:25, focus:"50% 15%" } */
  avatar: { dir: "icon/", list: ["ava", "ava2", "ava3", "ava4"], seconds: 15, focus: "50% 30%" },

  /* NHẠC: web chọn NGẪU NHIÊN 1 bài ngay khi người dùng vào, nạp sẵn nên bấm là phát liền.
     GitHub Pages không đọc được danh sách thư mục, nên có 2 cách:
       a) ghi tên file vào files: ["a.mp3", "b.mp3"]   ← nên dùng
       b) để files rỗng [] và đặt tên 1.mp3, 2.mp3 … 20.mp3 hoặc nhac.mp3 trong music/ (tự dò) */
  music:  { dir: "music/", files: [] },
  volume: 1,


  links: {
    youtube:  "https://youtube.com/channel/UCtSS9p79j4PzeTMh6L1FKRA",
    tiktok:   "https://www.tiktok.com/@hanhluoitap?_r=1&_t=ZS-9Aguqurv5pH",
    telegram: "#",
    discord:  "#",
    admin:    "https://www.tiktok.com/@hanhluoitap?_r=1&_t=ZS-9Aguqurv5pH",   // nút ADMIN trong cửa sổ chi tiết
    download: "#"   // nút "Sử Dụng Dịch Vụ Ngay" ("#" = cuộn xuống danh sách)
  },

  views: 5044,
  updates: 2026,

  /* Thông báo ở nút chuông. go = tên mục sẽ mở khi bấm. */
  notices: [
    { ic:"bolt", t:"Đã thêm source web 20/10", d:"Bấm để xem", tm:"Mới", go:"Source web 20/10 Hành Tinh" },
    { ic:"note", t:"Nhạc nền", d:"Bấm nút phát ở góc phải", tm:"Mẹo" },
    { ic:"heart", t:"Thả tim để lưu file", d:"Xem lại ở mục Yêu thích", tm:"Mẹo" }
  ]
};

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

/* ===== 1. LINK TẢI: tên ngắn → link thật ===== */
const LINK_TAI = {
  "source-20-10":  "https://drive.google.com/file/d/1ma1PfEU0rTIBVfDbwbIEWGFljgw4SUJz/view?usp=drivesdk",
  "source-hanh":   "https://truyenmataihien.blogspot.com/2026/10/in-tai-lieu-chua-co-cap-nhat-hay-oi-cap.html?m=1"
};

/* ===== 2. DANH MỤC: các nút tròn để lọc. Giữ dòng "all" ở đầu ===== */
const DANH_MUC = [
  { ma:"all",    ten:"Tất cả",     anh:"cat-all" },
  { ma:"source", ten:"Source web", anh:"cat-src" },
  { ma:"giaodien", ten:"Giao diện", anh:"apple" }
];

/* ===== 3. LOẠI FILE: các nút trong bộ lọc ===== */
const LOAI_FILE = ["SOURCE", "CONFIG"];

/* ===== 4. MÁC: nhãn nhỏ dưới tên file.  chu = chữ hiện ra, kieu = màu, hinh = icon ===== */
const MAC = {
  ios: { chu:"iOS",     kieu:"ios", hinh:"apple" },
  web: { chu:"GitHub",  kieu:"Web" },
  win: { chu:"Windows", kieu:"win", hinh:"win" }
};

/* ===== 5. LƯU Ý: dòng nhắc nổi bật trên thẻ ===== */
const LUU_Y = {
  video: "Xem video hướng dẫn trước"
};

/* ===== 6. NHÓM FILE =====
   ten     tên file                     mota   mô tả, nhúng link bằng [chữ](https://...)
   loai    một mục trong LOAI_FILE      link   tên trong LINK_TAI, link đầy đủ, hoặc "#" nếu chưa có
   anh     tên trong ICONS, link ảnh, tên file trong icon/, hoặc ""
   danhmuc mã trong DANH_MUC            mac    danh sách mác, ví dụ ["ios"]
   nut     "tai" (Tải file) hoặc "mo" (Mở link)
   luuy    một mục trong LUU_Y          moi    true để gắn chữ MỚI
   "chung" là giá trị dùng cho mọi file trong nhóm. */
const NHOM_FILE = [
  {
    nhom: "Source web", tieude: "Mã nguồn trang web",
    chung: { danhmuc:"source", nut:"tai", mac:["web"] },
    file: [
      { loai:"SOURCE", ten:"Source web 20/10 Hành Tinh", mota:"Sửa tên và lời nhắn rồi push lên", anh:"phunu.jpeg", link:"source-20-10", moi:true },
      { loai:"SOURCE", ten:"Source Hanh Dev",            mota:"Sắp ra mắt",                       anh:"hanh.jpeg",  link:"source-hanh" }
    ]
  },
  {
    nhom: "Hình nền và passcode theme", tieude: "Passcode theme",
    chung: { danhmuc:"giaodien", nut:"tai", mac:["ios"] },
    file: [
      { loai:"CONFIG", ten:"File tổng hợp passcode theme", mota:"Bộ giao diện màn hình nhập mã", anh:"", link:"#" }
    ]
  }
];
