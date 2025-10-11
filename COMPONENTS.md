# Components Documentation

## 📁 Cấu trúc Components

### Core Components

#### 1. **Sidebar.jsx**
Thanh điều hướng chính bên trái

**Props:**
- `chats`: Danh sách chat history
- `onNewChat`: Handler tạo chat mới
- `onSelectChat`: Handler chọn chat
- `onDeleteChat`: Handler xóa chat
- `onRenameChat`: Handler đổi tên chat
- `currentChatId`: ID của chat đang active
- `currentPage`: Trang hiện tại (chat/collections/groups/users)

**Features:**
- Collapsible sidebar
- Chat history với grouping theo ngày
- Navigation links
- User menu
- Search chat modal

---

#### 2. **ChatArea.jsx**
Khu vực chat chính

**Props:**
- `chatId`: ID của chat hiện tại
- `setChatId`: Setter cho chatId
- `chatHistory`: Lịch sử tin nhắn
- `setChatHistory`: Setter cho chat history
- `selectedCollection`: Collection được chọn
- `setSelectedCollection`: Setter cho collection
- `selectedFileNames`: Danh sách file IDs
- `setSelectedFileNames`: Setter cho file names
- `selectedModel`: Model AI được chọn
- `setSelectedModel`: Setter cho model
- `onChatCreated`: Callback khi tạo chat mới

**Features:**
- Model selector dropdown
- Text input với file attachment
- WebSocket streaming
- Collection selector
- Real-time message display

---

#### 3. **MessageList.jsx**
Hiển thị danh sách tin nhắn

**Props:**
- `messages`: Array các message objects
- `streamingAnswer`: Câu trả lời đang streaming
- `isThinking`: Boolean loading state

**Features:**
- User/AI message bubbles
- Copy message button
- Source documents display
- Streaming animation

---

### Collection Components

#### 4. **CollectionList.jsx**
Grid hiển thị collections

**Props:**
- `collections`: Array collections
- `activeTab`: Tab hiện tại (your/shared/community/all)
- `onRefetch`: Callback refresh data

**Features:**
- Grid layout
- Modal management
- CRUD operations

---

#### 5. **CollectionCard.jsx**
Card hiển thị collection

**Props:**
- `collection`: Collection object
- `activeTab`: Tab context
- `onShare`: Share handler
- `onDetails`: Details handler
- `onViewDocuments`: Documents handler
- `onRefetch`: Refresh handler

**Features:**
- Dropdown menu
- Context-aware actions
- Stats display
- Tags

---

#### 6. **CreateCollectionModal.jsx**
Modal tạo collection mới

**Features:**
- Form validation
- Tags input (comma separated)
- Public/Hidden toggles
- Error handling

---

#### 7. **CollectionDetailsModal.jsx**
Modal xem/sửa collection details

**Features:**
- Edit collection info
- Public/Hidden toggles
- Stats display
- Save/Cancel actions

---

#### 8. **ShareCollectionModal.jsx**
Modal chia sẻ collection

**Features:**
- Share với user hoặc group
- Role selection (viewer/editor)
- Group dropdown
- Email input

---

#### 9. **DocumentsModal.jsx**
Modal quản lý documents

**Features:**
- File upload
- Document list
- Download files
- Delete files
- Processing status

---

### Group Components

#### 10. **GroupList.jsx**
Grid hiển thị groups

Similar to CollectionList but for groups.

---

#### 11. **GroupCard.jsx**
Card hiển thị group

**Features:**
- Member count
- Public/Private badge
- Context menu
- Share modal inline

---

#### 12. **CreateGroupModal.jsx**
Modal tạo group

**Features:**
- Name & description
- Public/Hidden toggles
- Validation

---

#### 13. **GroupDetailsModal.jsx**
Modal group details

**Features:**
- Edit group info
- Member stats
- Timestamps

---

#### 14. **GroupMembersModal.jsx**
Modal quản lý members

**Features:**
- Member list
- Remove member
- Name & email display

---

### User Components

#### 15. **UserList.jsx**
Table hiển thị users (Admin only)

