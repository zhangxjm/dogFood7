import { getDb, exec, run, query, getOne } from './connection.js';
import { logger } from '../utils/logger.js';
import bcrypt from 'bcryptjs';
import { config } from '../config/index.js';
import { generateUUID } from '../utils/helpers.js';

const createTablesSql = `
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

CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(50) NOT NULL,
    icon VARCHAR(255),
    sort_order INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'CNY',
    stock INTEGER NOT NULL DEFAULT 0,
    sales INTEGER NOT NULL DEFAULT 0,
    category_id INTEGER,
    images TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'on_sale',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

CREATE TABLE IF NOT EXISTS product_specs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    name VARCHAR(50) NOT NULL,
    value VARCHAR(100) NOT NULL,
    price_adjust DECIMAL(10,2) DEFAULT 0,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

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

CREATE TABLE IF NOT EXISTS live_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    live_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    sort_order INTEGER DEFAULT 0,
    FOREIGN KEY (live_id) REFERENCES live_rooms(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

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

CREATE TABLE IF NOT EXISTS logistics (
    id VARCHAR(50) PRIMARY KEY,
    order_id VARCHAR(32) NOT NULL UNIQUE,
    carrier VARCHAR(50),
    tracking_no VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    shipped_at DATETIME,
    FOREIGN KEY (order_id) REFERENCES orders(id)
);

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

CREATE TABLE IF NOT EXISTS cart_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    spec VARCHAR(100),
    quantity INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
);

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

CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_live_rooms_status ON live_rooms(status);
CREATE INDEX IF NOT EXISTS idx_danmakus_live ON danmakus(live_id);
CREATE INDEX IF NOT EXISTS idx_logistics_tracks_logistics ON logistics_tracks(logistics_id);
`;

