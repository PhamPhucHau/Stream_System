# Google OAuth Implementation - Flow Chuẩn

## ✅ ĐÃ IMPLEMENT

### Frontend (React)

1. **Google Identity Services Script** (`index.html`)
   - ✅ Thêm `<script src="https://accounts.google.com/gsi/client" async defer></script>`
   - ✅ Update CSP để allow Google scripts

2. **Google Auth Helper** (`src/utils/google-auth.ts`)
   - ✅ Wrapper cho Google Identity Services API
   - ✅ Initialize Google Sign-In
   - ✅ Render Google button
   - ✅ Handle credential callback

3. **LoginPage Component** (`src/modules/auth/pages/LoginPage.tsx`)
   - ✅ Initialize Google Identity Services
   - ✅ Render Google Sign-In button
   - ✅ Handle Google credential response
   - ✅ Gửi ID Token lên backend

4. **AuthService** (`src/modules/auth/auth.service.ts`)
   - ✅ `loginWithGoogle(idToken)` - Nhận Google ID Token và gửi lên backend

### Backend (Spring Boot)

1. **GoogleTokenVerifier** (`infrastructure/security/GoogleTokenVerifier.java`)
   - ✅ Verify Google ID Token với Google public keys
   - ✅ Validate issuer, audience, expiration
   - ✅ Extract user info từ verified token

2. **AuthService** (`application/service/AuthService.java`)
   - ✅ `authenticateWithGoogle(idToken)` - Verify token và tạo JWT hệ thống

3. **AuthController** (`infrastructure/web/controller/AuthController.java`)
   - ✅ Nhận `idToken` từ request body
   - ✅ Gọi AuthService để verify và authenticate

## 🔄 Flow Hoàn Chỉnh

```
┌─────────────────────────────────────────────────────────────┐
│ PHASE 1: USER LOGIN VỚI GOOGLE (FRONTEND)                   │
└─────────────────────────────────────────────────────────────┘

Step 1: User click "Login with Google"
  → LoginPage.tsx: handleGoogleLogin()
    → Google Identity Services popup hiện ra

Step 2: User chọn Google account
  → Google xác thực (email, password, 2FA)
  → Google trả về ID Token (JWT)

Step 3: Google callback
  → LoginPage: handleGoogleCredential(idToken)
    → authService.loginWithGoogle(idToken)

Step 4: Frontend gửi ID Token lên Backend
  → POST /api/auth/google
  → Body: { "idToken": "eyJhbGciOiJSUzI1NiIs..." }

┌─────────────────────────────────────────────────────────────┐
│ PHASE 2: BACKEND XÁC THỰC GOOGLE TOKEN                      │
└─────────────────────────────────────────────────────────────┘

Step 5: Backend verify ID Token với Google
  → AuthController.authenticateWithGoogle()
    → AuthService.authenticateWithGoogle(idToken)
      → GoogleTokenVerifier.extractUserInfo(idToken)
        → TokenVerifier.verify() với Google public keys
        → Validate: iss, aud, exp
        → Extract: sub, email, name, picture

Step 6: Backend tạo/find user trong database
  → UserRepository.findByGoogleId(googleId)
  → Nếu chưa có → createUserFromGoogle()
  → Update user info nếu thay đổi

Step 7: Backend tạo JWT của hệ thống
  → JwtTokenProvider.generateToken(userId, email)
  → JWT này dùng cho authentication nội bộ

Step 8: Backend trả response
  → {
      "success": true,
      "data": {
        "token": "jwt-token-of-your-system",
        "user": { ... }
      }
    }

┌─────────────────────────────────────────────────────────────┐
│ PHASE 3: FRONTEND LƯU SESSION                               │
└─────────────────────────────────────────────────────────────┘

Step 9: Frontend lưu token và user
  → apiService.setAuthToken(token) → localStorage
  → useUserStore.setUser(user) → Zustand store

Step 10: Redirect và access protected routes
  → window.location.href = '/'
  → AuthGuard checks isAuthenticated → ✅ Allow
```

## 🔑 Key Points

### Security
- ✅ **Frontend KHÔNG verify token** - Chỉ là "người chuyển token"
- ✅ **Backend verify với Google public keys** - Đảm bảo token authentic
- ✅ **Backend validate claims** - iss, aud, exp
- ✅ **JWT hệ thống riêng** - Không dùng Google token cho auth nội bộ

### Flow Compliance
- ✅ **Google Identity Services** - Dùng official Google SDK
- ✅ **ID Token từ Google** - JWT được Google ký
- ✅ **Backend verification** - Verify với Google public keys
- ✅ **System JWT** - Tạo JWT riêng sau khi verify

## 📋 Configuration

### Frontend (.env)
```env
VITE_GOOGLE_CLIENT_ID=your-google-client-id.apps.googleusercontent.com
```

### Backend (application.yml)
```yaml
spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: ${GOOGLE_CLIENT_ID:}
```

## 🧪 Testing

1. **Setup Google OAuth:**
   - Tạo project trên Google Cloud Console
   - Enable Google+ API
   - Tạo OAuth 2.0 credentials
   - Add authorized JavaScript origins: `http://localhost:3000`
   - Add authorized redirect URIs: `http://localhost:3000`

2. **Test Flow:**
   - Start backend: `mvn spring-boot:run`
   - Start frontend: `npm run dev`
   - Click "Login with Google"
   - Select Google account
   - Verify token được verify và user được tạo

## ⚠️ Notes

- Google ID Token có expiration (~1 giờ)
- Backend phải có internet để verify với Google public keys
- Google Client ID phải match giữa frontend và backend
- Token verification cache có thể được implement để optimize

