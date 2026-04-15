import { createContext, useContext, useState, useEffect } from 'react'
import { postAPI } from '../services/api'

const MOCK_POSTS = [
  { _id: '1', title: 'Top 5 laptop gaming tốt nhất 2024', excerpt: 'Tổng hợp các dòng laptop gaming hiệu năng cao, phù hợp cho cả game thủ chuyên nghiệp và bán chuyên.', content: `Trong năm 2024, thị trường laptop gaming đã chứng kiến sự bùng nổ mạnh mẽ với nhiều mẫu máy đột phá từ các thương hiệu hàng đầu như ASUS ROG, MSI, Acer Predator và Lenovo Legion.\n\n**1. ASUS ROG Zephyrus G16 (2024)**\nĐây là chiếc laptop gaming mỏng nhất trong phân khúc hiệu năng cao. Được trang bị chip Intel Core Ultra 9 185H cùng GPU RTX 4090, màn hình OLED 240Hz sắc nét tuyệt vời. Pin trâu hơn thế hệ trước đến 20%.\n\n**2. MSI Titan GT77 HX**\nDành cho những ai không cần di chuyển nhiều nhưng muốn hiệu năng tối đa. Core i9-13980HX + RTX 4090 165W TGP là combo cực kỳ mạnh mẽ.\n\n**3. Acer Predator Helios 16**\nVới mức giá hợp lý hơn, Helios 16 cung cấp RTX 4070 + Core i7-13700HX cùng màn hình Mini-LED 165Hz.\n\n**4. Lenovo Legion Pro 7i Gen 8**\nThiết kế thanh lịch, hệ thống tản nhiệt Coldfront 5.0 cực kỳ hiệu quả. GPU RTX 4080 với TGP cao nhất phân khúc.\n\n**5. Razer Blade 16 (2024)**\nPremium nhất trong danh sách. Khung nhôm CNC, màn hình Dual Mode 4K/240Hz độc quyền.\n\n**Kết luận**\nTùy vào ngân sách và nhu cầu, mỗi mẫu trên đều có điểm mạnh riêng. Nếu muốn cân bằng giữa hiệu năng và giá cả, Acer Predator Helios 16 là lựa chọn đáng cân nhắc nhất.`, category: 'Đánh giá', image: 'https://images.unsplash.com/photo-1593640408182-31c228bcc7df?w=800&q=80', featured: true, published: true, readTime: '8 phút đọc', likes: ['u1','u2','u3','u4','u5'], comments: [{_id:'c1', user:{name:'Minh Tuấn'},userName:'Minh Tuấn',text:'Bài viết rất hay, cảm ơn tác giả!',createdAt:'2024-12-16T08:00:00Z'},{_id:'c2',user:{name:'Thu Hà'},userName:'Thu Hà',text:'Mình đang phân vân giữa ASUS và MSI, bài này giúp ích nhiều quá.',createdAt:'2024-12-17T10:30:00Z'}], createdAt: '2024-12-15T09:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '2', title: 'Hướng dẫn chọn mua RAM cho PC', excerpt: 'Những tiêu chí cần lưu ý khi chọn mua RAM: tốc độ, dung lượng, và khả năng tương thích bo mạch chủ.', content: `RAM là một trong những linh kiện quan trọng nhất ảnh hưởng đến hiệu suất hệ thống.\n\n**1. DDR4 hay DDR5?**\nDDR5 là thế hệ mới nhất với băng thông cao hơn, tiết kiệm điện hơn. DDR4 vẫn là lựa chọn tốt nếu bo mạch chủ của bạn hỗ trợ.\n\n**2. Dung lượng cần thiết**\nGaming cơ bản: 16GB (2x8GB). Gaming + streaming: 32GB. Workstation, render: 64GB+.\n\n**3. Tốc độ (MHz)**\nVới DDR4: 3200MHz là điểm ngọt. 3600MHz nếu CPU là AMD Ryzen. Với DDR5: 5600MHz trở lên.\n\n**4. Dual Channel quan trọng**\nLuôn dùng 2 thanh RAM thay vì 1 thanh dung lượng lớn. Dual channel tăng băng thông gần gấp đôi.\n\n**5. Timing và Latency**\nCL16 trở xuống là tốt. Số nhỏ hơn = nhanh hơn.\n\n**Gợi ý sản phẩm tại TechParts:**\nCorsair Vengeance DDR5 32GB 5600MHz, G.Skill Trident Z5 64GB DDR5 6000MHz.`, category: 'Hướng dẫn', image: 'https://images.unsplash.com/photo-1562976540-1502c2145851?w=800&q=80', featured: false, published: true, readTime: '6 phút đọc', likes: ['u1','u2'], comments: [{_id:'c3',user:{name:'Long Phạm'},userName:'Long Phạm',text:'Cảm ơn, bài này giải thích rõ hơn nhiều nguồn khác.',createdAt:'2024-12-11T09:00:00Z'}], createdAt: '2024-12-10T10:30:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
  { _id: '3', title: 'Khuyến mãi Tết 2025 - Giảm đến 50%', excerpt: 'Siêu sale Tết Nguyên Đán 2025 với hàng ngàn sản phẩm công nghệ giảm giá sâu, quà tặng hấp dẫn.', content: `Chào mừng năm mới Ất Tỵ 2025! TechParts chính thức khởi động chương trình khuyến mãi Tết lớn nhất năm.\n\n**Thời gian: 20/01 – 02/02/2025**\n\n**Danh mục giảm giá:**\nLaptop & PC: Giảm 15–30%. RAM & Storage: Giảm 20–40%. Tai nghe & Phụ kiện: Giảm 30–50%.\n\n**Quà tặng kèm:**\nĐơn hàng từ 2 triệu → Balo laptop Samsonite. Đơn hàng từ 5 triệu → Tai nghe Sony WH-CH520.\n\n**Miễn phí vận chuyển toàn quốc** cho đơn từ 500K trong suốt chương trình.`, category: 'Khuyến mãi', image: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80', featured: true, published: true, readTime: '3 phút đọc', likes: ['u1','u2','u3','u4','u5','u6','u7','u8'], comments: [{_id:'c4',user:{name:'Lan Anh'},userName:'Lan Anh',text:'Mong sale sớm đến quá!',createdAt:'2024-12-06T08:00:00Z'}], createdAt: '2024-12-05T08:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '4', title: 'So sánh iPhone 16 vs Samsung S24', excerpt: 'Đánh giá chi tiết hai flagship hàng đầu năm 2024: camera, hiệu năng, pin và giá trị đồng tiền.', content: `Hai flagship đình đám nhất năm 2024 đối đầu trực tiếp.\n\n**Camera:**\niPhone 16 với chip A18 và camera 48MP. Samsung S24 Ultra với 200MP zoom quang học 10x.\n\n**Hiệu năng:**\nApple A18 Bionic dẫn đầu single-core. Snapdragon 8 Gen 3 mạnh hơn ở đa nhân.\n\n**Pin:**\nSamsung thắng với pin 5000mAh và sạc nhanh 45W.\n\n**Giá:**\niPhone 16: từ 22.000.000đ | Samsung S24: từ 19.000.000đ\n\n**Kết luận:** iOS ecosystem → chọn iPhone. Muốn camera zoom khủng + pin trâu → Samsung S24 Ultra.`, category: 'Đánh giá', image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=800&q=80', featured: false, published: true, readTime: '12 phút đọc', likes: ['u1','u2','u3'], comments: [{_id:'c5',user:{name:'Khánh'},userName:'Khánh',text:'Vẫn trung thành iPhone!',createdAt:'2024-11-29T08:00:00Z'}], createdAt: '2024-11-28T14:00:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
  { _id: '5', title: 'Xu hướng công nghệ 2025', excerpt: 'AI, AR/VR, xe điện thông minh và nhiều xu hướng công nghệ nổi bật sẽ bùng nổ trong năm 2025.', content: `2025 hứa hẹn là năm bùng nổ công nghệ với nhiều thay đổi mang tính cách mạng.\n\n**1. AI tích hợp vào mọi thiết bị**\nTừ smartphone, laptop đến TV — AI sẽ hiện diện khắp nơi.\n\n**2. AR/VR chính thống**\nApple Vision Pro thế hệ 2 và các kính AR giá rẻ hơn từ Meta, Samsung.\n\n**3. Chip AI chuyên dụng**\nNPU sẽ xuất hiện trên mọi CPU/SoC cao cấp, giúp xử lý AI nhanh và tiết kiệm điện.\n\n**4. Xe điện thông minh**\nTích hợp AI vào ô tô không còn là tương lai xa.\n\n**5. Kết nối 6G (nghiên cứu)**\nCác nước đầu tàu bắt đầu thử nghiệm 6G với tốc độ lý thuyết lên đến 1Tbps.`, category: 'Công nghệ', image: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80', featured: false, published: true, readTime: '10 phút đọc', likes: ['u1','u2','u3','u4'], comments: [], createdAt: '2024-11-20T11:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '6', title: 'Sự kiện triển lãm CES 2025 tại Las Vegas', excerpt: 'Những sản phẩm công nghệ đình đám ra mắt tại CES 2025: TV 8K, robot gia đình, và laptop siêu mỏng.', content: `CES 2025 tại Las Vegas tiếp tục là sự kiện công nghệ lớn nhất hành tinh.\n\n**TV 8K thế hệ mới**\nSamsung và LG ra mắt TV 8K với màn hình MicroLED khổng lồ.\n\n**Robot gia đình**\nSamsung Bot Handy phiên bản thương mại và nhiều robot từ startup Nhật Bản.\n\n**Laptop siêu mỏng AI**\nLoạt laptop Copilot+ PC thế hệ 2 với chip Snapdragon X Elite, mỏng dưới 1cm.\n\n**Highlight:**\nNvidia Project DIGITS — máy tính AI cá nhân 1 petaFLOP. Samsung Galaxy Ring bản quốc tế.`, category: 'Sự kiện', image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&q=80', featured: false, published: true, readTime: '7 phút đọc', likes: ['u1','u2','u3','u4'], comments: [{_id:'c6',user:{name:'Bảo'},userName:'Bảo',text:'Ước gì được tham dự CES một lần!',createdAt:'2024-11-16T08:00:00Z'}], createdAt: '2024-11-15T09:30:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
  { _id: '7', title: 'Review tai nghe Sony WH-1000XM5', excerpt: 'Trải nghiệm thực tế với chiếc tai nghe chống ồn tốt nhất 2024 từ Sony - âm thanh, thiết kế và pin.', content: `Sony WH-1000XM5 đã trị vì phân khúc tai nghe chống ồn cao cấp suốt 2 năm qua.\n\n**Thiết kế**\nMỏng hơn, nhẹ hơn XM4. Đệm tai dày và mềm hơn.\n\n**Chống ồn (ANC)**\nĐỉnh nhất phân khúc. 8 microphone, thuật toán HD Noise Cancelling Processor QN1.\n\n**Âm thanh**\nDriver 30mm mới. Bass chắc, mid rõ, treble không bị gắt. LDAC 990kbps cho trải nghiệm lossless.\n\n**Pin**\n30 tiếng với ANC bật. Sạc nhanh 3 phút → nghe được 3 tiếng.\n\n**Giá: ~8.500.000đ tại TechParts**\n\n**Kết luận:** Vẫn là vua phân khúc — đáng mua nếu bạn thường xuyên di chuyển.`, category: 'Đánh giá', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&q=80', featured: true, published: true, readTime: '9 phút đọc', likes: ['u1','u2','u3','u4','u5','u6'], comments: [{_id:'c7',user:{name:'Phúc'},userName:'Phúc',text:'Đang dùng XM4 và cân nhắc lên đời.',createdAt:'2024-11-09T09:00:00Z'}], createdAt: '2024-11-08T16:00:00Z', author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' } },
  { _id: '8', title: 'Tin tức: NVIDIA ra mắt GPU RTX 5090', excerpt: 'Card đồ họa mạnh nhất lịch sử NVIDIA chính thức ra mắt với hiệu năng vượt trội và mức giá cao kỷ lục.', content: `NVIDIA vừa chính thức công bố dòng GPU GeForce RTX 50 series tại CES 2025.\n\n**Thông số RTX 5090:**\n21.760 CUDA Cores, 32GB GDDR7 512-bit, Băng thông: 1.79 TB/s, TGP: 575W.\n\n**DLSS 4 — Cuộc cách mạng AI**\nMulti-Frame Generation tạo ra đến 3 frame AI cho mỗi frame thực, đẩy FPS lên gấp 4-8 lần.\n\n**Giá:**\nRTX 5090: ~$1.999 | RTX 5080: ~$999 | RTX 5070 Ti: ~$749\n\n**Ngày bán:** Q1/2025 tại Việt Nam. TechParts sẽ cập nhật ngay khi hàng về kho!`, category: 'Tin tức', image: 'https://images.unsplash.com/photo-1591405351990-4726e331f141?w=800&q=80', featured: false, published: true, readTime: '5 phút đọc', likes: ['u1'], comments: [], createdAt: '2024-11-01T12:00:00Z', author: { name: 'Editor', bio: 'Kỹ sư phần cứng tại TechParts' } },
]

const PostsContext = createContext(null)

const LS_KEY = 'techparts_posts'

function saveToLS(posts) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(posts)) } catch {}
}

