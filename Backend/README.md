# Free4Talk Backend

Backend API cho nền tảng trao đổi ngôn ngữ Free4Talk với kiến trúc P2P streaming.

## Kiến trúc

Backend được xây dựng theo **Clean Architecture** với các nguyên tắc:

- **Layered Architecture**: Domain → Application → Infrastructure
- **Design Patterns**: Repository, Service, DTO, Factory, Strategy, Observer
- **Memory Optimization**: Connection pooling, efficient queries, DTOs
- **Scalability**: Stateless design, async processing, WebSocket support

## Cấu trúc thư mục

```
src/main/java/com/free4talk/
├── domain/                    # Domain Layer (Core Business Logic)
│   ├── model/                # Domain Models
│   └── repository/            # Repository Interfaces
├── application/               # Application Layer (Use Cases)
│   ├── dto/                  # Data Transfer Objects
│   ├── mapper/                # MapStruct Mappers
│   └── service/               # Business Logic Services
├── infrastructure/            # Infrastructure Layer
│   ├── config/               # Configuration
│   ├── security/             # Security (JWT, OAuth)
│   ├── web/                  # Web Layer (Controllers)
│   └── websocket/            # WebSocket Handlers
└── Free4TalkApplication.java # Main Application
```

## Công nghệ

- **Framework**: Spring Boot 3.2.0
- **Language**: Java 17
- **Database**: MongoDB
- **Security**: JWT + Google OAuth
- **Real-time**: WebSocket (STOMP)
- **Build Tool**: Maven
- **Mapping**: MapStruct

## Design Patterns Sử Dụng

1. **Repository Pattern**: Data access abstraction
2. **Service Pattern**: Business logic encapsulation
3. **DTO Pattern**: Data transfer separation
4. **Factory Pattern**: Room creation
5. **Strategy Pattern**: OAuth providers
6. **Observer Pattern**: WebSocket events
7. **Filter Pattern**: JWT authentication

## Setup

### Prerequisites

- Java 17+
- Maven 3.8+
- MongoDB 4.4+

### Configuration

1. Tạo file `application.yml` hoặc set environment variables:

```yaml
spring:
  data:
    mongodb:
      uri: mongodb://localhost:27017/free4talk

jwt:
  secret: your-256-bit-secret-key-change-in-production-min-32-characters
  expiration: 86400000

app:
  cors:
    allowed-origins: http://localhost:3000
  file:
    upload-dir: ./uploads
```

2. Environment Variables:

```bash
export MONGODB_URI=mongodb://localhost:27017/free4talk
export JWT_SECRET=your-secret-key
export GOOGLE_CLIENT_ID=your-google-client-id
export GOOGLE_CLIENT_SECRET=your-google-client-secret
```

### Build & Run

```bash
# Build
mvn clean install

# Run
mvn spring-boot:run

# Or with Java
java -jar target/free4talk-backend-1.0.0.jar
```

## API Endpoints

### Authentication
- `POST /api/auth/google` - Google OAuth authentication
- `GET /api/auth/verify` - Verify JWT token

### Rooms
- `POST /api/rooms` - Create room
- `POST /api/rooms/{roomId}/join` - Join room
- `POST /api/rooms/{roomId}/leave` - Leave room
- `GET /api/rooms/{roomId}` - Get room details
- `GET /api/rooms` - List rooms
- `GET /api/rooms/search?q=...` - Search rooms
- `PUT /api/rooms/{roomId}` - Update room
- `POST /api/rooms/{roomId}/kick` - Kick user

### Chat
- `POST /api/chat/{roomId}/message` - Send text message
- `POST /api/chat/{roomId}/image` - Send image message
- `GET /api/chat/{roomId}/history` - Get message history

### Users
- `GET /api/users/{userId}` - Get user
- `GET /api/users/search?q=...` - Search users

### Follow
- `POST /api/users/{userId}/follow` - Follow user
- `POST /api/users/{userId}/unfollow` - Unfollow user
- `POST /api/users/{userId}/remove-follower` - Remove follower (supporter only)
- `GET /api/users/{userId}/followers` - Get followers
- `GET /api/users/{userId}/following` - Get following

### File Upload
- `POST /api/upload/image` - Upload image

## WebSocket Endpoints

### Chat
- `/app/chat.sendMessage` - Send chat message
- `/app/chat.sendImage` - Send image message
- `/topic/public` - Public chat channel

### Room
- `/app/room.join` - Join room
- `/app/room.leave` - Leave room
- `/topic/room` - Room events

### Streaming (P2P Signaling)
- `/app/stream.offer` - WebRTC offer
- `/app/stream.answer` - WebRTC answer
- `/app/stream.ice-candidate` - ICE candidate
- `/queue/stream.*` - Peer-to-peer messages

## Memory Optimization

1. **Connection Pooling**: MongoDB connection pooling
2. **DTO Pattern**: Avoid loading unnecessary data
3. **Pagination**: For large result sets
4. **Lazy Loading**: Where appropriate
5. **Index Optimization**: MongoDB indexes for fast queries
6. **Stateless Design**: JWT tokens, no server-side sessions

## Security

- **JWT Authentication**: Stateless token-based auth
- **Google OAuth**: Social login
- **CORS**: Configurable origins
- **Input Validation**: Jakarta Validation
- **SQL Injection Protection**: MongoDB parameterized queries

## Monitoring

- **Actuator**: Health checks, metrics
- **Logging**: Structured logging with SLF4J
- **Error Handling**: Global exception handler

## Production Checklist

- [ ] Set strong JWT secret
- [ ] Configure MongoDB replica set
- [ ] Set up Redis/RabbitMQ for WebSocket scaling
- [ ] Configure CDN for file uploads
- [ ] Set up monitoring (Prometheus, Grafana)
- [ ] Configure log aggregation
- [ ] Set up CI/CD pipeline
- [ ] Load testing
- [ ] Security audit

## Lưu ý Quan Trọng

1. **Stateless Design**: Không lưu session trên server
2. **Connection Pooling**: Tối ưu database connections
3. **Error Handling**: Centralized exception handling
4. **Validation**: Input validation ở tất cả endpoints
5. **Logging**: Structured logging cho debugging
6. **Memory Management**: Sử dụng DTOs, pagination, efficient queries

