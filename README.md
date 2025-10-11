# AI Chatbot Frontend

Giao diện người dùng cho ứng dụng AI Chatbot được xây dựng với React, Vite, và Tailwind CSS.

## 🚀 Tính năng

- **Chat với AI**: Trò chuyện với các mô hình AI (GPT-3.5, GPT-4, Claude, v.v.)
- **Quản lý tài liệu**: Upload, tổ chức tài liệu thành collections
- **RAG (Retrieval-Augmented Generation)**: Chat dựa trên tài liệu của bạn
- **Quản lý nhóm**: Tạo nhóm và chia sẻ tài liệu
- **Phân quyền**: Admin, Creator, User roles
- **Real-time Chat**: WebSocket streaming cho câu trả lời

## 📋 Yêu cầu

- Node.js >= 18.16.0 (hoặc có thể nâng cấp lên >= 20.19.0 để tránh warnings)
- npm >= 9.0.0

## 🛠️ Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Cấu hình API endpoint:
Mở file `src/services/api.js` và cập nhật `API_BASE_URL` nếu cần:
```javascript
const API_BASE_URL = 'http://127.0.0.1:8050/api/v1'
```

3. Chạy development server:
```bash
npm run dev
```

Ứng dụng sẽ chạy tại `http://localhost:3000`

## 📦 Build Production

```bash
npm run build
```

Build sẽ được tạo trong thư mục `dist/`

## 🎨 Cấu trúc project

```
src/
├── components/          # React components
│   ├── ChatArea.jsx    # Khu vực chat chính
│   ├── Sidebar.jsx     # Thanh điều hướng
│   ├── MessageList.jsx # Danh sách tin nhắn
│   ├── Collection*.jsx # Components cho Collections
│   ├── Group*.jsx      # Components cho Groups
│   └── User*.jsx       # Components cho Users
├── contexts/           # React contexts
│   └── AuthContext.jsx # Authentication context
├── pages/              # Page components
│   ├── HomePage.jsx    # Trang chủ
│   ├── AuthPage.jsx    # Đăng nhập/Đăng ký
│   ├── ChatPage.jsx    # Trang chat
│   ├── CollectionsPage.jsx
│   ├── GroupsPage.jsx
│   └── UsersPage.jsx
├── services/           # API services
│   └── api.js          # API client & endpoints
├── App.jsx             # Main app component
├── main.jsx            # Entry point
└── index.css           # Global styles
```

## 🔑 Tính năng chính

### 1. Authentication
- Đăng ký tài khoản mới
- Đăng nhập với email/username
- Tự động refresh token
- Logout

### 2. Chat
- Tạo cuộc hội thoại mới
- Chọn model AI
- Streaming real-time responses
- Chọn collection để chat với tài liệu
- Lưu lịch sử chat
- Tìm kiếm chat cũ
- Đổi tên và xóa chat

### 3. Collections
- Tạo collection mới
- Upload tài liệu (PDF, DOC, DOCX, TXT)
- Chia sẻ với user hoặc group
- Quản lý quyền (viewer/editor)
- Public/Private collections
- Download và xóa tài liệu

### 4. Groups
- Tạo nhóm mới
- Thêm/xóa thành viên
- Chia sẻ collections với nhóm
- Public/Private groups

### 5. User Management (Admin only)
- Xem danh sách users
- Gán roles (user/creator/admin)
- Tìm kiếm users

## 🎨 Theme & Styling

Ứng dụng sử dụng Tailwind CSS với theme tùy chỉnh giống ChatGPT:

- **Dark theme**: Tối ưu cho việc sử dụng lâu dài
- **Custom colors**:
  - `gpt-dark-main`: #343541 (màu nền chính)
  - `gpt-dark-sidebar`: #202123 (sidebar)
  - `gpt-dark-light`: #40414F (components)
  - `gpt-gray`: #8E8EA0 (text phụ)
  - `gpt-white`: #ECECF1 (text chính)

## 📱 Responsive Design

- Desktop-first design
- Responsive cho tablet và mobile
- Collapsible sidebar
- Touch-friendly UI

## 🔧 API Integration

Tất cả API endpoints được quản lý trong `src/services/api.js`:

- **Auth**: Login, Register, Logout, Reset Password
- **Users**: Profile, Update, Admin Management
- **Groups**: CRUD operations, Members
- **Collections**: CRUD operations, Sharing
- **Documents**: Upload, Download, Delete
- **Chat**: WebSocket streaming, History

## 🚨 Xử lý lỗi

- Auto token refresh khi hết hạn
- Error boundaries
- User-friendly error messages
- Loading states

## 📝 Scripts

- `npm run dev` - Chạy development server
- `npm run build` - Build production
- `npm run preview` - Preview production build
- `npm run lint` - Chạy ESLint

## 🌐 Browser Support

- Chrome/Edge (khuyến nghị)
- Firefox
- Safari

---

**Note**: Đảm bảo backend API đang chạy tại `http://127.0.0.1:8050` trước khi sử dụng frontend.
