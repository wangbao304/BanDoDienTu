// Câu trả lời có sẵn (không gọi AI): chào hỏi, cảm ơn, ngoài lề, khi AI lỗi... Prompt gửi AI nằm ở prompts.js
import { pick, normalizeText } from './text.js'

// ─── "Hồn" của bot: câu ngoài lề, mẹo nhỏ cho dân làm mạch ───────
export const MAKER_TIPS = [
  'Tiện nhắc: chân GPIO của ESP32 chạy mức 3.3V, đừng nối thẳng 5V vào kẻo cháy chip đó.',
  'Tiện nhắc: hàn xong nhớ soi kỹ có chập chân không rồi hẵng cấp nguồn, tiết kiệm được cả một con chip.',
  'Mẹo nhỏ: mạch chạy chập chờn thì kiểm tra nguồn trước, rất nhiều ca là do nguồn yếu chứ không phải code sai.',
  'Mẹo nhỏ: nhớ nối chung GND giữa các module, thiếu cái này là kiểu gì cũng đọc ra số liệu lung tung.',
  'Lời khuyên thật lòng: mua dư vài con trở với dây jumper, lúc cần mới thấy quý.',
  'Tip nhỏ: đọc datasheet trước khi cắm, mất 5 phút mà đỡ mất nguyên buổi tối ngồi debug.',
]

// Giờ hiện tại theo múi giờ Việt Nam (0-23)
export function getVietnamHour() {
  const hour = new Intl.DateTimeFormat('en-GB', {
    hour: 'numeric',
    hour12: false,
    timeZone: 'Asia/Ho_Chi_Minh',
  }).format(new Date())
  return Number(hour) % 24
}

// Câu chào có thêm một chút ngoài lề theo khung giờ
export function buildGreeting() {
  const h = getVietnamHour()
  const byTime =
    h < 5
      ? [
        'Khuya rồi mà vẫn mày mò mạch, đúng chất dân làm điện tử luôn. Bạn đang tìm linh kiện gì để mình xem giúp nhé?',
        'Giờ này còn thức là chắc dự án đang vào đoạn hay rồi nhỉ? TechParts nghe đây, bạn cần gì cứ nói.',
      ]
      : h < 11
        ? [
          'Chào buổi sáng! Cà phê xong chưa, hay vừa cầm mỏ hàn lên là nhắn mình luôn? Bạn cần tìm gì nè?',
          'Sáng sớm đã lo dự án, mình nể đó. Bạn đang cần linh kiện gì vậy?',
        ]
        : h < 14
          ? [
            'Chào bạn, giờ nghỉ trưa mà vẫn ghé cửa hàng linh kiện, chắc dự án đang ngứa tay lắm. Bạn cần tìm gì?',
          ]
          : h < 18
            ? [
              'Chào bạn! Buổi chiều là lúc hợp để mày mò mạch lắm. Hôm nay bạn định làm gì vậy?',
            ]
            : [
              'Chào bạn, tối rồi, giờ vàng của dân làm mạch đây. Bạn đang định làm dự án gì thế?',
            ]

  return pick([
    ...byTime,
    'Chào bạn! TechParts nghe đây, bạn đang tìm linh kiện gì để mình xem giúp nhé?',
    'Hi bạn, hôm nay bạn định làm dự án gì vậy? Nói mình nghe thử.',
  ])
}

export const ASK_WHICH_PRODUCT = 'Bạn đang hỏi về món nào vậy? Nói tên hoặc mã sản phẩm giúp mình nhé, mình xem liền.'

// Trả lời công dụng sản phẩm từ mô tả trong DB khi không gọi được AI
export function describeProductWithoutAI(products) {
  const p = products[0]
  if (!p) return ASK_WHICH_PRODUCT
  const desc = p.mo_ta?.trim()
  if (desc) {
    return `**${p.ten_san_pham}**: ${desc}\n\nMuốn biết kỹ hơn về cách đấu nối hay thông số, bạn bấm "Xem" ở thẻ sản phẩm hoặc mở datasheet nhé.`
  }
  return `Mô tả chi tiết của ${p.ten_san_pham} mình chưa có sẵn. Bạn bấm "Xem" ở thẻ sản phẩm để đọc thông tin đầy đủ, hoặc kể mình nghe bạn định dùng cho dự án gì, mình tư vấn thêm nhé.`
}

