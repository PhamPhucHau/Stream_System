Yêu Cầu Từ File Excel (Requirement Collect.xlsx)
Dựa trên nội dung các sheet trong file, tôi đã trích xuất các yêu cầu chức năng (features) và công nghệ (technologies). Các sheet khác như "Example", "Create Room", "Joint Room", "Other User" dường như trống hoặc không có dữ liệu cụ thể, ngoại trừ "Sheet7" có nội dung liên quan đến UI mic (có thể là ví dụ hoặc tính năng bổ sung).
Yêu Cầu Chức Năng (Từ Sheet "Features")

Hỗ trợ đăng nhập bằng Google (Login bằng Google).
Tạo phòng (Create room).
Tham gia phòng (Join room).
Quyền quản lý phòng: Cho phép mở mic, cho phép share màn hình, giới hạn số lượng người tham gia (Permissions on the room: allow mic, allow screen share, limit number of joiners).
Khung chat: Hỗ trợ chat text, upload hình ảnh (Chat frame: chat, upload images).
Chức năng chia sẻ trong phòng: Share audio, share screen.
Chức năng follow/unfollow người dùng khác (Follow or unfollow others).
Nếu người dùng là supporter: Cho phép bỏ follow từ người khác (If supporter, allow removing followers).

Yêu Cầu Công Nghệ (Từ Sheet "Công nghệ")

Frontend: Sử dụng React JS.
Streaming: Sử dụng Torrent Streaming (P2P).
Đăng nhập: Đăng nhập bằng Google, tự động lấy tên và logo từ Google.
Backend: Sử dụng Node JS + Mongo DB.

Yêu Cầu Bổ Sung (Từ Sheet "Sheet7" - Có thể là ví dụ về UI mic)

Cập nhật UI Magic Mic: Thêm chức năng auto-enable.
Thêm cài đặt cho Krisp (Noise Removal), AGC (Auto Gain Control / Auto Volume), và AEC (Echo Cancellation).
Thêm tùy chọn Keep Settings cho Karaoke Mic.
Gợi ý bật AEC và Karaoke Mic khi phát hiện karaoke trên YouTube.
Thêm phím tắt PC cho người dùng khiếm thị (keyboard icon ở góc dưới bên trái).

Yêu Cầu Từ Website https://www.free4talk.com/
Dựa trên nội dung trang web, đây là nền tảng trao đổi ngôn ngữ qua nhóm chat (tập trung vào voice chat nhóm, dù trang chủ nhấn mạnh "chat" nhưng ngụ ý bao gồm voice để "talk"). Các yêu cầu được trích xuất bao gồm chức năng người dùng, quy tắc, và cách hoạt động.
Yêu Cầu Chức Năng

Hỗ trợ cộng đồng luyện ngôn ngữ: Hỗ trợ nhiều ngôn ngữ như English, Hindi, Indonesian, Vietnamese, Arabic, Bengali, Urdu, Telugu, Tamil, French, Malayalam, Spanish, Uzbek, Afrikaans, Hebrew, Chinese, Burmese, Czech, Russian, Punjabi, Nepali, Kurdish, Norwegian, German.
Tạo và tham gia nhóm (group/room): Người dùng tạo nhóm mới, liệt kê nhóm theo ngôn ngữ, mức độ (Any Level, Beginner, Upper Intermediate, Advanced), và số lượng người tham gia hiện tại. Tham gia nhóm có slot trống (Empty Slot hoặc Join and talk now!).
Công cụ giao tiếp: Hỗ trợ chat nhóm (Join and chat now!), giao tiếp thời gian thực trong phòng. (Lưu ý: Trang web nhấn mạnh chat, nhưng nền tảng thực tế hỗ trợ voice chat nhóm cho luyện nói).
Tính năng xã hội: Theo dõi hoặc thêm bạn bè gián tiếp qua tương tác nhóm. Hiển thị trạng thái xác thực người dùng (UNVERIFIED).
Tìm kiếm và giao diện: Tìm kiếm nhóm, hiển thị "My Recent Groups" (nhóm gần đây).
Chi tiết nhóm: Bao gồm ngôn ngữ kết hợp (e.g., English + Hindi), mức độ, số lượng người tham gia, trạng thái (e.g., This group is full).
Quản lý và kiểm soát: Kick và block người dùng trong phòng. Admin thực thi quy tắc với hình phạt như ban (7-360 ngày cho vi phạm chủ đề, 365 ngày cho trolling).
Quy tắc cộng đồng: Cấm chủ đề nhạy cảm, từ ngữ xấu, xúc phạm, giả mạo, nội dung không phù hợp, trolling. Khuyến khích lịch sự. Admin không giải quyết xung đột cá nhân.

