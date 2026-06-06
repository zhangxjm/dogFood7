## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层 (Frontend)"
        A["Vue3 Web 应用"]
        B["管理后台 Vue3"]
        C["直播播放器组件"]
        D["实时通信 (Socket.IO)"]
    end

    subgraph "网关层 (Gateway)"
        E["Nginx 反向代理"]
        F["静态资源服务"]
        G["API 路由分发"]
    end

    subgraph "后端服务层 (Backend)"
        H["Express API 服务"]
        I["直播服务 (Socket.IO)"]
        J["支付服务"]
        K["物流服务"]
        L["订单服务"]
        M["商品服务"]
        N["用户服务"]
    end

    subgraph "数据层 (Data)"
        O["SQLite 数据库"]
        P["Redis 缓存"]
        Q["文件存储"]
    end

    subgraph "外部服务 (External)"
        R["直播 SDK"]
        S["跨境支付网关"]
        T["跨境物流 API"]
        U["货币汇率 API"]
    end

    A --> E
    B --> E
    C --> R
    D --> I
    E --> H
    H --> I
    H --> J
    H --> K
    H --> L
    H --> M
    H --> N
    J --> S
    K --> T
    I --> O
    L --> O
    M --> O
    N --> O
    H --> P
    H --> Q
    J --> U
```

## 2. 技术选型

### 2.1 前端技术栈
- 框架：Vue 3.4 + Composition API
- 构建工具：Vite 5.2
- 状态管理：Pinia 2.1
- 路由：Vue Router 4.3
- UI 组件库：Element Plus 2.7
- 样式：SCSS + Tailwind CSS 3.4
- 图表：ECharts 5.5
- 实时通信：Socket.IO Client 4.7
- HTTP 客户端：Axios 1.7
- 视频播放器：Video.js 8.10

### 2.2 后端技术栈
- 运行时：Node.js 20 LTS
- Web 框架：Express 4.19
- 实时通信：Socket.IO 4.7
- 数据库：SQLite 3.45 + better-sqlite3 11.3
- 缓存：Redis + ioredis 5.4
- ORM：Prisma 5.14
- 认证：JWT + bcryptjs 2.4
- 验证：Joi 17.13
- 日志：Winston 3.13
- 任务队列：Bull 4.12

### 2.3 中间件与基础设施
- 反向代理：Nginx (Docker)
- 缓存：Redis 7.2 (Docker)
- 容器化：Docker + Docker Compose

## 3. 路由定义

### 3.1 前端路由

| 路由路径 | 页面名称 | 权限 |
|----------|----------|------|
| / | 首页 | 公开 |
| /live | 直播列表 | 公开 |
| /live/:id | 直播间 | 公开 |
| /products | 商品列表 | 公开 |
| /product/:id | 商品详情 | 公开 |
| /cart | 购物车 | 登录用户 |
| /order/confirm | 订单确认 | 登录用户 |
| /orders | 订单列表 | 登录用户 |
| /order/:id | 订单详情 | 登录用户 |
| /profile | 个人中心 | 登录用户 |
| /login | 登录 | 公开 |
| /register | 注册 | 公开 |
| /admin | 管理后台首页 | 管理员 |
| /admin/dashboard | 数据大屏 | 管理员 |
| /admin/products | 商品管理 | 管理员 |
| /admin/lives | 直播管理 | 管理员 |
| /admin/orders | 订单管理 | 管理员 |
| /admin/users | 用户管理 | 管理员 |

### 3.2 后端 API 路由

| 路由前缀 | 模块 | 说明 |
|----------|------|------|
| /api/auth | 用户认证 | 登录、注册、Token 刷新 |
| /api/users | 用户管理 | 用户信息、地址管理 |
| /api/products | 商品管理 | 商品 CRUD、分类、库存 |
| /api/categories | 分类管理 | 商品分类 |
| /api/lives | 直播管理 | 直播间 CRUD、直播状态 |
| /api/orders | 订单管理 | 订单创建、查询、状态更新 |
| /api/payments | 支付管理 | 支付发起、回调、查询 |
| /api/logistics | 物流管理 | 物流查询、轨迹追踪 |
| /api/cart | 购物车 | 购物车 CRUD |
| /api/comments | 评论管理 | 商品评论、弹幕 |
| /api/stats | 统计数据 | 销售、观看、订单统计 |

## 4. API 定义

### 4.1 核心数据类型

```typescript
// 用户
interface User {
  id: number;
  username: string;
  email: string;
  phone: string;
  role: 'user' | 'anchor' | 'admin';
  avatar: string;
  country: string;
  createdAt: string;
}

