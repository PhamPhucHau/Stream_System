# Frontend-Backend API Comparison Report

## ✅ Đã Đồng Bộ

### 1. Authentication
| Frontend | Backend | Status |
|----------|---------|--------|
| `POST /auth/google` | `POST /api/auth/google` | ✅ Match |
| `GET /auth/verify` | `GET /api/auth/verify` | ✅ Match |
| `POST /auth/logout` | ❌ Not implemented | ⚠️ Missing |
| `POST /auth/refresh` | ❌ Not implemented | ⚠️ Missing |

### 2. Rooms
| Frontend | Backend | Status |
|----------|---------|--------|
| `POST /rooms` | `POST /api/rooms` | ✅ Match |
| `POST /rooms/{id}/join` | `POST /api/rooms/{id}/join` | ✅ Match |
| `POST /rooms/{id}/leave` | `POST /api/rooms/{id}/leave` | ✅ Match |
| `GET /rooms/{id}` | `GET /api/rooms/{id}` | ✅ Match |
| `GET /rooms` | `GET /api/rooms` | ✅ Match |
| `GET /rooms?search=...` | `GET /api/rooms/search?q=...` | ⚠️ Different param name |
| `PUT /rooms/{id}` | `PUT /api/rooms/{id}` | ✅ Match |
| `POST /rooms/{id}/kick` | `POST /api/rooms/{id}/kick` | ✅ Match |
| `POST /rooms/{id}/block` | ❌ Not implemented | ⚠️ Missing |

### 3. Chat
| Frontend | Backend | Status |
|----------|---------|--------|
| `POST /chat/{roomId}/message` | `POST /api/chat/{roomId}/message` | ✅ Match |
| `POST /chat/{roomId}/image` | `POST /api/chat/{roomId}/image` | ✅ Match |
| `GET /chat/{roomId}/history` | `GET /api/chat/{roomId}/history` | ✅ Match |
| WebSocket: `chat:message` | WebSocket: `/app/chat.sendMessage` | ⚠️ Different protocol |
| WebSocket: `chat:image` | WebSocket: `/app/chat.sendImage` | ⚠️ Different protocol |

### 4. Users
| Frontend | Backend | Status |
|----------|---------|--------|
| `GET /users/{id}` | `GET /api/users/{id}` | ✅ Match |
| `GET /users/search?q=...` | `GET /api/users/search?q=...` | ✅ Match |
| `PUT /users/me` | ❌ Not implemented | ⚠️ Missing |

### 5. Follow
| Frontend | Backend | Status |
|----------|---------|--------|
| `POST /users/{id}/follow` | `POST /api/users/{id}/follow` | ✅ Match |
| `POST /users/{id}/unfollow` | `POST /api/users/{id}/unfollow` | ✅ Match |
| `POST /users/{id}/remove-follower` | `POST /api/users/{id}/remove-follower` | ✅ Match |
| `GET /users/{id}/followers` | `GET /api/users/{id}/followers` | ✅ Match |
| `GET /users/{id}/following` | `GET /api/users/{id}/following` | ✅ Match |

### 6. File Upload
| Frontend | Backend | Status |
|----------|---------|--------|
| `POST /upload/image` | `POST /api/upload/image` | ✅ Match |

## ⚠️ Vấn Đề Cần Sửa

### 1. Auth Service - Response Format Mismatch
**Vấn đề**: Backend trả về `{success: true, token: "...", user: {...}}` nhưng frontend expect `{success: true, data: {...}}`

**Backend** (`AuthController.java:28`):
```java
Map<String, Object> response = authService.authenticateWithGoogle(googleUserInfo);
return ResponseEntity.ok(response); // Returns {success, token, user}
```

**Frontend** (`auth.service.ts:36-42`):
```typescript
const response = await apiService.post<User>('/auth/google');
if (response.success && response.data) { // Expects response.data
```

**Giải pháp**: Cần sửa backend để trả về format nhất quán hoặc sửa frontend để parse đúng.

### 2. Room Search - Parameter Name Mismatch
**Vấn đề**: Frontend dùng `search` nhưng backend dùng `q`

**Frontend** (`room.service.ts:59`):
```typescript
async listRooms(params?: { search?: string })
```

**Backend** (`RoomController.java:97`):
```java
@GetMapping("/search")
public ResponseEntity<Map<String, Object>> searchRooms(@RequestParam String q)
```

### 3. Missing Endpoints
- `POST /auth/logout` - Frontend có nhưng backend chưa có
- `POST /auth/refresh` - Frontend có nhưng backend chưa có
- `POST /rooms/{id}/block` - Frontend có nhưng backend chưa có
- `PUT /users/me` - Frontend có nhưng backend chưa có

### 4. WebSocket Protocol Mismatch
**Vấn đề**: Frontend dùng Socket.IO events nhưng backend dùng STOMP

**Frontend** (`chat.service.ts:19`):
```typescript
socketService.emit('chat:message', {...});
```

**Backend** (`WebSocketChatController.java:29`):
```java
@MessageMapping("/chat.sendMessage")
```

### 5. Auth Response Token Handling
**Vấn đề**: Backend trả token trong response nhưng frontend không lấy

**Backend** (`AuthService.java:47`):
```java
return Map.of("success", true, "token", token, "user", userDTO);
```

**Frontend** (`auth.service.ts:40`):
```typescript
apiService.setAuthToken('mock-token'); // Hardcoded, không lấy từ response
```

## 📋 Recommendations

1. **Sửa Auth Response Format**: Backend nên trả về `{success: true, data: {token, user}}` hoặc frontend parse đúng format hiện tại
2. **Thêm Missing Endpoints**: Implement logout, refresh token, block user, update profile
3. **Fix Room Search**: Thống nhất parameter name (`q` hoặc `search`)
4. **WebSocket Integration**: Cần quyết định dùng Socket.IO hay STOMP và đồng bộ cả hai phía
5. **Token Handling**: Frontend cần lấy token từ response thay vì hardcode

