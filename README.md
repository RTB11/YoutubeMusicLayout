# 🎵 YoutubeMusicLayout

Bộ công cụ cho OBS gồm **khung máy phát nhạc** (ảnh bìa, đĩa than xoay, thanh thời lượng) và **đồng hồ đếm ngược** dùng cho màn hình chờ trước khi stream.

**Trang cài đặt:** https://rtb11.github.io/YoutubeMusicLayout/

## Mục lục

- [Tính năng](#tính-năng)
- [Nguồn nhạc hỗ trợ](#nguồn-nhạc-hỗ-trợ)
- [Yêu cầu](#yêu-cầu)
- [Cài đặt](#cài-đặt)
- [Tuỳ chỉnh](#tuỳ-chỉnh)
- [Đồng hồ đếm ngược](#đồng-hồ-đếm-ngược)
- [Nguyên lý hoạt động](#nguyên-lý-hoạt-động)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Cập nhật](#cập-nhật)
- [Xử lý sự cố](#xử-lý-sự-cố)
- [Quyền riêng tư và giới hạn](#quyền-riêng-tư-và-giới-hạn)
- [Người đóng góp](#người-đóng-góp)

## Tính năng

- Hiện ảnh bìa, tên bài, ca sĩ / kênh và thời lượng của bài đang phát
- Đĩa than trượt ra và xoay khi nhạc chạy, đứng lại khi tạm dừng
- Chọn đúng **một tab** làm nguồn nhạc, các tab khác bị bỏ qua
- Đổi màu, độ đậm nền, bo góc, ẩn nút, ẩn đĩa, ảnh vuông hoặc 16:9
- Đồng hồ đếm ngược nền trong suốt: chọn phông, cỡ chữ, nghiêng 3D, viền, bóng; điều khiển được từ trang web
- Đưa thẳng vào OBS bằng một nút bấm

## Nguồn nhạc hỗ trợ

| Nguồn | Hỗ trợ | Ghi chú |
|---|---|---|
| YouTube (`youtube.com`) | ✅ | |
| YouTube Music (`music.youtube.com`) | ✅ | |
| Spotify Web (`open.spotify.com`) | ✅ | Cần tiện ích bản 2.1 trở lên |
| Ứng dụng Spotify cài trên máy | ❌ | Tiện ích trình duyệt không đọc được ứng dụng ngoài |

## Yêu cầu

- OBS Studio 28 trở lên (đã có sẵn WebSocket)
- Chrome hoặc Edge 116 trở lên
- Trình duyệt phát nhạc và OBS chạy trên **cùng một máy**

## Cài đặt

### 1. Cài tiện ích

1. Mở [trang cài đặt](https://rtb11.github.io/YoutubeMusicLayout/) và tải `extension.zip`.
2. Giải nén vào một thư mục cố định (đừng xoá thư mục này sau khi cài).
3. Mở `chrome://extensions` (Edge: `edge://extensions`) và bật **Developer mode**.
4. Bấm **Load unpacked**, chọn thư mục `extension`.
5. Tải lại (F5) trang cài đặt và các tab nhạc.

### 2. Kết nối OBS

1. Trong OBS, mở **Tools → WebSocket Server Settings**.
2. Tích **Enable WebSocket server**, bấm **Show Connect Info**, sao chép mật khẩu.
3. Dán mật khẩu vào trang cài đặt, giữ cổng `4455` (nếu bạn không đổi), bấm **Kết nối**.

### 3. Chọn nguồn nhạc

Ở mục **Chọn cửa sổ / tab phát nhạc**, bấm **Dùng tab này**. Nút **Xem** đưa bạn tới tab đó để kiểm tra.

### 4. Đưa vào OBS

Mở scene chờ trong OBS, rồi bấm **Đưa vào OBS / Cập nhật**. Kích thước khung nhạc là 720 × 220.

Âm thanh vẫn phát từ trình duyệt, nên OBS cần thu **Desktop Audio** (hoặc Application Audio Capture của trình duyệt).

## Tuỳ chỉnh

Các lựa chọn trên trang cài đặt được ghi vào đường link của Browser source, nên bạn cũng có thể sửa tay:

| Tham số | Ý nghĩa | Mặc định |
|---|---|---|
| `c` | Màu thanh thời lượng (mã hex, không có `#`) | `ff4d6d` |
| `bg` | Màu nền | `12121c` |
| `a` | Độ đậm nền, 0–100 | `92` |
| `r` | Bo góc, 0–40 | `22` |
| `btn` | `0` để ẩn các nút | `1` |
| `disc` | `0` để ẩn đĩa than | `1` |
| `wide` | `1` để dùng ảnh ngang 16:9 | `0` |

Ví dụ: `overlay.html?c=22d3ee&a=60&disc=0`

Các nút trên khung nhạc chỉ để trang trí.

## Đồng hồ đếm ngược

Đặt thời gian và kiểu chữ ở mục **Đồng hồ đếm ngược**, rồi bấm **Đưa vào OBS / Cập nhật**. Kích thước là 800 × 300.

- Đồng hồ **đếm lại từ đầu** mỗi khi bạn chuyển sang scene chứa nó.
- Các nút tạm dừng, đếm lại, ±1 phút chỉ có tác dụng khi đồng hồ đang hiển thị.

| Tham số | Ý nghĩa | Mặc định |
|---|---|---|
| `min`, `sec` | Thời gian đếm | `5`, `0` |
| `color` | Màu chữ (mã hex, không có `#`) | `ffffff` |
| `font` | Tên một phông trên Google Fonts | phông hệ thống |
| `weight` | Độ đậm, 100–900 | `800` |
| `size` | Cỡ chữ (%), 30–170 | `100` |
| `ls` | Giãn chữ (phần trăm cỡ chữ), -5–30 | `0` |
| `rx`, `ry` | Nghiêng theo trục X, Y (độ), -60–60 | `0` |
| `rz` | Xoay (độ), -180–180 | `0` |
| `ow`, `oc` | Độ dày và màu viền | `0`, `000000` |
| `sh` | Độ đậm bóng đổ, 0–100 | `70` |

Đồng hồ tự thu nhỏ nếu cỡ chữ hoặc góc nghiêng làm nó vượt khỏi khung.

## Nguyên lý hoạt động

```
Tab nhạc bạn chọn ──► Tiện ích ──► OBS WebSocket ──► overlay.html trong OBS
                         ▲
                    Trang cài đặt
```

1. Tiện ích đọc thông tin bài hát ngay trong trang YouTube / Spotify, mỗi giây một lần.
2. Chỉ dữ liệu của tab đã chọn được gửi sang OBS.
3. `overlay.html` nhận dữ liệu và vẽ khung nhạc.

## Cấu trúc thư mục

| File | Vai trò |
|---|---|
| `index.html` | Trang cài đặt |
| `overlay.html` | Khung nhạc (Browser source) |
| `countdown.html` | Đồng hồ đếm ngược (Browser source) |
| `extension/manifest.json` | Khai báo tiện ích |
| `extension/youtube-main.js` | Đọc YouTube và YouTube Music |
| `extension/spotify-main.js` | Đọc Spotify Web |
| `extension/youtube-relay.js` | Chuyển dữ liệu từ trang nhạc sang phần chạy nền |
| `extension/site-bridge.js` | Cầu nối giữa trang cài đặt và tiện ích |
| `extension/background.js` | Lọc tab, kết nối OBS |
| `extension.zip` | Bản đóng gói để tải về |

## Cập nhật

- **Website:** đẩy code lên cả nhánh `main` và `gh-pages`. Trong OBS, bấm **Refresh cache of current page** ở Properties của source.
- **Tiện ích:** tải `extension.zip` mới, ghi đè thư mục cũ, bấm nút làm mới trong `chrome://extensions`, rồi F5 các tab nhạc.
- Sau khi sửa `extension/`, đóng gói lại: `zip -r extension.zip extension`

## Xử lý sự cố

| Hiện tượng | Cách xử lý |
|---|---|
| Trang báo chưa thấy tiện ích | Kiểm tra tiện ích đã bật, rồi F5 trang cài đặt |
| Tab nhạc ghi "chưa đọc được" | Bật một bài hát và F5 tab đó |
| Không kết nối được OBS | Kiểm tra OBS đang mở, WebSocket server đã bật, đúng cổng |
| Sai mật khẩu | Sao chép lại từ **Show Connect Info** |
| Khung hiện "Chưa có nhạc" | Chọn lại tab (cần làm mỗi lần mở lại trình duyệt) |
| Mở `overlay.html` bằng Chrome không thấy bài | Đúng như thiết kế: chỉ khung chạy trong OBS mới nhận dữ liệu |

## Quyền riêng tư và giới hạn

- Mật khẩu OBS chỉ lưu trong tiện ích trên máy bạn, không đưa lên GitHub.
- Tiện ích chỉ chạy trên YouTube, YouTube Music, Spotify Web và trang cài đặt.
- YouTube và Spotify có thể đổi giao diện bất kỳ lúc nào, khi đó tiện ích cần cập nhật.
- Phát nhạc có bản quyền trên livestream có thể khiến video bị tắt tiếng hoặc kênh bị cảnh cáo.

## Người đóng góp

- **Nguyễn Bá Tú** ([@RTB11](https://github.com/RTB11)): chủ dự án, ý tưởng và thiết kế tính năng
- **Claude** (AI của Anthropic): hỗ trợ viết code