// 商品
interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  currency: string;
  stock: number;
  categoryId: number;
  images: string[];
  specs: ProductSpec[];
  status: 'on_sale' | 'off_sale';
  createdAt: string;
}

interface ProductSpec {
  name: string;
  value: string;
  priceAdjust: number;
}

// 直播间
interface LiveRoom {
  id: number;
  title: string;
  anchorId: number;
  coverImage: string;
  status: 'waiting' | 'living' | 'ended';
  viewerCount: number;
  likeCount: number;
  productIds: number[];
  startTime: string;
  endTime: string;
}

// 订单
interface Order {
  id: string;
  userId: number;
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  shippingFee: number;
  taxFee: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'completed' | 'cancelled';
  shippingAddress: Address;
  paymentMethod: string;
  logisticsId: string;
  createdAt: string;
}

interface OrderItem {
  productId: number;
  productName: string;
  spec: string;
  quantity: number;
  unitPrice: number;
}

interface Address {
  name: string;
  phone: string;
  country: string;
  province: string;
  city: string;
  address: string;
  postalCode: string;
}

// 物流轨迹
interface LogisticsTrack {
  orderId: string;
  tracks: TrackNode[];
}

interface TrackNode {
  time: string;
  status: string;
  location: string;
  description: string;
  isCrossBorder: boolean;
}

// 弹幕消息
interface DanmakuMessage {
  id: string;
  userId: number;
  username: string;
  content: string;
  type: 'normal' | 'gift' | 'system';
  timestamp: string;
}
```

### 4.2 核心 API 接口

```typescript
// 直播相关
GET /api/lives - 获取直播列表
GET /api/lives/:id - 获取直播间详情
POST /api/lives - 创建直播间 (主播/管理员)
PUT /api/lives/:id/status - 更新直播状态 (主播/管理员)
GET /api/lives/:id/products - 获取直播间商品列表

// 商品相关
GET /api/products - 获取商品列表
GET /api/products/:id - 获取商品详情
POST /api/products - 创建商品 (管理员)
PUT /api/products/:id - 更新商品 (管理员)
GET /api/categories - 获取商品分类

// 订单相关
GET /api/orders - 获取订单列表
GET /api/orders/:id - 获取订单详情
POST /api/orders - 创建订单
PUT /api/orders/:id/status - 更新订单状态
GET /api/orders/:id/logistics - 获取订单物流信息

// 支付相关
POST /api/payments/create - 创建支付
POST /api/payments/callback - 支付回调
GET /api/payments/:orderId/status - 查询支付状态

// 物流相关
POST /api/logistics/create - 创建物流单
GET /api/logistics/:id/track - 查询物流轨迹

// 用户相关
POST /api/auth/login - 登录
POST /api/auth/register - 注册
GET /api/users/profile - 获取用户信息
GET /api/users/addresses - 获取地址列表
POST /api/users/addresses - 添加地址
```

## 5. 服务端架构图

```mermaid
graph TD
    subgraph "客户端"
        CLIENT["浏览器 / 移动端"]
    end

    subgraph "Controller 控制层"
        AuthCtrl["认证控制器"]
        UserCtrl["用户控制器"]
        ProductCtrl["商品控制器"]
        LiveCtrl["直播控制器"]
        OrderCtrl["订单控制器"]
        PaymentCtrl["支付控制器"]
        LogisticsCtrl["物流控制器"]
    end

    subgraph "Service 服务层"
        AuthService["认证服务"]
        UserService["用户服务"]
        ProductService["商品服务"]
        LiveService["直播服务"]
        OrderService["订单服务"]
        PaymentService["支付服务"]
        LogisticsService["物流服务"]
        CacheService["缓存服务"]
        QueueService["队列服务"]
    end

    subgraph "Repository 数据访问层"
        UserRepo["用户仓储"]
        ProductRepo["商品仓储"]
        LiveRepo["直播仓储"]
        OrderRepo["订单仓储"]
        PaymentRepo["支付仓储"]
        LogisticsRepo["物流仓储"]
    end

    subgraph "数据库"
        SQLITE[(SQLite)]
        REDIS[(Redis)]
    end

    subgraph "外部服务"
        LIVE_SDK["直播 SDK"]
        PAYMENT_GATEWAY["支付网关"]
        LOGISTICS_API["物流 API"]
        RATE_API["汇率 API"]
    end

    CLIENT --> AuthCtrl
    CLIENT --> UserCtrl
    CLIENT --> ProductCtrl
    CLIENT --> LiveCtrl
    CLIENT --> OrderCtrl
    CLIENT --> PaymentCtrl
    CLIENT --> LogisticsCtrl

    AuthCtrl --> AuthService
    UserCtrl --> UserService
    ProductCtrl --> ProductService
    LiveCtrl --> LiveService
    OrderCtrl --> OrderService
    PaymentCtrl --> PaymentService
    LogisticsCtrl --> LogisticsService

    AuthService --> UserRepo
    UserService --> UserRepo
    ProductService --> ProductRepo
    LiveService --> LiveRepo
    OrderService --> OrderRepo
    PaymentService --> PaymentRepo
    LogisticsService --> LogisticsRepo

    AuthService --> CacheService
    ProductService --> CacheService
    LiveService --> CacheService
    OrderService --> QueueService

    UserRepo --> SQLITE
    ProductRepo --> SQLITE
    LiveRepo --> SQLITE
    OrderRepo --> SQLITE
    PaymentRepo --> SQLITE
    LogisticsRepo --> SQLITE

    CacheService --> REDIS
    QueueService --> REDIS

    LiveService --> LIVE_SDK
    PaymentService --> PAYMENT_GATEWAY
    PaymentService --> RATE_API
    LogisticsService --> LOGISTICS_API