function loadFromLS() {
  try {
    const raw = localStorage.getItem(LS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null
  } catch { return null }
}

// Kiểm tra ID có phải MongoDB ObjectId hợp lệ không
function isMongoId(id) {
  return typeof id === 'string' && /^[a-f\d]{24}$/i.test(id)
}

export function PostsProvider({ children }) {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  // Theo dõi xem đang dùng DB hay local (mock/localStorage)
  const [usingDB, setUsingDB] = useState(false)

  useEffect(() => {
    setLoading(true)
    postAPI.getAll({ limit: 100 })
      .then(res => {
        const raw = res.data?.posts ?? res.data
        const list = Array.isArray(raw) ? raw : []
        if (list.length > 0) {
          setPosts(list)
          setUsingDB(true)
          // Xóa localStorage khi đã có dữ liệu từ DB
          try { localStorage.removeItem(LS_KEY) } catch {}
        } else {
          // Không có dữ liệu từ DB → dùng localStorage hoặc mock
          const cached = loadFromLS()
          setPosts(cached || MOCK_POSTS)
          setUsingDB(false)
        }
      })
      .catch(() => {
        const cached = loadFromLS()
        setPosts(cached || MOCK_POSTS)
        setUsingDB(false)
      })
      .finally(() => setLoading(false))
  }, [])

  // Lưu localStorage mỗi khi posts thay đổi (chỉ khi không dùng DB)
  useEffect(() => {
    if (!loading && !usingDB && posts.length > 0) {
      saveToLS(posts)
    }
  }, [posts, loading, usingDB])

  async function addPost(data) {
    const newPost = {
      ...data,
      _id: Date.now().toString(),
      likes: [],
      comments: [],
      createdAt: new Date().toISOString(),
      author: { name: 'Admin', bio: 'Chuyên gia công nghệ tại TechParts' },
    }
    if (usingDB) {
      try {
        const res = await postAPI.create(data)
        const created = res.data?.post || res.data || newPost
        setPosts(prev => [created, ...prev])
        return created
      } catch {}
    }
    setPosts(prev => [newPost, ...prev])
    return newPost
  }

  async function updatePost(id, data) {
    // Cập nhật UI ngay lập tức
    setPosts(prev => prev.map(p => p._id === id ? { ...p, ...data } : p))

    if (usingDB && isMongoId(id)) {
      try {
        const res = await postAPI.update(id, data)
        const updated = res.data?.post || res.data
        if (updated) {
          setPosts(prev => prev.map(p => p._id === id ? { ...p, ...updated } : p))
        }
      } catch {}
    }
  }

  async function deletePost(id) {
    setPosts(prev => prev.filter(p => p._id !== id))

    if (usingDB && isMongoId(id)) {
      try { await postAPI.delete(id) } catch {}
    }
  }

  // Toggle like cho bài viết
  async function likePost(id, userId) {
    // Cập nhật optimistic UI
    setPosts(prev => prev.map(p => {
      if (p._id !== id) return p
      const likes = p.likes || []
      const alreadyLiked = likes.includes(userId)
      return {
        ...p,
        likes: alreadyLiked ? likes.filter(uid => uid !== userId) : [...likes, userId]
      }
    }))

    if (usingDB && isMongoId(id)) {
      try {
        const res = await postAPI.like(id)
        // Cập nhật lại với count chính xác từ server
        const { likes: likeCount } = res.data
        setPosts(prev => prev.map(p => {
          if (p._id !== id) return p
          // Giữ liked state như optimistic, chỉ dùng count nếu cần
          return p
        }))
        return likeCount
      } catch {}
    }
  }

  // Thêm bình luận
  async function addComment(postId, text, user) {
    const tempComment = {
      _id: Date.now().toString(),
      user: { _id: user?._id, name: user?.ho_ten || user?.name || 'Bạn' },
      userName: user?.ho_ten || user?.name || 'Bạn',
      text,
      createdAt: new Date().toISOString(),
    }

    // Cập nhật UI ngay
    setPosts(prev => prev.map(p =>
      p._id === postId
        ? { ...p, comments: [...(p.comments || []), tempComment] }
        : p
    ))

    if (usingDB && isMongoId(postId)) {
      try {
        const res = await postAPI.addComment(postId, text)
        const { comment: serverComment } = res.data
        // Thay thế tempComment bằng comment từ server
        setPosts(prev => prev.map(p => {
          if (p._id !== postId) return p
          return {
            ...p,
            comments: p.comments.map(c =>
              c._id === tempComment._id ? { ...serverComment, user: { name: serverComment.user?.name || tempComment.userName } } : c
            )
          }
        }))
        return serverComment
      } catch {
        // Rollback nếu lỗi
        setPosts(prev => prev.map(p =>
          p._id === postId
            ? { ...p, comments: (p.comments || []).filter(c => c._id !== tempComment._id) }
            : p
        ))
        throw new Error('Không thể gửi bình luận')
      }
    }
    return tempComment
  }

  // Xóa bình luận
  async function deleteComment(postId, commentId) {
    setPosts(prev => prev.map(p =>
      p._id === postId
        ? { ...p, comments: (p.comments || []).filter(c => c._id !== commentId) }
        : p
    ))

    if (usingDB && isMongoId(postId)) {
      try { await postAPI.deleteComment(postId, commentId) } catch {}
    }
  }

  function getPost(id) {
    return posts.find(p => p._id === id) || null
  }

  // Chỉ bài đã xuất bản → dành cho phía khách hàng
  const publishedPosts = posts.filter(p => p.published !== false)

  return (
    <PostsContext.Provider value={{
      posts, publishedPosts, loading,
      addPost, updatePost, deletePost,
      likePost, addComment, deleteComment,
      getPost,
    }}>
      {children}
    </PostsContext.Provider>
  )
}

export function usePosts() {
  return useContext(PostsContext)
}
