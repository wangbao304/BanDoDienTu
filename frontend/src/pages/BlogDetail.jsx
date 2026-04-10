import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { Clock, Heart, MessageCircle, Star, ArrowLeft, Tag, Share2, Copy, CheckCheck, BookOpen, ChevronRight } from 'lucide-react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { usePosts } from '../context/PostsContext'

// Giữ lại để tham chiếu nội dung chi tiết cho mock posts
const MOCK_POSTS_DETAIL = [
  { _id: '1', title: 'Top 5 laptop gaming tốt nhất 2024', excerpt: 'Tổng hợp các dòng laptop gaming hiệu năng cao, phù hợp cho cả game thủ chuyên nghiệp và bán chuyên.', content: `Trong năm 2024, thị trường laptop gaming đã chứng kiến sự bùng nổ mạnh mẽ với nhiều mẫu máy đột phá từ các thương hiệu hàng đầu như ASUS ROG, MSI, Acer Predator và Lenovo Legion.

**1. ASUS ROG Zephyrus G16 (2024)**
Đây là chiếc laptop gaming mỏng nhất trong phân khúc hiệu năng cao. Được trang bị chip Intel Core Ultra 9 185H cùng GPU RTX 4090, màn hình OLED 240Hz sắc nét tuyệt vời. Pin trâu hơn thế hệ trước đến 20%.

**2. MSI Titan GT77 HX**
Dành cho những ai không cần di chuyển nhiều nhưng muốn hiệu năng tối đa. Core i9-13980HX + RTX 4090 165W TGP là combo cực kỳ mạnh mẽ, phù hợp cả gaming và render 3D chuyên nghiệp.

**3. Acer Predator Helios 16**
Với mức giá hợp lý hơn hai anh trên, Helios 16 cung cấp RTX 4070 + Core i7-13700HX cùng màn hình Mini-LED 165Hz. Đây là lựa chọn tối ưu cho game thủ tầm trung.

**4. Lenovo Legion Pro 7i Gen 8**
Thiết kế thanh lịch, hệ thống tản nhiệt Coldfront 5.0 cực kỳ hiệu quả. GPU RTX 4080 với TGP cao nhất phân khúc giúp gaming 4K mượt mà.

**5. Razer Blade 16 (2024)**
Premium nhất trong danh sách. Khung nhôm CNC, màn hình Dual Mode 4K/240Hz độc quyền. Giá đắt nhưng trải nghiệm build quality không có đối thủ.

**Kết luận**
Tùy vào ngân sách và nhu cầu, mỗi mẫu trên đều có điểm mạnh riêng. Nếu muốn cân bằng giữa hiệu năng và giá cả, Acer Predator Helios 16 là lựa chọn đáng cân nhắc nhất.`, category: 'Đánh giá', image: 'https://images.unsplash.com/photo-1593640408182-31c228bcc7df?w=1200&q=80', featured: true, published: true, readTime: '8 phút đọc', likes: ['u1','u2','u3','u4','u5'], comments: [{user:{name:'Minh Tuấn'},text:'Bài viết rất hay, cảm ơn tác giả!',createdAt:'2024-12-16T08:00:00Z'},{user:{name:'Thu Hà'},text:'Mình đang phân vân giữa ASUS và MSI, bài này giúp ích nhiều quá.',createdAt:'2024-12-17T10:30:00Z'},{user:{name:'Đức Anh'},text:'ROG Zephyrus pin trâu hơn mà vẫn mỏng thật sự ấn tượng.',createdAt:'2024-12-18T14:00:00Z'}], createdAt: '2024-12-15T09:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '2', title: 'Hướng dẫn chọn mua RAM cho PC', excerpt: 'Những tiêu chí cần lưu ý khi chọn mua RAM: tốc độ, dung lượng, và khả năng tương thích bo mạch chủ.', content: `RAM (Random Access Memory) là một trong những linh kiện quan trọng nhất ảnh hưởng đến hiệu suất hệ thống. Dưới đây là hướng dẫn chi tiết giúp bạn chọn đúng loại RAM.

**1. DDR4 hay DDR5?**
DDR5 là thế hệ mới nhất với băng thông cao hơn, tiết kiệm điện hơn. Tuy nhiên giá vẫn còn cao. DDR4 vẫn là lựa chọn tốt nếu bo mạch chủ của bạn hỗ trợ.

**2. Dung lượng cần thiết**
- Gaming cơ bản: 16GB (2x8GB)
- Gaming + streaming: 32GB (2x16GB)
- Workstation, render: 64GB+

**3. Tốc độ (MHz)**
Với DDR4: 3200MHz là điểm ngọt. 3600MHz nếu CPU là AMD Ryzen.
Với DDR5: 5600MHz trở lên để tận dụng hết tiềm năng.

**4. Dual Channel quan trọng hơn bạn nghĩ**
Luôn dùng 2 thanh RAM thay vì 1 thanh dung lượng lớn. Dual channel tăng băng thông gần gấp đôi, cải thiện FPS gaming đáng kể.

**5. Timing và Latency**
CL16 trở xuống là tốt. Công thức tính: True Latency (ns) = CL / (Speed/2000). Số nhỏ hơn = nhanh hơn.

**Gợi ý sản phẩm tại TechParts:**
- Corsair Vengeance DDR5 32GB 5600MHz
- G.Skill Trident Z5 64GB DDR5 6000MHz
- Kingston Fury Beast DDR4 3200MHz`, category: 'Hướng dẫn', image: 'https://images.unsplash.com/photo-1562976540-1502c2145851?w=1200&q=80', featured: false, published: true, readTime: '6 phút đọc', likes: ['u1','u2'], comments: [{user:{name:'Long Phạm'},text:'Cảm ơn, bài này giải thích rõ hơn nhiều nguồn khác.',createdAt:'2024-12-11T09:00:00Z'}], createdAt: '2024-12-10T10:30:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
  { _id: '3', title: 'Khuyến mãi Tết 2025 - Giảm đến 50%', excerpt: 'Siêu sale Tết Nguyên Đán 2025 với hàng ngàn sản phẩm công nghệ giảm giá sâu, quà tặng hấp dẫn.', content: `Chào mừng năm mới Ất Tỵ 2025! TechParts chính thức khởi động chương trình khuyến mãi Tết lớn nhất năm với hàng loạt ưu đãi hấp dẫn.

**Thời gian: 20/01 – 02/02/2025**

**Danh mục giảm giá:**
- Laptop & PC: Giảm 15–30%
- RAM & Storage: Giảm 20–40%
- Tai nghe & Phụ kiện: Giảm 30–50%
- Màn hình: Giảm 10–25%

**Quà tặng kèm:**
Đơn hàng từ 2 triệu → Balo laptop Samsonite
Đơn hàng từ 5 triệu → Tai nghe Sony WH-CH520
Đơn hàng từ 10 triệu → Voucher 500K cho lần mua tiếp theo

**Miễn phí vận chuyển toàn quốc** cho đơn từ 500K trong suốt chương trình.

Đừng bỏ lỡ cơ hội sắm đồ công nghệ xịn đón Tết!`, category: 'Khuyến mãi', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&q=80', featured: true, published: true, readTime: '3 phút đọc', likes: ['u1','u2','u3','u4','u5','u6','u7','u8'], comments: [{user:{name:'Lan Anh'},text:'Mong sale sớm đến quá!',createdAt:'2024-12-06T08:00:00Z'},{user:{name:'Hùng'},text:'Tết này sắm PC rồi.',createdAt:'2024-12-06T10:00:00Z'}], createdAt: '2024-12-05T08:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '4', title: 'So sánh iPhone 16 vs Samsung S24', excerpt: 'Đánh giá chi tiết hai flagship hàng đầu năm 2024.', content: `Hai flagship đình đám nhất năm 2024 đối đầu trực tiếp. Ai sẽ thắng?

**Camera:**
iPhone 16 với chip A18 và camera 48MP Fusion tạo ra ảnh sắc nét, màu sắc tự nhiên. Samsung S24 Ultra với 200MP zoom quang học 10x là vô đối trong phân khúc Android.

**Hiệu năng:**
Apple A18 Bionic vẫn dẫn đầu về single-core. Snapdragon 8 Gen 3 của Samsung bám sát và mạnh hơn ở đa nhân.

**Pin:**
Samsung thắng rõ ràng với pin 5000mAh và sạc nhanh 45W. iPhone 16 cải thiện pin nhưng vẫn thua về dung lượng.

**Giá:**
iPhone 16: từ 22.000.000đ | Samsung S24: từ 19.000.000đ

**Kết luận:** iOS ecosystem → chọn iPhone. Muốn camera zoom khủng + pin trâu → Samsung S24 Ultra.`, category: 'Đánh giá', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=1200&q=80', featured: false, published: true, readTime: '12 phút đọc', likes: ['u1','u2','u3'], comments: [{user:{name:'Khánh'},text:'Vẫn trung thành iPhone!',createdAt:'2024-11-29T08:00:00Z'}], createdAt: '2024-11-28T14:00:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
  { _id: '5', title: 'Xu hướng công nghệ 2025', excerpt: 'AI, AR/VR, xe điện thông minh và nhiều xu hướng công nghệ nổi bật.', content: `2025 hứa hẹn là năm bùng nổ công nghệ với nhiều thay đổi mang tính cách mạng.

**1. AI tích hợp vào mọi thiết bị**
Từ smartphone, laptop đến TV và tủ lạnh — AI sẽ hiện diện khắp nơi. Apple Intelligence, Google Gemini, và Microsoft Copilot+ sẽ cạnh tranh khốc liệt.

**2. AR/VR chính thống**
Apple Vision Pro thế hệ 2 và các kính AR giá rẻ hơn từ Meta, Samsung sẽ thúc đẩy thị trường không gian tính toán.

**3. Chip AI chuyên dụng**
NPU (Neural Processing Unit) sẽ xuất hiện trên mọi CPU/SoC cao cấp, giúp xử lý AI nhanh hơn và tiết kiệm điện hơn.

**4. Xe điện thông minh**
Tích hợp AI vào ô tô không còn là tương lai xa. Các tính năng lái tự động cấp độ 3 sẽ phổ biến hơn.

**5. Kết nối 6G (nghiên cứu)**
Các nước đầu tàu bắt đầu thử nghiệm 6G với tốc độ lý thuyết lên đến 1Tbps.`, category: 'Công nghệ', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80', featured: false, published: true, readTime: '10 phút đọc', likes: ['u1','u2','u3','u4'], comments: [], createdAt: '2024-11-20T11:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '6', title: 'Sự kiện triển lãm CES 2025 tại Las Vegas', excerpt: 'Những sản phẩm công nghệ đình đám ra mắt tại CES 2025.', content: `CES 2025 tại Las Vegas tiếp tục là sự kiện công nghệ lớn nhất hành tinh với hàng nghìn sản phẩm mới ra mắt.

**TV 8K thế hệ mới**
Samsung và LG ra mắt TV 8K với màn hình MicroLED khổng lồ, giá tiếp cận hơn thế hệ trước.

**Robot gia đình**
Samsung Bot Handy phiên bản thương mại hóa và nhiều robot phục vụ gia đình từ startup Nhật Bản.

**Laptop siêu mỏng AI**
Loạt laptop Copilot+ PC thế hệ 2 với chip Snapdragon X Elite và Intel Core Ultra Series 2 mỏng dưới 1cm.

**Xe điện concept**
Honda, Sony (AFEELA 2) và nhiều hãng khác trình làng concept xe điện tự lái tích hợp AI.

**Highlight của show:**
- Nvidia Project DIGITS — máy tính AI cá nhân 1 petaFLOP
- Samsung Galaxy Ring bản quốc tế
- LG transparent OLED TV 77 inch`, category: 'Sự kiện', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80', featured: false, published: true, readTime: '7 phút đọc', likes: ['u1','u2','u3','u4'], comments: [{user:{name:'Bảo'},text:'Ước gì được tham dự CES một lần!',createdAt:'2024-11-16T08:00:00Z'}], createdAt: '2024-11-15T09:30:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
  { _id: '7', title: 'Review tai nghe Sony WH-1000XM5', excerpt: 'Trải nghiệm thực tế với chiếc tai nghe chống ồn tốt nhất 2024 từ Sony.', content: `Sony WH-1000XM5 đã trị vì phân khúc tai nghe chống ồn cao cấp suốt 2 năm qua. Liệu nó còn xứng đáng vị trí này?

**Thiết kế**
Mỏng hơn, nhẹ hơn XM4. Chất liệu nhựa mờ cao cấp, đệm tai dày và mềm hơn. Tuy nhiên không thể gập phẳng như XM4 — bất tiện khi đựng vào túi nhỏ.

**Chống ồn (ANC)**
Đỉnh nhất phân khúc. 8 microphone, thuật toán HD Noise Cancelling Processor QN1 xử lý thời gian thực. Bay máy bay, tàu điện ngầm đều chặn gần như hoàn toàn.

**Âm thanh**
Driver 30mm mới với dải tần mở rộng. Bass chắc, mid rõ, treble không bị gắt. LDAC 990kbps cho trải nghiệm lossless với Android.

**Pin**
30 tiếng với ANC bật. Sạc nhanh 3 phút → nghe được 3 tiếng. Tuyệt vời.

**Giá: ~8.500.000đ tại TechParts**

**Điểm trừ:** Không chống nước, không gập phẳng.

**Kết luận:** Vẫn là vua phân khúc — đáng mua nếu bạn thường xuyên di chuyển và cần tập trung làm việc.`, category: 'Đánh giá', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&q=80', featured: true, published: true, readTime: '9 phút đọc', likes: ['u1','u2','u3','u4','u5','u6'], comments: [{user:{name:'Phúc'},text:'Đang dùng XM4 và cân nhắc lên đời.',createdAt:'2024-11-09T09:00:00Z'},{user:{name:'Nhi'},text:'ANC mạnh thật sự, tôi dùng khi làm việc rất hiệu quả.',createdAt:'2024-11-10T10:00:00Z'}], createdAt: '2024-11-08T16:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '8', title: 'Tin tức: NVIDIA ra mắt GPU RTX 5090', excerpt: 'Card đồ họa mạnh nhất lịch sử NVIDIA chính thức ra mắt.', content: `NVIDIA vừa chính thức công bố dòng GPU GeForce RTX 50 series tại CES 2025, với flagship RTX 5090 phá vỡ mọi kỷ lục hiệu năng.

**Thông số RTX 5090:**
- 21.760 CUDA Cores (tăng 32% so với 4090)
- 32GB GDDR7 512-bit
- Băng thông bộ nhớ: 1.79 TB/s
- TGP: 575W
- Công nghệ: Blackwell architecture, DLSS 4 Multi-Frame Generation

**DLSS 4 — Cuộc cách mạng AI**
Multi-Frame Generation có thể tạo ra đến 3 frame AI cho mỗi frame thực, đẩy FPS lên gấp 4-8 lần so với native rendering. RTX 4080 + DLSS 4 thậm chí vượt RTX 4090 native.

**Giá:**
RTX 5090: ~$1.999 (khoảng 50 triệu đồng)
RTX 5080: ~$999
RTX 5070 Ti: ~$749

**Ngày bán:** Cuối tháng 1/2025 tại Mỹ, Q1/2025 tại Việt Nam.

TechParts sẽ cập nhật ngay khi hàng về kho. Đăng ký nhận thông báo!`, category: 'Tin tức', image: 'https://images.unsplash.com/photo-1591405351990-4726e331f141?w=1200&q=80', featured: false, published: true, readTime: '5 phút đọc', likes: ['u1'], comments: [], createdAt: '2024-11-01T12:00:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
]

const CATE_COLORS = {
  'Công nghệ': 'bg-blue-100 text-blue-700',
  'Tin tức': 'bg-purple-100 text-purple-700',
  'Hướng dẫn': 'bg-green-100 text-green-700',
  'Đánh giá': 'bg-orange-100 text-orange-700',
  'Khuyến mãi': 'bg-red-100 text-red-700',
  'Sự kiện': 'bg-yellow-100 text-yellow-700',
}

function formatDate(str) {
  const d = new Date(str)
  return `${d.getDate()} tháng ${d.getMonth() + 1}, ${d.getFullYear()}`
}

// Render nội dung markdown đơn giản (bold, paragraph)
function renderContent(text) {
  if (!text) return null
  return text.split('\n\n').map((block, i) => {
    const parts = block.split(/(\*\*[^*]+\*\*)/).map((part, j) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={j} className="font-bold text-gray-900">{part.slice(2, -2)}</strong>
      }
      return part
    })
    const isHeading = block.startsWith('**') && block.endsWith('**') && !block.includes('\n')
    if (isHeading) {
      return <h3 key={i} className="text-lg font-bold text-gray-900 mt-6 mb-2">{block.slice(2, -2)}</h3>
    }
    return <p key={i} className="text-gray-700 leading-relaxed mb-4">{parts}</p>
  })
}

export default function BlogDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { publishedPosts, loading, getPost } = usePosts()
  const [copied, setCopied] = useState(false)

  useEffect(() => { window.scrollTo(0, 0) }, [id])

  // Lấy bài viết từ context — nếu thiếu content thì lấy từ MOCK_POSTS_DETAIL
  const ctxPost = getPost(id)
  const detailFallback = MOCK_POSTS_DETAIL.find(p => p._id === id)
  const post = ctxPost
    ? { ...detailFallback, ...ctxPost, content: ctxPost.content || detailFallback?.content }
    : null

  const related = post
    ? publishedPosts.filter(p => p._id !== id && p.category === post.category).slice(0, 3)
    : []

  function handleCopy() {
    navigator.clipboard.writeText(window.location.href)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <div className="max-w-3xl mx-auto px-6 py-12 w-full flex-1">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-gray-200 rounded w-1/4" />
            <div className="h-10 bg-gray-200 rounded w-5/6" />
            <div className="h-4 bg-gray-200 rounded w-1/3" />
            <div className="aspect-[16/7] bg-gray-200 rounded-2xl" />
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-4 bg-gray-200 rounded" style={{ width: `${70 + Math.random() * 30}%` }} />
            ))}
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center py-20 text-center px-6">
          <BookOpen size={56} className="text-gray-300 mb-4" />
          <h2 className="text-xl font-bold text-gray-700 mb-2">Không tìm thấy bài viết</h2>
          <p className="text-gray-400 mb-6">Bài viết này không tồn tại hoặc đã bị xóa.</p>
          <Link to="/blog" className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-cyan-500 text-white font-medium rounded-full text-sm">
            Quay lại Blog
          </Link>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      {/* Breadcrumb */}
      <div className="max-w-4xl mx-auto px-6 sm:px-8 py-4 w-full">
        <div className="flex items-center gap-1.5 text-sm text-gray-400">
          <Link to="/" className="hover:text-orange-500 transition-colors">Trang chủ</Link>
          <ChevronRight size={13} />
          <Link to="/blog" className="hover:text-orange-500 transition-colors">Blog</Link>
          <ChevronRight size={13} />
          <span className="text-gray-600 truncate">{post.title}</span>
        </div>
      </div>

      <main className="max-w-4xl mx-auto px-6 sm:px-8 pb-16 w-full flex-1">
        {/* Back */}
        <button onClick={() => navigate('/blog')}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-orange-600 transition-colors mb-6">
          <ArrowLeft size={15} /> Quay lại Blog
        </button>

        <article>
          {/* Category + Featured badge */}
          <div className="flex items-center gap-2 mb-4">
            <span className={`text-xs font-medium px-3 py-1 rounded-full ${CATE_COLORS[post.category] || 'bg-gray-100 text-gray-600'}`}>
              {post.category}
            </span>
            {post.featured && (
              <span className="text-xs font-medium px-3 py-1 rounded-full bg-orange-100 text-orange-600 flex items-center gap-1">
                <Star size={10} className="fill-orange-500" /> Nổi bật
              </span>
            )}
          </div>

          {/* Title */}
          <h1 className="text-3xl font-extrabold text-gray-900 leading-tight mb-4">{post.title}</h1>

          {/* Meta */}
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-6 pb-6 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {post.author?.name?.[0] || 'A'}
              </div>
              <div>
                <div className="text-sm font-medium text-gray-800">{post.author?.name || 'Admin'}</div>
                {post.author?.bio && <div className="text-xs text-gray-400">{post.author.bio}</div>}
              </div>
            </div>
            <span className="text-gray-300">|</span>
            <span>{formatDate(post.createdAt)}</span>
            <span className="flex items-center gap-1"><Clock size={13} />{post.readTime}</span>
            <span className="flex items-center gap-1"><Heart size={13} />{post.likes?.length || 0} lượt thích</span>
            <span className="flex items-center gap-1"><MessageCircle size={13} />{post.comments?.length || 0} bình luận</span>
          </div>

          {/* Cover image */}
          {post.image && (
            <div className="rounded-2xl overflow-hidden mb-8 shadow-lg aspect-[16/7]">
              <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Excerpt highlight */}
          <div className="bg-gradient-to-r from-orange-50 to-cyan-50 border-l-4 border-orange-400 rounded-r-xl px-5 py-4 mb-8 italic text-gray-600">
            {post.excerpt}
          </div>

          {/* Content */}
          <div className="prose max-w-none text-gray-700 leading-relaxed">
            {renderContent(post.content)}
          </div>

          {/* Tags + Share */}
          <div className="flex items-center justify-between flex-wrap gap-4 mt-10 pt-8 border-t border-gray-200">
            <div className="flex items-center gap-2 flex-wrap">
              <Tag size={14} className="text-gray-400" />
              <span className={`text-xs font-medium px-3 py-1 rounded-full ${CATE_COLORS[post.category] || 'bg-gray-100 text-gray-600'}`}>
                {post.category}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Chia sẻ:</span>
              <button onClick={handleCopy}
                className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-xl text-xs text-gray-600 hover:bg-orange-50 hover:border-orange-300 transition-all">
                {copied ? <><CheckCheck size={13} className="text-green-500" />Đã copy</> : <><Copy size={13} />Copy link</>}
              </button>
              <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`}
                target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white rounded-xl text-xs hover:bg-blue-700 transition-colors">
                <Share2 size={13} />Facebook
              </a>
            </div>
          </div>

          {/* Comments */}
          {post.comments?.length > 0 && (
            <div className="mt-10">
              <h3 className="text-base font-bold text-gray-900 mb-5 flex items-center gap-2">
                <MessageCircle size={16} className="text-orange-500" />
                Bình luận ({post.comments.length})
              </h3>
              <div className="space-y-4">
                {post.comments.map((c, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-8 h-8 bg-gradient-to-br from-gray-300 to-gray-400 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                      {c.user?.name?.[0] || 'U'}
                    </div>
                    <div className="bg-gray-50 rounded-2xl px-4 py-3 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-800">{c.user?.name || 'Người dùng'}</span>
                        <span className="text-xs text-gray-400">{formatDate(c.createdAt)}</span>
                      </div>
                      <p className="text-sm text-gray-600">{c.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </article>

        {/* Related posts */}
        {related.length > 0 && (
          <div className="mt-14">
            <h3 className="text-lg font-bold text-gray-900 mb-5">Bài viết liên quan</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {related.map(rp => (
                <Link key={rp._id} to={`/blog/${rp._id}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-md hover:scale-[1.01] transition-all group">
                  <div className="aspect-[16/9] overflow-hidden bg-gray-100">
                    {rp.image
                      ? <img src={rp.image} alt={rp.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      : <div className="w-full h-full flex items-center justify-center"><BookOpen size={24} className="text-gray-300" /></div>}
                  </div>
                  <div className="p-4">
                    <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${CATE_COLORS[rp.category] || 'bg-gray-100 text-gray-600'}`}>{rp.category}</span>
                    <h4 className="text-sm font-semibold text-gray-900 mt-2 line-clamp-2 group-hover:text-orange-600 transition-colors">{rp.title}</h4>
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                      <Clock size={11} />{rp.readTime}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