```

## 6. 数据模型

### 6.1 数据模型 ER 图

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    USER ||--o{ ADDRESS : has
    USER ||--o{ COMMENT : posts
    USER ||--o{ CART_ITEM : has
    USER ||--o{ LIVE_ROOM : hosts
    USER {
        int id PK
        string username
        string email
        string password_hash
        string phone
        string role
        string avatar
        string country
        datetime created_at
    }

    CATEGORY ||--o{ PRODUCT : contains
    CATEGORY {
        int id PK
        string name
        string icon
        int sort_order
    }

    PRODUCT ||--o{ PRODUCT_SPEC : has
    PRODUCT ||--o{ CART_ITEM : in
    PRODUCT ||--o{ ORDER_ITEM : in
    PRODUCT ||--o{ COMMENT : has
    PRODUCT {
        int id PK
        string name
        text description
        decimal price
        string currency
        int stock
        int category_id FK
        string images
        string status
        datetime created_at
    }

    PRODUCT_SPEC {
        int id PK
        int product_id FK
        string name
        string value
        decimal price_adjust
    }

    LIVE_ROOM ||--o{ LIVE_PRODUCT : features
    LIVE_ROOM ||--o{ DANMAKU : has
    LIVE_ROOM {
        int id PK
        string title
        int anchor_id FK
        string cover_image
        string status
        int viewer_count
        int like_count
        datetime start_time
        datetime end_time
    }

    LIVE_PRODUCT {
        int id PK
        int live_id FK
        int product_id FK
        int sort_order
    }

    ORDER ||--|{ ORDER_ITEM : contains
    ORDER ||--|| PAYMENT : has
    ORDER ||--|| LOGISTICS : has
    ORDER ||--|| ADDRESS : ships_to
    ORDER {
        string id PK
        int user_id FK
        decimal total_amount
        string currency
        decimal shipping_fee
        decimal tax_fee
        string status
        string payment_method
        datetime created_at
    }

    ORDER_ITEM {
        int id PK
        string order_id FK
        int product_id FK
        string product_name
        string spec
        int quantity
        decimal unit_price
    }

    PAYMENT {
        int id PK
        string order_id FK
        string transaction_id
        decimal amount
        string currency
        string status
        datetime paid_at
    }

    LOGISTICS ||--o{ LOGISTICS_TRACK : has
    LOGISTICS {
        string id PK
        string order_id FK
        string carrier
        string tracking_no
        string status
        datetime shipped_at
    }

    LOGISTICS_TRACK {
        int id PK
        string logistics_id FK
        datetime time
        string status
        string location
        string description
        boolean is_cross_border
    }

    ADDRESS {
        int id PK
        int user_id FK
        string name
        string phone
        string country
        string province
        string city
        string address
        string postal_code
        boolean is_default
    }

    CART_ITEM {
        int id PK
        int user_id FK
        int product_id FK
        string spec
        int quantity
    }

    COMMENT {
        int id PK
        int user_id FK
        int product_id FK
        int rating
        text content
        datetime created_at
    }

    DANMAKU {
        string id PK
        int live_id FK
        int user_id FK
        string username
        string content
        string type
        datetime timestamp
    }
```

### 6.2 数据库初始化脚本