// ─── Câu ngoài lề: đáp như nhân viên shop thật ───────────────────
// Dùng khi không gọi được AI. Ngắn, tự nhiên, rồi kéo nhẹ về chuyện cửa hàng.
export function replyOffTopic(message) {
  const m = normalizeText(message)

  // "bạn nghe tôi nói không", "còn đó không": khách kiểm tra bot còn hoạt động
  if (/\b(?:nghe .{0,15}(?:khong|ko|k)\b|(?:con|co|o) (?:do|day) (?:khong|ko)|ban oi|hieu (?:toi|minh|em) (?:noi|hoi)|tra loi di)\b/.test(m)) {
    return pick([
      'Mình nghe đây nè! Bạn cần tìm linh kiện, hỏi giá hay hỏi về đơn hàng cứ nói nhé.',
      'Có, mình vẫn ở đây. Bạn đang cần gì, nói mình nghe thử?',
    ])
  }

  if (/\b(?:thoi tiet|troi (?:mua|nang|nong|lanh|dep)|nhiet do|du bao|co mua khong)\b/.test(m)) {
    return pick([
      'Thời tiết thì mình không rành, bạn xem app cho chuẩn nha. Mà trời ẩm hay mưa thì nhớ che mạch cẩn thận, nước vào là cháy đó. Bạn đang cần tìm linh kiện gì không?',
      'Ngồi trong shop nên mình cũng không biết ngoài trời ra sao nữa, bạn nhìn ra cửa sổ cho nhanh nè. Còn linh kiện thì cứ hỏi mình, bạn đang làm dự án gì vậy?',
    ])
  }

  if (/\b(?:ban la (?:nguoi|bot|ai)|nguoi that|chatbot|ban co phai|bot phai khong)\b/.test(m)) {
    return pick([
      'Mình là chatbot của TechParts, không phải người thật đâu bạn. Nhưng chuyện chọn linh kiện thì mình tư vấn nghiêm túc lắm. Bạn đang cần gì?',
      'Mình là chatbot hỗ trợ của TechParts nha. Có gì về linh kiện, giá hay đơn hàng bạn cứ hỏi, nếu mình không chắc thì mình sẽ nói thẳng.',
    ])
  }

  if (/\b(?:an com|an chua|ngu chua|an sang|an trua|an toi)\b/.test(m)) {
    return pick([
      'Mình là chatbot nên không phải ăn uống gì, nhưng cảm ơn bạn đã quan tâm nha. Còn bạn, hôm nay làm dự án tới đâu rồi?',
      'Cảm ơn bạn đã hỏi thăm, mình là chatbot nên khỏi lo chuyện ăn uống. Bạn nhớ ăn uống đầy đủ rồi hẵng cầm mỏ hàn nhé.',
    ])
  }

  if (/\b(?:khoe khong|khoe ko|dang lam gi|lam gi do|the nao roi)\b/.test(m)) {
    return pick([
      'Mình ổn, cảm ơn bạn đã hỏi thăm. Mình đang ngồi đây chờ khách nè. Bạn ghé shop tìm linh kiện hay chỉ xem thử vậy?',
      'Mình khỏe, cảm ơn bạn. Hôm nay bạn đang làm dự án gì, kể mình nghe thử?',
    ])
  }

  if (/\b(?:ke chuyen|chuyen cuoi|noi dua|dua di)\b/.test(m)) {
    return pick([
      'Chuyện dân làm mạch nè: hỏi bao giờ mạch chạy được thì trả lời "khi nào hết cắm nhầm chân". Bạn đang cần tìm linh kiện gì không?',
      'Mình kể chuyện thật: mạch chạy ngon lúc test, đem đi khoe thì tắt ngúm. Ai làm điện tử cũng từng qua. Bạn đang làm dự án gì vậy?',
    ])
  }

  if (/\b(?:gioi qua|hay qua|de thuong|duyet|tuyet voi|xin that)\b/.test(m)) {
    return pick([
      'Cảm ơn bạn, được khen mình vui lắm. Bạn cần mình tìm giúp linh kiện gì không?',
      'Hì, cảm ơn bạn nha. Bạn cứ nói dự án đang làm, mình tư vấn tiếp.',
    ])
  }

  // Tin nhắn quá ngắn / gõ lệch: hỏi lại nhẹ nhàng, đừng nói "không rành"
  if (m.replace(/\s/g, '').length <= 5) {
    return pick([
      'Mình chưa hiểu bạn nhắn gì, bạn nói lại giúp mình nhé. Bạn đang cần tìm linh kiện gì không?',
      'Hơi ngắn quá nên mình chưa bắt được ý bạn. Bạn muốn hỏi về linh kiện, giá hay đơn hàng vậy?',
    ])
  }

  return pick([
    'Chuyện này mình không rành thiệt, chuyên môn của mình chỉ nằm ở linh kiện điện tử thôi. Bạn có đang làm dự án nào cần tư vấn không?',
    'Mảng đó mình không rành nên không dám nói bừa. Còn linh kiện, giá hay đơn hàng thì hỏi mình thoải mái nhé.',
    'Cái này nằm ngoài chuyên môn của mình rồi bạn ơi. Mình rành nhất là Arduino, ESP32, cảm biến với mấy món linh kiện, bạn cần tìm gì không?',
  ])
}

