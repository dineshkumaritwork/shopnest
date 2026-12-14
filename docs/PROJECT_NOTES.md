> These are the original project notes from [alexmerex/EcommerceProject](https://github.com/alexmerex/EcommerceProject), kept for reference with the app renamed.

<div align="center">

<img src="../docs/assets/hero-banner.jpg" alt="ShopNest Hero Banner" width="100%" />

<br />

# ShopNest — Full-Stack Mobile & Web Storefront

**Ứng dụng thương mại điện tử đa nền tảng (iOS • Android • Web) xây dựng với React Native (Expo), TypeScript, Redux Toolkit và Node.js / Express / MongoDB.**

[![CI](https://github.com/YOUR-GITHUB-USERNAME/shopnest/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR-GITHUB-USERNAME/shopnest/actions/workflows/ci.yml)
![Expo SDK 52](https://img.shields.io/badge/Expo-SDK_52-000020?logo=expo&logoColor=white)
![React Native](https://img.shields.io/badge/React_Native-0.76-61DAFB?logo=react&logoColor=0F172A)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3_Strict-3178C6?logo=typescript&logoColor=white)
![Redux Toolkit](https://img.shields.io/badge/Redux_Toolkit-2.6-764ABC?logo=redux&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.21-0F172A?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?logo=mongodb&logoColor=white)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981.svg)](../LICENSE)

[Tính năng nổi bật](#-tính-năng-nổi-bật) •
[Giao diện thực tế](#-giao-diện-thực-tế-screenshots) •
[Kiến trúc hệ thống](#-kiến-trúc-hệ-thống) •
[Khởi chạy nhanh](#-khởi-chạy-nhanh-zero-config) •
[Tài liệu REST API](#-tài-liệu-rest-api) •
[Kiểm thử & CI](#-kiểm-thử--chất-lượng-mã-nguồn)

</div>

---

## 🌟 Tổng quan

**ShopNest** là giải pháp thương mại điện tử full-stack hoàn chỉnh bao gồm:

- **Ứng dụng Khách hàng Đa nền tảng (`/` root)**: Viết bằng **React Native + Expo SDK 52 + TypeScript (`strict: true`)**, hỗ trợ chạy đồng nhất trên **iOS**, **Android** và **Trình duyệt Web** với hiệu ứng chuyển động mượt mà từ Reanimated 3 & Lottie, quản lý trạng thái bền vững qua **Redux Toolkit + Redux Persist**.
- **Hệ thống Backend RESTful API (`/apiMongoDB`)**: Xây dựng trên **Node.js + Express + Mongoose 8 + TypeScript**, xác thực bảo mật bằng **bcrypt + JWT**, kiểm tra dữ liệu đầu vào qua `express-validator`, quản lý tồn kho nguyên tử (atomic stock deduction) và tích hợp chế độ **Zero-Config In-Memory MongoDB** tự động khởi tạo dữ liệu mẫu khi phát triển.

---

## ✨ Tính năng nổi bật

| Phân hệ | Chi tiết tính năng |
| :--- | :--- |
| 🛍️ **Khám phá & Mua sắm** | Banner quảng bá tự động căn chỉnh khung hình, lọc danh mục tức thì, mục **Sản phẩm nổi bật**, sắp xếp theo *Mới nhất / Phổ biến / Giá tăng-giảm*, kéo để làm mới (Pull-to-Refresh). |
| 🔍 **Tìm kiếm Thông minh** | Thanh tìm kiếm trực tiếp có **debounce (250ms)**, hiển thị ảnh thu nhỏ & giá ngay trên dropdown, xử lý an toàn ký tự đặc biệt chống lỗi Regex/ReDoS. |
| ❤️ **Giỏ hàng & Yêu thích** | Lưu trữ bền vững qua `AsyncStorage`, tự động giới hạn số lượng theo tồn kho thực tế, huy hiệu đếm sản phẩm thời gian thực trên thanh điều hướng, danh sách Yêu thích (Wishlist). |
| 🔐 **Xác thực & Bảo mật** | Đăng ký / Đăng nhập mã hóa mật khẩu bằng **bcrypt (10 rounds)**, cấp phát **JWT Bearer Token**, ẩn thông tin nhạy cảm trong JSON trả về, hỗ trợ nút điền nhanh **Tài khoản Demo**. |
| 📦 **Thanh toán & Đơn hàng** | Tự động điền sổ địa chỉ giao nhận, hỗ trợ 3 phương thức thanh toán (*Ví điện tử MoMo/ZaloPay, Thẻ ngân hàng, COD*), trừ tồn kho nguyên tử trên server, xuất biên lai mã đơn `ORD-...`, xem lịch sử và **Hủy đơn hoàn kho tự động**. |
| ⚡ **Zero-Config Dev Mode** | Không bắt buộc cài sẵn MongoDB cục bộ — nếu chưa cấu hình `MONGO_URI`, backend tự động khởi chạy `MongoMemoryServer` kèm 4 danh mục, 6 sản phẩm mẫu và tài khoản Demo sẵn sàng trải nghiệm ngay. |

---

## 📸 Giao diện thực tế (Screenshots)

<table>
  <tr>
    <td width="50%" align="center">
      <b>Trang chủ & Danh mục sản phẩm</b><br />
      <img src="../docs/assets/storefront-home.png" alt="Storefront Home" width="100%" />
    </td>
    <td width="50%" align="center">
      <b>Chi tiết sản phẩm & Đa ảnh</b><br />
      <img src="../docs/assets/product-details.png" alt="Product Details" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>Đăng nhập & Tài khoản Demo 1 chạm</b><br />
      <img src="../docs/assets/auth-login.png" alt="Login Screen" width="100%" />
    </td>
    <td width="50%" align="center">
      <b>Xác nhận Địa chỉ & Phương thức Thanh toán</b><br />
      <img src="../docs/assets/checkout-payment.png" alt="Checkout Payment" width="100%" />
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>Biên lai Đặt hàng Thành công</b><br />
      <img src="../docs/assets/order-receipt.png" alt="Order Receipt" width="100%" />
    </td>
    <td width="50%" align="center">
      <b>Hồ sơ, Sổ địa chỉ, Yêu thích & Lịch sử đơn</b><br />
      <img src="../docs/assets/profile-orders.png" alt="Profile and Order History" width="100%" />
    </td>
  </tr>
</table>

---

## 🏗️ Kiến trúc hệ thống

```mermaid
flowchart LR
    subgraph Client["Frontend (Expo SDK 52 • iOS / Android / Web)"]
        UI["Screens & Components<br/>(Reanimated 3 + Paper)"]
        Nav["React Navigation v7<br/>(Native Stack + Bottom Tabs)"]
        Redux["Redux Toolkit + Persist<br/>(Cart & Wishlist Slices)"]
        AuthCtx["UserContext<br/>(Session & JWT Hydration)"]
        ApiCfg["Dynamic Host Resolver<br/>(src/config/api.ts)"]
        UI --> Nav
        UI --> Redux
        UI --> AuthCtx
        UI --> ApiCfg
    end

    subgraph Server["Backend REST API (apiMongoDB • Express + TypeScript)"]
        Routes["Express Routers<br/>(/category, /product, /user, /order)"]
        MW["Security Middlewares<br/>(CORS • JWT • Multer • Validator)"]
        Ctrl["Controllers & Stock Engine"]
        Models["Mongoose 8 Schemas"]
        Routes --> MW --> Ctrl --> Models
    end

    subgraph Data["Database Layer"]
        Atlas[("MongoDB Atlas / Local")]
        MemDB[("Zero-Config In-Memory DB<br/>+ Auto Demo Seeder")]
    end

    ApiCfg <-->|"HTTP / JSON + Static Assets"| Routes
    Models <-->|"MONGO_URI set"| Atlas
    Models <-->|"Default Dev Fallback"| MemDB
```

---

## 🚀 Khởi chạy nhanh (Zero-Config)

### Yêu cầu môi trường
- **Node.js** `>= 20.x` và **npm** `>= 10.x`
- *(Tùy chọn)* Ứng dụng **Expo Go** trên điện thoại iOS/Android, máy ảo Android/iOS, hoặc trình duyệt Web bất kỳ.

### Bước 1 — Clone & Cài đặt dependencies

```bash
git clone https://github.com/YOUR-GITHUB-USERNAME/shopnest.git
cd ShopNest

# Cài đặt dependencies cho Frontend (Expo)
npm install

# Cài đặt dependencies cho Backend (Express + MongoDB)
cd apiMongoDB
npm install
cd ..
```

### Bước 2 — Khởi chạy Backend API (Cổng `9000`)

```bash
npm run api
```

> [!TIP]
> Không cần cấu hình database để chạy thử! Khi chưa đặt `MONGO_URI` trong `apiMongoDB/.env`, hệ thống tự động bật MongoDB in-memory và nạp sẵn bộ sản phẩm mẫu cùng tài khoản Demo:
> - **Email**: `demo@ecommerce.dev`
> - **Mật khẩu**: `Demo@123`

### Bước 3 — Khởi chạy Ứng dụng Frontend

Mở một cửa sổ terminal mới tại thư mục gốc dự án:

```bash
# Chạy trực tiếp trên trình duyệt Web
npm run web

# Hoặc mở Expo Dev Server cho iOS / Android / Expo Go
npm start
```

### Cấu hình biến môi trường (Tùy chọn cho Production / MongoDB Atlas)

Sao chép file mẫu `.env.example` và `apiMongoDB/.env.example`:

```bash
cp .env.example .env
cp apiMongoDB/.env.example apiMongoDB/.env
```

| File | Biến môi trường | Mặc định | Mô tả |
| :--- | :--- | :--- | :--- |
| `.env` | `EXPO_PUBLIC_API_URL` | *Tự động nhận diện* | Ghi đè địa chỉ Backend API (tự động nhận diện `localhost`, `10.0.2.2` trên Android Emulator hoặc IP LAN của Expo). |
| `apiMongoDB/.env` | `PORT` | `9000` | Cổng lắng nghe của máy chủ Express API. |
| `apiMongoDB/.env` | `MONGO_URI` | *(Trống → In-Memory)* | Chuỗi kết nối MongoDB Atlas hoặc MongoDB cục bộ. |
| `apiMongoDB/.env` | `JWT_SECRET` | `ecommerce-dev-...` | Khóa bí mật ký xác thực JWT Token (bắt buộc đổi trên môi trường Production). |
| `apiMongoDB/.env` | `AUTO_SEED` | `true` | Tự động khởi tạo dữ liệu mẫu khi database đang trống. |

---

## 📡 Tài liệu REST API

Máy chủ mặc định chạy tại `http://localhost:9000`:

| Nhóm | Phương thức | Endpoint | Mô tả |
| :--- | :---: | :--- | :--- |
| **Health** | `GET` | `/health` | Kiểm tra trạng thái hoạt động của API và chế độ kết nối MongoDB. |
| **Category** | `GET` | `/category/getAllCategories` | Lấy toàn bộ danh sách danh mục sản phẩm. |
| **Category** | `GET` | `/category/getCategory/:id` | Chi tiết một danh mục theo ObjectId. |
| **Category** | `POST` | `/category/createCategory` | Tạo danh mục mới (hỗ trợ cả JSON và `multipart/form-data` upload ảnh). |
| **Category** | `PUT` | `/category/updateCategory/:id` | Cập nhật tên hoặc hình ảnh danh mục. |
| **Category** | `DELETE` | `/category/deleteCategory/:id` | Xóa danh mục theo ID. |
| **Product** | `GET` | `/product/getAllProducts` | Lấy danh sách sản phẩm (hỗ trợ `?category=`, `?featured=true`, `?search=`, `?sort=`). |
| **Product** | `GET` | `/product/getFeaturedProducts` | Lấy danh sách sản phẩm nổi bật (`isFeatured: true`). |
| **Product** | `GET` | `/product/getTrendingProducts` | Lấy top sản phẩm xu hướng theo lượt xem & nổi bật. |
| **Product** | `GET` | `/product/getProductByCatID/:CatID` | Lọc sản phẩm theo mã danh mục. |
| **Product** | `GET` | `/product/getProductByID/:id` | Lấy chi tiết sản phẩm và tự động cộng lượt xem (`view`). |
| **Product** | `GET` | `/product/searchProductsByName?name=` | Tìm kiếm sản phẩm theo từ khóa tên/mô tả (đã escape Regex an toàn). |
| **Product** | `POST` | `/product/createProduct` | Thêm sản phẩm mới kèm upload tối đa 10 ảnh (giới hạn 5MB/ảnh). |
| **Product** | `PUT` | `/product/updateProduct/:id` | Cập nhật thông tin sản phẩm & tồn kho. |
| **Product** | `DELETE` | `/product/deleteProduct/:id` | Xóa sản phẩm theo ID. |
| **User & Auth** | `POST` | `/user/registerUser` | Đăng ký tài khoản mới (hash mật khẩu `bcrypt`, trả về `token` JWT & `user`). |
| **User & Auth** | `POST` | `/user/loginUser` | Đăng nhập nhận `token` JWT và hồ sơ người dùng. |
| **User & Auth** | `GET` | `/user/profile/:id` | Lấy thông tin hồ sơ & sổ địa chỉ giao hàng. |
| **User & Auth** | `PUT` | `/user/profile/:id` | Cập nhật họ tên, số điện thoại hoặc đổi mật khẩu. |
| **User & Auth** | `POST` | `/user/address/:id` | Thêm địa chỉ nhận hàng vào sổ địa chỉ người dùng. |
| **User & Auth** | `DELETE` | `/user/address/:id/:addressId` | Xóa địa chỉ nhận hàng theo ID. |
| **Order** | `POST` | `/order/createOrder` | Tạo đơn hàng mới, kiểm tra & trừ tồn kho nguyên tử. |
| **Order** | `GET` | `/order/user/:userId` | Lấy lịch sử đơn hàng của người dùng (mới nhất trước). |
| **Order** | `GET` | `/order/:id` | Xem chi tiết một đơn hàng. |
| **Order** | `PATCH` | `/order/:id/cancel` | Hủy đơn hàng đang chờ xử lý và hoàn lại số lượng tồn kho. |

---

## 📂 Cấu trúc thư mục

```text
ShopNest/
├── .github/
│   ├── ISSUE_TEMPLATE/          # Mẫu báo lỗi & đề xuất tính năng
│   ├── PULL_REQUEST_TEMPLATE.md # Checklist kiểm tra chất lượng PR
│   └── workflows/ci.yml         # GitHub Actions CI cho Frontend & Backend
├── apiMongoDB/                  # Backend Node.js + Express + Mongoose (TypeScript)
│   ├── assets/                  # Kho ảnh tĩnh phục vụ qua /assets
│   ├── config/                  # Biến môi trường & cấu hình hệ thống
│   ├── Controllers/             # Xử lý nghiệp vụ Category, Product, User, Order
│   ├── dto/                     # Data Transfer Objects & Interfaces
│   ├── Middlewares/             # Xác thực JWT Bearer Token
│   ├── Models/                  # Mongoose Schemas (Category, Product, User, Order)
│   ├── Routes/                  # Định tuyến Express + Multer + Validator
│   ├── Services/                # Kết nối MongoDB / MemoryServer & Auto-Seed
│   └── tests/api.test.ts        # Kiểm thử tích hợp toàn bộ API
├── assets/                      # Icon ứng dụng & hoạt ảnh Lottie Onboarding
├── docs/assets/                 # Banner & ảnh chụp màn hình tài liệu
├── src/                         # Mã nguồn Frontend Expo React Native
│   ├── Components/              # Header, Search, Slider, Cards, Auth Context, Toast
│   ├── config/api.ts            # Tự động nhận diện API Host & chuẩn hóa URL ảnh
│   ├── Data/                    # Dữ liệu slide Onboarding
│   ├── Hooks/                   # Custom React Hooks (useInterval)
│   ├── MiddeleWares/            # Tầng gọi API cho Storefront
│   ├── Navigation/              # RootNavigator (Stack) & TabsNavigation (Bottom Tabs)
│   ├── redux/                   # CartReducer & WishlistReducer (Redux Toolkit)
│   ├── Screens/                 # 8 màn hình chính của ứng dụng
│   ├── TypesCheck/              # Định nghĩa kiểu TypeScript dùng chung
│   ├── utils/                   # Định dạng tiền tệ, phần trăm giảm giá & hộp thoại đa nền tảng
│   └── Store.tsx                # Cấu hình Redux Store + Redux Persist
├── tests/frontend.test.ts       # Kiểm thử đơn vị cho Redux Slices & Utilities
├── App.tsx                      # Entry Component bọc Providers & Navigation
└── package.json
```

---

## 🧪 Kiểm thử & Chất lượng mã nguồn

Dự án đi kèm bộ kiểm thử tự động và kiểm tra kiểu tĩnh (`strict: true`) cho cả hai tầng Frontend & Backend, được thực thi tự động trên **GitHub Actions CI** sau mỗi lần push hoặc tạo Pull Request:

```bash
# 1. Kiểm tra TypeScript & Unit Tests cho Frontend
npm run typecheck
npm test

# 2. Kiểm tra đóng gói Production cho Expo Web
npm run build:web

# 3. Kiểm tra TypeScript, Build & Integration Tests cho Backend API
npm --prefix apiMongoDB run typecheck
npm --prefix apiMongoDB test
```

---

## 🤝 Đóng góp & Giấy phép

- Vui lòng xem hướng dẫn chi tiết trong [CONTRIBUTING.md](../CONTRIBUTING.md) và chính sách bảo mật tại [SECURITY.md](../SECURITY.md).
- Dự án được phân phối dưới giấy phép [MIT License](../LICENSE).
