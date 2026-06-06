import type { LiveRoom } from '@/api/lives'
import type { Product } from '@/api/products'
import { products } from './products'

const coverImages = [
  'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1587560699334-cc4ff634909a?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1596464716127-f2a82984de30?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1574943320219-553eb213f72d?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=600&h=400&fit=crop',
  'https://images.unsplash.com/photo-1585128119658-e2a64d801a99?w=600&h=400&fit=crop',
]

const avatars = [
  'https://cube.elemecdn.com/3/7c/3ea6beec64369c2642b92c6726f1epng.png',
  'https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png',
  'https://cube.elemecdn.com/9/c2/f0ee8a3c7c9638a54940382568c9dpng.png',
]

const anchors = [
  '茶艺小美',
  '陶瓷世家',
  '绣娘阿珍',
  '玉石鉴赏师',
  '古典家具张师傅',
  '丝绸文化传承人',
]

const liveTitles = [
  '春季新茶上市，限时特惠！',
  '景德镇官窑精品，大师之作',
  '非遗苏绣，千年工艺传承',
  '和田玉专场，源头直供',
  '明式家具，传统榫卯工艺',
  '云锦丝绸，东方美学盛宴',
  '文房四宝，笔墨纸砚精选',
  '翡翠玉石，收藏级品质',
]

const liveCategories = [
  { id: 'all', name: '全部' },
  { id: 'tea', name: '茶叶' },
  { id: 'porcelain', name: '陶瓷' },
  { id: 'silk', name: '丝绸' },
  { id: 'art', name: '工艺品' },
]

const statusMap: Array<'pending' | 'living' | 'ended'> = ['living', 'living', 'ended', 'living', 'pending', 'living', 'ended', 'living']

export const liveRooms: LiveRoom[] = Array.from({ length: 8 }, (_, i) => ({
  id: i + 1,
  title: liveTitles[i % liveTitles.length],
  cover: coverImages[i % coverImages.length],
  coverImage: coverImages[i % coverImages.length],
  hostId: i + 1,
  hostName: anchors[i % anchors.length],
  hostAvatar: avatars[i % avatars.length],
  viewerCount: Math.floor(Math.random() * 5000) + 500,
  likeCount: Math.floor(Math.random() * 10000) + 1000,
  status: statusMap[i],
  isLive: statusMap[i] === 'living',
  productIds: products.slice(0 + i, 3 + i).map(p => p.id),
  createdAt: '2024-01-01',
  category: ['tea', 'porcelain', 'art', 'silk', 'tea', 'silk', 'art', 'tea'][i],
}))

export interface LiveRoomWithProducts extends LiveRoom {
  products: Product[]
}

export const liveRoomsWithProducts: LiveRoomWithProducts[] = Array.from({ length: 8 }, (_, i) => ({
  ...liveRooms[i],
  products: products.slice(0 + i, 3 + i).map(p => ({ ...p })),
}))

export { liveCategories }