const seedData = async () => {
  const hashedPassword = bcrypt.hashSync('123456', config.saltRounds);
  
  const userCheck = await getOne('SELECT COUNT(*) as count FROM users');
  if (userCheck && userCheck.count > 0) {
    logger.info('Database already seeded, skipping...');
    return;
  }
  
  await run(`
    INSERT INTO users (id, username, email, password_hash, phone, role, avatar, country) VALUES
    (1, 'admin', 'admin@example.com', ?, '13800138000', 'admin', 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin', '中国'),
    (2, 'anchor1', 'anchor1@example.com', ?, '13800138001', 'anchor', 'https://api.dicebear.com/7.x/avataaars/svg?seed=anchor1', '中国'),
    (3, 'user1', 'user1@example.com', ?, '13800138002', 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=user1', '美国'),
    (4, 'user2', 'user2@example.com', ?, '13800138003', 'user', 'https://api.dicebear.com/7.x/avataaars/svg?seed=user2', '日本')
  `, [hashedPassword, hashedPassword, hashedPassword, hashedPassword]);

  await run(`
    INSERT INTO categories (id, name, icon, sort_order) VALUES
    (1, '传统工艺', '🎨', 1),
    (2, '陶瓷瓷器', '🏺', 2),
    (3, '丝绸刺绣', '🧵', 3),
    (4, '书法字画', '🖌️', 4),
    (5, '茶艺茶道', '🍵', 5),
    (6, '民族服饰', '👘', 6)
  `);

  await run(`
    INSERT INTO products (id, name, description, price, currency, stock, sales, category_id, images, status) VALUES
    (1, '青花瓷茶具套装', '精选上等高岭土，经72道工序烧制而成，釉面光滑如玉，青花图案精美绝伦。包含茶壶1把、公道杯1只、品茗杯6只。', 599.00, 'CNY', 100, 1520, 2, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20blue%20and%20white%20porcelain%20tea%20set%20elegant%20traditional&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20tea%20set%20detail%20close%20up&image_size=square_hd"]', 'on_sale'),
    (2, '苏绣双面绣屏风', '国家级非物质文化遗产，纯手工刺绣，双面异色，图案精美，堪称艺术珍品。适合家居装饰或收藏。', 2999.00, 'CNY', 20, 356, 3, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Suzhou%20embroidery%20double%20sided%20screen%20traditional%20art&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20embroidery%20detail%20peacock%20pattern&image_size=square_hd"]', 'on_sale'),
    (3, '宜兴紫砂壶', '宜兴原矿紫砂泥料，手工制作，透气性极佳，泡养效果显著。大师作品，附收藏证书。', 1299.00, 'CNY', 50, 856, 5, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Yixing%20purple%20clay%20teapot%20handmade%20traditional&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Zisha%20teapot%20detail%20texture&image_size=square_hd"]', 'on_sale'),
    (4, '真丝围巾', '100%桑蚕丝，手感柔滑，光泽度高，传统印花工艺，多种花色可选。优雅气质必备。', 399.00, 'CNY', 200, 2341, 3, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20silk%20scarf%20elegant%20floral%20pattern%20luxury&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Silk%20scarf%20detail%20texture%20shiny&image_size=square_hd"]', 'on_sale'),
    (5, '毛笔书法套装', '狼毫毛笔5支，徽墨1锭，宣纸100张，砚台1方。适合书法初学者和爱好者。', 299.00, 'CNY', 150, 423, 4, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20calligraphy%20set%20brush%20ink%20paper%20inkstone&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20writing%20brushes%20traditional%20art&image_size=square_hd"]', 'on_sale'),
    (6, '苗族银饰项链', '纯手工打造，传统苗银工艺，镶嵌天然宝石，民族风情浓郁。独一无二的艺术品。', 899.00, 'CNY', 80, 189, 6, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Miao%20ethnic%20silver%20necklace%20traditional%20jewelry&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Silver%20jewelry%20detail%20intricate%20pattern&image_size=square_hd"]', 'on_sale'),
    (7, '景德镇陶瓷花瓶', '景德镇名窑出品，釉下彩绘工艺，器型优雅，适合客厅书房装饰。送礼佳品。', 799.00, 'CNY', 60, 98, 2, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jingdezhen%20ceramic%20vase%20blue%20white%20porcelain%20elegant&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20porcelain%20vase%20detail%20painting&image_size=square_hd"]', 'on_sale'),
    (8, '龙井茶礼盒', '明前特级西湖龙井，嫩芽初展，色泽翠绿，香气清高，滋味鲜爽。精美礼盒包装。', 599.00, 'CNY', 100, 672, 5, '["https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20Longjing%20green%20tea%20gift%20box%20premium&image_size=square_hd","https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Green%20tea%20leaves%20close%20up%20fresh&image_size=square_hd"]', 'on_sale')
  `);

  await run(`
    INSERT INTO product_specs (product_id, name, value, price_adjust) VALUES
    (1, '规格', '标准版', 0),
    (1, '规格', '礼盒版', 100),
    (2, '尺寸', '小号(30x40cm)', 0),
    (2, '尺寸', '大号(50x70cm)', 1000),
    (3, '容量', '200ml', 0),
    (3, '容量', '350ml', 200),
    (4, '颜色', '樱花粉', 0),
    (4, '颜色', '宝石蓝', 0),
    (4, '颜色', '翡翠绿', 0),
    (5, '套装', '入门版', 0),
    (5, '套装', '专业版', 200),
    (6, '长度', '45cm', 0),
    (6, '长度', '60cm', 100),
    (7, '高度', '25cm', 0),
    (7, '高度', '40cm', 300),
    (8, '重量', '250g', 0),
    (8, '重量', '500g', 400)
  `);

  const now = new Date();
  const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000).toISOString();
  const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString();
  const fiveHoursLater = new Date(now.getTime() + 5 * 60 * 60 * 1000).toISOString();

  await run(`
    INSERT INTO live_rooms (id, title, anchor_id, cover_image, status, viewer_count, like_count, start_time) VALUES
    (1, '非遗文化专场 - 传统工艺的魅力', 2, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20traditional%20craft%20live%20streaming%20cover%20cultural&image_size=landscape_16_9', 'living', 1523, 8956, ?),
    (2, '陶瓷艺术赏析 - 景德镇大师面对面', 2, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20ceramic%20art%20live%20streaming%20porcelain%20master&image_size=landscape_16_9', 'waiting', 0, 0, ?),
    (3, '丝绸之美 - 苏绣精品特卖', 2, 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Chinese%20silk%20embroidery%20live%20streaming%20elegant%20fashion&image_size=landscape_16_9', 'waiting', 0, 0, ?)
  `, [oneHourAgo, twoHoursLater, fiveHoursLater]);

  await run(`
    INSERT INTO live_products (live_id, product_id, sort_order) VALUES
    (1, 1, 1),
    (1, 3, 2),
    (1, 5, 3),
    (1, 8, 4),
    (2, 1, 1),
    (2, 7, 2),
    (3, 2, 1),
    (3, 4, 2),
    (3, 6, 3)
  `);

  await run(`
    INSERT INTO addresses (user_id, name, phone, country, province, city, address, postal_code, is_default) VALUES
    (3, 'John Smith', '+1-555-0123', '美国', 'California', 'Los Angeles', '123 Hollywood Blvd, Apt 456', '90028', 1),
    (4, '山田太郎', '+81-90-1234-5678', '日本', '东京都', '东京', '渋谷区神宫前1-2-3 マンションA 501', '150-0001', 1)
  `);

  const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000).toISOString();
  const oneDayAgo = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString();
  const threeDaysAgoPlus1h = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000 + 60 * 60 * 1000).toISOString();
  const oneDayAgoPlus2h = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 + 2 * 60 * 60 * 1000).toISOString();
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString();

  await run(`
    INSERT INTO orders (id, user_id, total_amount, currency, shipping_fee, tax_fee, status, shipping_address, payment_method, created_at) VALUES
    ('ORD202406010001', 3, 599.00, 'CNY', 99.00, 30.00, 'shipped', '{"name":"John Smith","phone":"+1-555-0123","country":"美国","province":"California","city":"Los Angeles","address":"123 Hollywood Blvd","postalCode":"90028"}', 'paypal', ?),
    ('ORD202406020002', 4, 1299.00, 'CNY', 129.00, 65.00, 'paid', '{"name":"山田太郎","phone":"+81-90-1234-5678","country":"日本","province":"东京都","city":"东京","address":"渋谷区神宫前1-2-3","postalCode":"150-0001"}', 'alipay', ?)
  `, [threeDaysAgo, oneDayAgo]);

  await run(`
    INSERT INTO order_items (order_id, product_id, product_name, spec, quantity, unit_price) VALUES
    ('ORD202406010001', 1, '青花瓷茶具套装', '标准版', 1, 599.00),
    ('ORD202406020002', 3, '宜兴紫砂壶', '350ml', 1, 1499.00)
  `);

  await run(`
    INSERT INTO payments (order_id, transaction_id, amount, currency, status, paid_at) VALUES
    ('ORD202406010001', 'PAY-PAL-20240601-0001', 728.00, 'CNY', 'paid', ?),
    ('ORD202406020002', 'ALI-20240602-0002', 1493.00, 'CNY', 'paid', ?)
  `, [threeDaysAgoPlus1h, oneDayAgoPlus2h]);

  await run(`
    INSERT INTO logistics (id, order_id, carrier, tracking_no, status, shipped_at) VALUES
    ('SF-INT-202406010001', 'ORD202406010001', '顺丰国际', 'SF1234567890CN', 'transit', ?),
    ('EMS-INT-202406020002', 'ORD202406020002', 'EMS国际', 'EE9876543210CN', 'pending', NULL)
  `, [twoDaysAgo]);

  const twoDaysAgoPlus6h = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 6 * 60 * 60 * 1000).toISOString();
  const twoDaysAgoPlus12h = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000 + 12 * 60 * 60 * 1000).toISOString();
  const oneDayAgoPlus8h = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 + 8 * 60 * 60 * 1000).toISOString();
  const oneDayAgoPlus18h = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000 + 18 * 60 * 60 * 1000).toISOString();
  const twelveHoursAgo = new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString();
  const sixHoursAgo = new Date(now.getTime() - 6 * 60 * 60 * 1000).toISOString();

  await run(`
    INSERT INTO logistics_tracks (logistics_id, time, status, location, description, is_cross_border) VALUES
    ('SF-INT-202406010001', ?, '已揽收', '中国 杭州市', '快递员已揽收包裹', 0),
    ('SF-INT-202406010001', ?, '已发出', '中国 上海转运中心', '包裹已发往国际航班', 0),
    ('SF-INT-202406010001', ?, '海关申报中', '中国 上海浦东机场', '正在进行出境海关申报', 1),
    ('SF-INT-202406010001', ?, '航班起飞', '中国 上海浦东机场', '国际航班已起飞', 1),
    ('SF-INT-202406010001', ?, '航班到达', '美国 洛杉矶机场', '航班已到达目的地', 1),
    ('SF-INT-202406010001', ?, '清关中', '美国 洛杉矶海关', '正在进行入境清关', 1)
  `, [twoDaysAgoPlus6h, twoDaysAgoPlus12h, oneDayAgoPlus8h, oneDayAgoPlus18h, twelveHoursAgo, sixHoursAgo]);

  await run(`
    INSERT INTO cart_items (user_id, product_id, spec, quantity) VALUES
    (3, 2, '小号(30x40cm)', 1),
    (3, 4, '樱花粉', 2),
    (4, 7, '40cm', 1)
  `);

  await run(`
    INSERT INTO comments (user_id, product_id, rating, content) VALUES
    (3, 1, 5, '收到茶具非常惊喜！包装精美，瓷器质感一流，青花图案很漂亮。送给父亲的生日礼物，他特别喜欢！物流也比预期的快，从中国到美国只用了10天。'),
    (4, 5, 5, '毛笔套装质量很好，狼毫笔写起来很顺手，墨锭磨出来的墨色很黑。作为书法初学者，这套装备完全够用了，还送了很多宣纸，很划算！')
  `);

  const thirtyMinAgo = new Date(now.getTime() - 30 * 60 * 1000).toISOString();
  const twentyFiveMinAgo = new Date(now.getTime() - 25 * 60 * 1000).toISOString();
  const twentyMinAgo = new Date(now.getTime() - 20 * 60 * 1000).toISOString();

  await run(`
    INSERT INTO danmakus (id, live_id, user_id, username, content, type, timestamp) VALUES
    (?, 1, 3, 'user1', '这个茶具好漂亮啊！', 'normal', ?),
    (?, 1, 4, 'user2', '主播能展示一下紫砂壶的出水效果吗？', 'normal', ?),
    (?, 1, 3, 'user1', '已下单！期待收货～', 'normal', ?),
    (?, 1, 1, '系统', 'user1 购买了 青花瓷茶具套装', 'system', ?)
  `, [generateUUID(), thirtyMinAgo, generateUUID(), twentyFiveMinAgo, generateUUID(), twentyMinAgo, generateUUID(), twentyMinAgo]);
  
  logger.info('Database seeded successfully');
};