// ─── Các câu trả lời có sẵn, không cần gọi AI ────────────────────
export function replyThanks() {
  const base = pick([
    'Không có gì đâu bạn, cần gì cứ nhắn mình nhé!',
    'Cảm ơn bạn đã ghé TechParts, chúc dự án chạy một phát ăn ngay, không cháy con nào nha.',
    'Ok bạn, khi nào cần thêm linh kiện cứ nhắn mình. Làm mạch vui nhé!',
    'Vui được giúp bạn! Có gì trục trặc lúc lắp ráp cứ quay lại hỏi mình.',
  ])
  // Khoảng một nửa số lần có thêm mẹo nhỏ tiễn khách
  const tip = Math.random() < 0.5 ? ` ${pick(MAKER_TIPS)}` : ''
  return `${base}${tip}`
}

export const replyCapabilities = () => pick([
  'Mình giúp bạn chọn linh kiện cho dự án như Arduino, ESP32, cảm biến, module, xem giá và còn hàng hay không, ngoài ra giải đáp về đơn hàng, bảo hành, đổi trả. Bạn đang định làm gì để mình tư vấn nhé?',
  'Nói ngắn gọn thì mình là người chỉ đường trong rừng linh kiện: tìm đồ, báo giá, so sánh mấy loại board, hỏi về đơn hàng hay bảo hành đều được hết. Bạn đang làm dự án gì vậy?',
  'Mình hỗ trợ tìm và chọn linh kiện điện tử, báo giá, kiểm tra còn hàng, và các thắc mắc về giao hàng, thanh toán, bảo hành. Bạn cứ kể nhu cầu, mình tư vấn cho, kể cả khi dự án mới chỉ là ý tưởng trong đầu.',
])