**Features:**
- Table layout
- Inline role editing
- Pagination
- Search filters
- Active status badges

---

### Utility Components

#### 16. **ModelSelector.jsx**
Dropdown chọn AI model

**Props:**
- `selectedModel`: Model hiện tại
- `setSelectedModel`: Setter

**Models:**
- gpt-3.5-turbo
- gpt-4
- gpt-4-turbo
- claude-3-opus
- claude-3-sonnet

---

#### 17. **CollectionSelector.jsx**
Modal chọn collection cho chat

**Features:**
- Search collections
- Display shared collections
- Select action

---

#### 18. **SearchChatModal.jsx**
Modal tìm kiếm chat

**Features:**
- Real-time search
- Click to open chat
- Timestamps

---

#### 19. **UserMenu.jsx**
Menu người dùng

**Features:**
- User avatar
- Settings button
- Logout button
- Role display

---

#### 20. **SettingsModal.jsx**
Modal settings người dùng

**Tabs:**
1. **Profile**: Edit name, email
2. **Password**: Change password

**Features:**
- Tab navigation
- Form validation
- Success/Error messages

---

## 🎨 Component Patterns

### 1. Modal Pattern
```jsx
{showModal && (
  <Modal onClose={() => setShowModal(false)}>
    {/* Content */}
  </Modal>
)}
```

### 2. Card Pattern
```jsx
<div className="bg-gpt-dark-light rounded-lg p-6 border border-gray-700">
  {/* Content */}
</div>
```

### 3. Form Pattern
```jsx
<form onSubmit={handleSubmit} className="space-y-4">
  {/* Inputs */}
  <button type="submit">Submit</button>
</form>
```

### 4. Loading State
```jsx
{isLoading ? (
  <div>Loading...</div>
) : (
  <Content />
)}
```

### 5. Error Handling
```jsx
{error && (
  <div className="bg-red-500/10 border border-red-500 text-red-500">
    {error}
  </div>
)}
```

---

## 🔧 Styling Guidelines

### Colors
- Background: `bg-gpt-dark-main`, `bg-gpt-dark-light`, `bg-gpt-dark-sidebar`
- Text: `text-white`, `text-gpt-gray`, `text-gpt-white`
- Borders: `border-gray-700`, `border-gray-600`
- Accents: `bg-blue-600`, `text-blue-400`

### Spacing
- Padding: `p-4`, `p-6`, `px-4 py-2`
- Margin: `mb-4`, `mt-6`, `space-y-4`
- Gap: `gap-2`, `gap-4`, `gap-6`

### Typography
- Headers: `text-xl font-bold`, `text-2xl font-bold`
- Body: `text-sm`, `text-base`
- Small: `text-xs`

### Buttons
```jsx
className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
```

### Inputs
```jsx
className="w-full px-4 py-2 bg-gpt-dark-main border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500"
```

---

## 📱 Responsive Guidelines

- Desktop-first approach
- Use `md:`, `lg:` breakpoints
- Mobile: Stack layouts
- Tablet: 2 columns
- Desktop: 3+ columns

---

## ♿ Accessibility

- Semantic HTML
- ARIA labels where needed
- Keyboard navigation
- Focus states
- Alt text for images

---

## 🧪 Testing Components

### Unit Tests
```jsx
describe('Component', () => {
  it('renders correctly', () => {
    // Test
  })
})
```

### Integration Tests
- Test user flows
- Test API interactions
- Test state management

---

## 🎯 Best Practices

1. **Single Responsibility**: Mỗi component một nhiệm vụ
2. **Reusability**: Tái sử dụng components
3. **Prop Types**: Document props clearly
4. **Error Boundaries**: Wrap components
5. **Loading States**: Always show feedback
6. **Accessibility**: Follow WCAG guidelines
7. **Performance**: Lazy loading, memoization
8. **Code Splitting**: Dynamic imports

---

## 📚 Dependencies

- **React Router**: Navigation
- **TanStack Query**: Data fetching & caching
- **Axios**: HTTP client
- **Tailwind CSS**: Styling
- **WebSocket**: Real-time chat