```sql
-- 用户表
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    avatar VARCHAR(255),
    country VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 商品分类表
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    icon VARCHAR(255),
    sort_order INTEGER DEFAULT 0
);

-- 商品表
CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'CNY',
    stock INTEGER NOT NULL DEFAULT 0,
    category_id INTEGER,
    images TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'on_sale',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 商品规格表
CREATE TABLE IF NOT EXISTS product_specs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    name VARCHAR(50) NOT NULL,
    value VARCHAR(100) NOT NULL,
    price_adjust DECIMAL(10,2) DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 直播间表
CREATE TABLE IF NOT EXISTS live_rooms (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(200) NOT NULL,
    anchor_id INTEGER NOT NULL,
    cover_image VARCHAR(255),
    status VARCHAR(20) NOT NULL DEFAULT 'waiting',
    viewer_count INTEGER DEFAULT 0,
    like_count INTEGER DEFAULT 0,
    start_time DATETIME,
    end_time DATETIME,
    FOREIGN KEY (anchor_id) REFERENCES users(id)
);

-- 直播间商品关联表
CREATE TABLE IF NOT EXISTS live_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    live_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (live_id) REFERENCES live_rooms(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 订单表
CREATE TABLE IF NOT EXISTS orders (
    id VARCHAR(32) PRIMARY KEY,
    user_id INTEGER NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'CNY',
    shipping_fee DECIMAL(10,2) DEFAULT 0,
    tax_fee DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    shipping_address TEXT,
    payment_method VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 订单商品表
CREATE TABLE IF NOT EXISTS order_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id VARCHAR(32) NOT NULL,
    product_id INTEGER NOT NULL,
    product_name VARCHAR(200) NOT NULL,
    spec VARCHAR(100),
    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (order_id) REFERENCES orders(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 支付表
CREATE TABLE IF NOT EXISTS payments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id VARCHAR(32) NOT NULL UNIQUE,
    transaction_id VARCHAR(100),
    amount DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    paid_at DATETIME,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- 物流表
CREATE TABLE IF NOT EXISTS logistics (
    id VARCHAR(50) PRIMARY KEY,
    order_id VARCHAR(32) NOT NULL UNIQUE,
    carrier VARCHAR(50),
    tracking_no VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    shipped_at DATETIME,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

-- 物流轨迹表
CREATE TABLE IF NOT EXISTS logistics_tracks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    logistics_id VARCHAR(50) NOT NULL,
    time DATETIME NOT NULL,
    status VARCHAR(50) NOT NULL,
    location VARCHAR(200),
    description TEXT,
    is_cross_border BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (logistics_id) REFERENCES logistics(id)
);

-- 地址表
CREATE TABLE IF NOT EXISTS addresses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    name VARCHAR(50) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    country VARCHAR(50) NOT NULL,
    province VARCHAR(50),
    city VARCHAR(50),
    address TEXT NOT NULL,
    postal_code VARCHAR(20),
    is_default BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 购物车表
CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    spec VARCHAR(100),
    quantity INTEGER NOT NULL DEFAULT 1,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 评论表
CREATE TABLE IF NOT EXISTS comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    content TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- 弹幕表
CREATE TABLE IF NOT EXISTS danmakus (
    id VARCHAR(36) PRIMARY KEY,
    live_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    username VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    type VARCHAR(20) NOT NULL DEFAULT 'normal',
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (live_id) REFERENCES live_rooms(id),
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- 索引
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_live_rooms_status ON live_rooms(status);
CREATE INDEX IF NOT EXISTS idx_danmakus_live ON danmakus(live_id);
CREATE INDEX IF NOT EXISTS idx_logistics_tracks_logistics ON logistics_tracks(logistics_id);
```

## 7. 高并发方案

### 7.1 直播高并发处理
1. **CDN 分发**：直播流通过 CDN 分发，降低源站压力
2. **动静分离**：静态资源通过 Nginx 缓存和 CDN 加速
3. **Redis 缓存**：热门商品、直播间信息缓存到 Redis
4. **连接池优化**：数据库连接池配置优化
5. **消息队列**：下单、弹幕等异步处理，削峰填谷
6. **水平扩展**：API 服务支持多实例部署，Nginx 负载均衡

### 7.2 跨境物流对接
1. **多物流商适配**：统一接口层，对接多个跨境物流商 API
2. **物流状态轮询**：定时任务拉取物流状态，异步更新
3. **汇率实时换算**：对接汇率 API，实时更新多货币价格
4. **海关申报自动化**：自动生成报关单，对接海关系统
5. **物流轨迹聚合**：整合国内外物流节点，统一展示