export const initDatabase = async () => {
  try {
    getDb();
    await exec(createTablesSql);
    logger.info('Database tables created successfully');

    try {
      await run('ALTER TABLE products ADD COLUMN sales INTEGER NOT NULL DEFAULT 0');
      logger.info('Added sales column to products table');
    } catch (e) {
      if (!e.message.includes('duplicate column')) {
        logger.warn('sales column may already exist:', e.message);
      }
    }

    try {
      await run('ALTER TABLE cart_items ADD COLUMN created_at DATETIME DEFAULT CURRENT_TIMESTAMP');
      logger.info('Added created_at column to cart_items table');
    } catch (e) {
      if (!e.message.includes('duplicate column')) {
        logger.warn('created_at column may already exist:', e.message);
      }
    }

    try {
      await run('ALTER TABLE cart_items ADD COLUMN updated_at DATETIME DEFAULT CURRENT_TIMESTAMP');
      logger.info('Added updated_at column to cart_items table');
    } catch (e) {
      if (!e.message.includes('duplicate column')) {
        logger.warn('updated_at column may already exist:', e.message);
      }
    }

    await seedData();
    logger.info('Database initialization completed');
    return true;
  } catch (error) {
    logger.error('Database initialization failed:', error);
    throw error;
  }
};

if (process.argv[1] && process.argv[1].includes('init.js')) {
  initDatabase()
    .then(() => {
      console.log('Database initialized successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Database initialization failed:', error);
      process.exit(1);
    });
}
