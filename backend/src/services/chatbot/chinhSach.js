// Tài liệu, chính sách của cửa hàng cho agent tra cứu (mục 4).
// Sửa chính sách thì sửa ở đây; agent tự tra bằng công cụ tra_chinh_sach, không cần sửa prompt.
import { normalizeText, hasWord } from './text.js'
import { PHI_SHIP, MIEN_PHI_SHIP_TU } from '../donHangService.js'

const vnd = (n) => n.toLocaleString('vi-VN') + 'đ'

export const CHINH_SACH = [
  {
    chu_de: 'Bảo hành',
    tu_khoa: ['bao hanh', 'loi', 'hong', 'khong chay'],
    noi_dung: `Bảo hành 3-6 tháng tùy loại (ghi trên trang sản phẩm). Chỉ bảo hành lỗi do nhà sản xuất.
Không bảo hành khi: cháy chip do cắm sai nguồn/ngược cực, hàn lỗi, rơi vỡ, vào nước, mất tem.
Cách làm: nhắn hotline/email kèm mã đơn và ảnh/video lỗi, shop kiểm tra rồi đổi mới hoặc sửa.`,
  },
  {
    chu_de: 'Đổi trả',
    tu_khoa: ['doi tra', 'tra hang', 'doi hang', 'sai hang', 'giao nham', 'thieu hang'],
    noi_dung: `Đổi trả trong 7 ngày kể từ khi nhận hàng nếu lỗi nhà sản xuất hoặc shop giao sai/thiếu.
Hàng còn nguyên, đủ phụ kiện. Shop chịu phí ship khi lỗi do shop; khách đổi ý thì khách trả phí ship.`,
  },
  {
    chu_de: 'Hoàn tiền',
    tu_khoa: ['hoan tien', 'tra lai tien', 'lay lai tien', 'refund'],
    noi_dung: `Hoàn tiền khi: đơn đã trả trước (chuyển khoản/MoMo) nhưng bị hủy, hoặc hàng lỗi không đổi được.
Mọi yêu cầu hoàn tiền phải được quản lý cửa hàng DUYỆT. Nhân viên tư vấn và trợ lý chỉ ghi nhận yêu cầu, không tự hoàn.
Sau khi duyệt, tiền về trong 3-7 ngày làm việc theo đúng cách khách đã trả. Đơn COD chưa trả tiền thì không cần hoàn.`,
  },
  {
    chu_de: 'Giao hàng',
    tu_khoa: ['giao hang', 'ship', 'van chuyen', 'bao lau', 'nhan hang'],
    noi_dung: `Giao toàn quốc. Phí ${vnd(PHI_SHIP)}/đơn, miễn phí cho đơn từ ${vnd(MIEN_PHI_SHIP_TU)}.
Thời gian: Đà Nẵng 1-2 ngày, tỉnh khác 2-5 ngày. Đơn đặt trước 16h được gửi đi trong ngày.`,
  },
  {
    chu_de: 'Thanh toán',
    tu_khoa: ['thanh toan', 'cod', 'chuyen khoan', 'momo', 'tra gop', 'hoa don', 'vat'],
    noi_dung: `Nhận COD, chuyển khoản ngân hàng, ví MoMo. Chưa hỗ trợ trả góp.
Cần hóa đơn VAT thì ghi chú khi đặt hàng hoặc báo hotline.`,
  },
  {
    chu_de: 'Hủy đơn',
    tu_khoa: ['huy don', 'huy dat', 'doi y'],
    noi_dung: `Tự hủy ở Tài khoản → "Đơn hàng của tôi" → mở đơn → "Hủy đơn", khi đơn còn Chờ thanh toán hoặc Chờ xác nhận.
Đơn đang giao thì không hủy được; khách có thể từ chối nhận hàng hoặc liên hệ hotline.`,
  },
  {
    chu_de: 'Bảo mật thông tin',
    tu_khoa: ['bao mat', 'thong tin ca nhan', 'du lieu', 'mat khau', 'otp'],
    noi_dung: `Shop chỉ dùng thông tin khách để giao hàng và hỗ trợ. Nhân viên không bao giờ hỏi mật khẩu hay mã OTP.
Trợ lý chỉ xem được đơn của chính khách đang đăng nhập.`,
  },
]

// Tìm mục chính sách hợp với câu hỏi: đếm số từ khóa trùng, lấy tối đa 2 mục
export function traChinhSach(cauHoi = '') {
  const q = normalizeText(cauHoi)
  const ketQua = CHINH_SACH
    .map((muc) => ({ muc, diem: muc.tu_khoa.filter((tu) => hasWord(q, [tu])).length }))
    .filter((x) => x.diem > 0)
    .sort((a, b) => b.diem - a.diem)
    .slice(0, 2)
    .map((x) => x.muc)
  return ketQua.length ? ketQua : CHINH_SACH // không khớp gì thì đưa cả bộ (ngắn, ~2k chữ)
}