Yêu Cầu Người Dùng

Xác thực: Phải đăng nhập để tạo nhóm hoặc xem nhóm gần đây. Người dùng chưa xác thực được đánh dấu (UNVERIFIED).
Tham gia: Chỉ tham gia nhóm có slot trống; nhóm đầy không thể join.
Tuân thủ: Tuân thủ quy tắc để tránh ban. Sử dụng kick/block cho xung đột cá nhân.

Cách Hoạt Động Tổng Thể

Người dùng đăng nhập.
Tìm kiếm và duyệt nhóm theo ngôn ngữ/mức độ.
Tạo nhóm mới hoặc tham gia nhóm hiện có.
Tham gia chat nhóm thời gian thực.
Sử dụng công cụ quản lý như kick/block.
Admin giám sát và ban vi phạm ảnh hưởng đến nhiều người.

Giới Hạn và Quy Tắc

Giới hạn slot nhóm: Nhóm đầy không thể join.
Hạn chế nội dung: Cấm chủ đề nhạy cảm, từ ngữ xấu, xúc phạm, giả mạo, nội dung không phù hợp.
Hình phạt: Ban tạm thời hoặc vĩnh viễn cho vi phạm.
Xác thực: Người dùng chưa xác thực bị đánh dấu.

Khía Năng cho Trao Đổi Ngôn Ngữ

Hỗ trợ luyện ngôn ngữ qua chat nhóm đa ngôn ngữ.
Hỗ trợ các mức độ thành thạo và cặp ngôn ngữ.
Tương tác thời gian thực với slot người tham gia động.
Khuyến khích tương tác cộng đồng qua tạo/join nhóm và chia sẻ xã hội (tích hợp nhóm Facebook ngụ ý).

Yêu Cầu Từ GitHub Repo https://github.com/daoquangphuong/free4talk-streaming/tree/master
Repo này dường như là phần backend hoặc module streaming cho ứng dụng tương tự Free4Talk, nhưng nội dung mô tả hạn chế (không có README chi tiết hoặc project description đầy đủ). Nó tập trung vào streaming feature, chạy trên localhost. Các yêu cầu trích xuất chủ yếu từ cấu trúc và mô tả cơ bản:
Yêu Cầu Chức Năng

Streaming feature: Hỗ trợ streaming (có lẽ voice/video/audio) trong ứng dụng Free4Talk-like.
Server chạy trên localhost: Dùng để phát triển hoặc test streaming trong phòng chat.

Yêu Cầu Công Nghệ

Backend-focused: Repo tên "free4talk-streaming", ngụ ý phần streaming của Free4Talk.
Có thể liên quan đến P2P hoặc torrent streaming (dựa trên tên và ngữ cảnh từ file Excel, nhưng không được mô tả rõ trong repo).

Giới Hạn

Repo thiếu chi tiết: Không có user stories, APIs cụ thể, hoặc modules chi tiết về chat, room, hoặc tính năng khác. Có thể cần xem code nguồn để extract thêm, nhưng dựa trên browse, nó chỉ xác nhận là server cho streaming feature.

Tổng Hợp Gợi Ý Cho Chương Yêu Cầu Đề Tài
Để viết chương yêu cầu (Requirements Chapter) cho đồ án, bạn có thể phân loại thành:

Functional Requirements: Kết hợp từ tất cả nguồn, ví dụ: Đăng nhập Google, tạo/tham gia phòng, chat/share/follow, quản lý quyền, hỗ trợ đa ngôn ngữ, quy tắc cộng đồng.
Non-Functional Requirements: Giới hạn slot phòng, tuân thủ quy tắc, hiệu suất streaming P2P.
Technical Requirements: React JS (frontend), Node JS + Mongo DB (backend), Torrent Streaming (P2P).
Additional Features: Từ Sheet7, có thể thêm cải tiến mic như noise removal, echo cancellation cho voice chat.

Nếu cần mở rộng, bạn có thể thêm user stories như "As a user, I want to create a room so that I can invite others to practice language." Đảm bảo ứng dụng của bạn tập trung vào học tập (language exchange) để tránh vi phạm bản quyền. Nếu file/repo có cập nhật, hãy kiểm tra lại!