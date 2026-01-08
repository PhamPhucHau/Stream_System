# Free4Talk Frontend

Frontend application cho nền tảng trao đổi ngôn ngữ Free4Talk với kiến trúc P2P streaming.

## Kiến trúc

Frontend được xây dựng theo kiến trúc clean architecture với các nguyên tắc:

- **UI ≠ Streaming logic**: React chỉ quản lý state & UI
- **Media/P2P chạy ngoài React lifecycle**: Streaming Core là SDK độc lập
- **Re-render không ảnh hưởng stream**: Sử dụng useRef cho media streams
- **Stateless tối đa**: State management với Zustand

## Cấu trúc thư mục

```
src/
├── app/                    # App bootstrap
│   ├── App.tsx
│   ├── providers/          # Global providers
│   └── router.tsx
├── modules/                # Domain-driven modules
│   ├── auth/
│   ├── room/
│   ├── streaming/
│   ├── user/
│   ├── settings/
│   └── chat/
├── streaming-core/         # Streaming SDK (độc lập React)
│   ├── peer-manager.ts
│   ├── torrent-engine.ts
│   ├── webrtc-engine.ts
│   └── audio-engine.ts
├── services/               # API / signaling
│   ├── api.ts
│   ├── socket.ts
│   ├── metrics.ts
│   └── logger.ts
├── store/                  # State management (Zustand)
│   ├── room.store.ts
│   ├── user.store.ts
│   └── ui.store.ts
├── components/             # UI components
│   ├── common/
│   ├── layout/
│   └── feedback/
├── hooks/                  # Custom hooks
├── utils/
└── types/
```

## Công nghệ

- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **State Management**: Zustand
- **Routing**: React Router v6
- **Streaming**: WebTorrent + WebRTC
- **UI**: Headless UI

## Setup

```bash
# Install dependencies
npm install

# Development
npm run dev

# Build
npm run build

# Preview
npm run preview
```

## Environment Variables

Tạo file `.env`:

```
VITE_API_URL=http://localhost:3001/api
VITE_SOCKET_URL=http://localhost:3001

# Mock authentication (for development when backend is not available)
VITE_MOCK_AUTH=true

# Google OAuth (for production)
VITE_GOOGLE_CLIENT_ID=your-google-client-id
```

### Development Mode

Khi `VITE_MOCK_AUTH=true` hoặc backend không chạy, ứng dụng sẽ tự động sử dụng mock authentication để bạn có thể phát triển frontend mà không cần backend.

### Production Setup

Để setup Google OAuth thực sự:

1. Tạo Google OAuth Client ID tại [Google Cloud Console](https://console.cloud.google.com/)
2. Thêm `VITE_GOOGLE_CLIENT_ID` vào `.env`
3. Backend cần implement endpoint `/auth/google` để xử lý OAuth callback
4. Set `VITE_MOCK_AUTH=false` hoặc không set để sử dụng real authentication

## Tính năng chính

- ✅ Đăng nhập Google
- ✅ Tạo/tham gia phòng
- ✅ Chat text + upload ảnh
- ✅ Share audio/screen
- ✅ Follow/unfollow users
- ✅ Quản lý quyền phòng
- ✅ Magic Mic với audio processing
- ✅ P2P streaming với WebTorrent

## Lưu ý quan trọng

1. **Streaming Core không phụ thuộc React**: Có thể publish thành SDK riêng
2. **Media streams không được store**: Chỉ dùng useRef
3. **Re-render được tối ưu**: Memo hóa components, debounce/throttle UI updates
4. **Error handling**: Error Boundary + Logger service
5. **Performance**: Code splitting, lazy loading, virtualization