export const replyDataAccuracy = () => pick([
  'Giá và số lượng tồn mình lấy trực tiếp từ kho của TechParts ngay lúc bạn hỏi nên khá sát thực tế. Muốn chắc chắn trước khi đặt, bạn bấm "Xem" để mở trang sản phẩm xem giá và tồn kho mới nhất nhé. Còn thông số kỹ thuật thì bạn nên đối chiếu thêm trên trang sản phẩm hoặc datasheet, cẩn thận một chút vẫn hơn.',
  'Giá, khuyến mãi và số lượng còn hàng mình lấy thẳng từ hệ thống của cửa hàng. Nhưng giá có thể thay đổi, nên trước khi đặt bạn mở trang sản phẩm xem lại cho chắc nhé. Thông số kỹ thuật bạn cũng nên kiểm tra thêm ở mô tả sản phẩm hoặc datasheet, dân làm mạch có thói quen này là tốt lắm.',
])

export const replyUnclear = () => pick([
  'Mình chưa hiểu rõ ý bạn lắm, bạn nói cụ thể hơn giúp mình nhé. Bên mình hỗ trợ về linh kiện, đơn hàng và chính sách của TechParts.',
  'Bạn có thể nói rõ hơn một chút không? Ví dụ bạn cần tìm linh kiện gì, hay muốn hỏi về đơn hàng, bảo hành.',
])

export const RANDOM_PRODUCT_REPLIES = [
  'Bạn đã bảo đại thì mình bốc đại cho. Mấy món này đang còn hàng, xem thử có em nào hợp dự án không:',
  'Chiều ý bạn, mình rút đại vài món trong kho nè. Món nào ưng thì bấm "Xem", còn không thì kể mình nghe bạn định làm gì, mình chọn kỹ hơn:',
  'Ok, giao cho mình chọn. Đây là vài món đang còn hàng, biết đâu lại trúng ý bạn:',
]

export const PRICE_SORT_REPLIES = {
  cheapest_product: [
    'Món rẻ nhất đang còn hàng đây. Giá này thì lỡ cháy chip cũng đỡ xót, ai làm mạch cũng có giai đoạn đó mà:',
    'Sản phẩm có giá thấp nhất hiện còn hàng nè, túi tiền sinh viên cũng yên tâm:',
  ],
  most_expensive_product: [
    'Món "chịu chơi" nhất của cửa hàng, giá cao nhất hiện còn hàng đây:',
    'Sản phẩm có giá cao nhất hiện còn hàng nè, đầu tư nghiêm túc cho dự án luôn:',
  ],
  low_priced_products: [
    'Mấy món giá mềm hiện còn hàng, thử nghiệm thoải mái không lo xót ví:',
    'Một số sản phẩm giá thấp đang còn hàng, hợp để mày mò thử nghiệm:',
  ],
  high_priced_products: [
    'Mấy món giá cao hiện còn hàng, thường là loại dành cho dự án nghiêm túc:',
    'Một số sản phẩm giá cao đang còn hàng, bạn xem thử nhé:',
  ],
}

export const LAG_REPLY = 'Mình đang hơi lag một chút, bạn thử hỏi lại giúp mình nhé!'

// Khi kho/đơn hàng chưa có dữ liệu để trả lời nhanh
export const EMPTY_REPLIES = {
  random: 'Mình định bốc đại cho bạn mà kho đang trống, chưa có món nào còn hàng để chọn. Bạn ghé lại sau nhé!',
  price: 'Hiện cửa hàng chưa có sản phẩm còn hàng để so sánh giá, kho đang trống hơi buồn thật.',
  bestSellingNoOrders: 'Hiện chưa có dữ liệu đơn hàng để xác định sản phẩm bán chạy, chắc cửa hàng chờ bạn làm khách hàng đầu tiên rồi.',
  bestSellingNoProducts: 'Chưa tìm thấy sản phẩm đang kinh doanh trong dữ liệu bán hàng.',
}

export const replyBestSelling = (products) => (products.length === 1
  ? `Món được săn nhiều nhất hiện nay là **${products[0].ten_san_pham}**, đã bán ${products[0].da_ban} sản phẩm. Nhiều người chọn thì chắc cũng có lý do của nó.`
  : `Đây là ${products.length} sản phẩm bán chạy nhất theo số lượng trong đơn hàng, dân làm mạch đang chuộng mấy em này:`)
