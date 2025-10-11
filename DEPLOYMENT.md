# Hướng dẫn Deployment

## 📦 Build cho Production

### 1. Chuẩn bị

Đảm bảo tất cả dependencies đã được cài đặt:
```bash
npm install
```

### 2. Cấu hình Environment

Tạo file `.env.production`:
```bash
VITE_API_BASE_URL=https://your-api-domain.com/api/v1
VITE_WS_BASE_URL=wss://your-api-domain.com/api/v1
```

### 3. Build

```bash
npm run build
```

Build sẽ được tạo trong thư mục `dist/`

### 4. Preview Build

Để test build locally:
```bash
npm run preview
```

## 🚀 Deploy Options

### Option 1: Vercel

1. Push code lên GitHub
2. Import project vào Vercel
3. Cấu hình environment variables
4. Deploy

### Option 2: Netlify

1. Push code lên GitHub
2. Import project vào Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Cấu hình environment variables

### Option 3: Nginx

1. Build project: `npm run build`
2. Copy thư mục `dist/` lên server
3. Cấu hình Nginx:

```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Proxy API requests
    location /api {
        proxy_pass http://your-backend:8050;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### Option 4: Docker

Tạo `Dockerfile`:

```dockerfile
FROM node:18-alpine as build

WORKDIR /app
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Build và run:
```bash
docker build -t chatbot-frontend .
docker run -p 80:80 chatbot-frontend
```

## 🔧 Environment Variables

### Development
- `VITE_API_BASE_URL`: URL của backend API (default: http://127.0.0.1:8050/api/v1)
- `VITE_WS_BASE_URL`: WebSocket URL (default: ws://127.0.0.1:8050/api/v1)

### Production
- Sử dụng HTTPS/WSS cho production
- Cấu hình CORS trên backend
- Enable rate limiting
- Setup CDN cho static assets

## ⚡ Performance Optimization

### Code Splitting
Vite tự động split code theo routes

### Asset Optimization
- Images: Sử dụng WebP format
- Fonts: Preload critical fonts
- CSS: PurgeCSS đã được cấu hình với Tailwind

### Caching
Cấu hình cache headers trong Nginx/Apache:
```nginx
location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
    expires 1y;
    add_header Cache-Control "public, immutable";
}
```

## 🔐 Security

### Headers

Thêm security headers trong Nginx:
```nginx
add_header X-Frame-Options "SAMEORIGIN" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header Referrer-Policy "no-referrer-when-downgrade" always;
```

### HTTPS

Luôn sử dụng HTTPS cho production:
```bash
# Using Let's Encrypt
sudo certbot --nginx -d your-domain.com
```

## 📊 Monitoring

### Error Tracking
Tích hợp Sentry:
```bash
npm install @sentry/react
```

### Analytics
Tích hợp Google Analytics hoặc Plausible

## 🔄 CI/CD

### GitHub Actions Example

`.github/workflows/deploy.yml`:
```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-node@v2
        with:
          node-version: '18'
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

## 🐛 Troubleshooting

### Build Errors
- Xóa `node_modules` và `package-lock.json`, cài lại
- Kiểm tra Node.js version (>= 18.16.0)

### Runtime Errors
- Kiểm tra API URL trong environment variables
- Kiểm tra CORS settings trên backend
- Xem browser console logs

### Performance Issues
- Enable Gzip compression
- Use CDN cho static assets
- Optimize images
- Enable HTTP/2

## 📝 Checklist

- [ ] Update API URLs
- [ ] Set environment variables
- [ ] Test build locally
- [ ] Configure security headers
- [ ] Setup SSL certificate
- [ ] Configure monitoring
- [ ] Test all features
- [ ] Performance audit
- [ ] SEO optimization
- [ ] Cross-browser testing
