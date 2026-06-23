import { Cpu, Mail, Phone, MapPin } from "lucide-react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 lg:px-12 py-10 sm:py-16">
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-8 sm:mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 lg:col-span-1">
            <div className="flex items-center space-x-3 mb-4 sm:mb-6">
              <div className="relative w-8 h-8">
                <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-cyan-400 rounded-lg rotate-3 flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-white absolute" />
                </div>
                <div className="absolute inset-0 w-8 h-8 bg-gradient-to-tr from-orange-300 to-cyan-300 rounded-lg -rotate-6 opacity-60"></div>
              </div>
              <span className="text-xl font-bold">TechParts</span>
            </div>
            <p className="text-gray-400 leading-relaxed mb-6 text-sm">
              Chuyên cung cấp linh kiện điện tử chính hãng, chất lượng cao.
            </p>
            <div className="space-y-2 text-sm text-gray-400">
              <div className="flex items-center space-x-2">
                <Phone className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span>1234 1234</span>
              </div>
              <div className="flex items-center space-x-2">
                <Mail className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span>quanghbq123@gmail.com</span>
              </div>
              <div className="flex items-center space-x-2">
                <MapPin className="w-4 h-4 text-orange-400 flex-shrink-0" />
                <span>Đà Nẵng, Việt Nam</span>
              </div>
            </div>
          </div>

          {/* Sản phẩm */}
          <div>
            <h4 className="font-semibold mb-6 text-lg">Sản phẩm</h4>
            <ul className="space-y-3">
              {[
                { label: "Vi mạch & IC", to: "/san-pham?search=IC" },
                { label: "Cảm biến", to: "/san-pham?search=sensor" },
                { label: "Module Arduino", to: "/san-pham?search=arduino" },
                { label: "Module Raspberry", to: "/san-pham?search=raspberry" },
                { label: "Linh kiện thụ động", to: "/san-pham" },
              ].map(({ label, to }) => (
                <li key={label}>
                  <Link
                    to={to}
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Hỗ trợ */}
          <div>
            <h4 className="font-semibold mb-6 text-lg">Hỗ trợ</h4>
            <ul className="space-y-3">
              {[
                "Hướng dẫn mua hàng",
                "Chính sách đổi trả",
                "Chính sách bảo hành",
                "Tra cứu đơn hàng",
                "Liên hệ",
              ].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Tài khoản */}
          <div>
            <h4 className="font-semibold mb-6 text-lg">Tài khoản</h4>
            <ul className="space-y-3">
              {[
                "Đăng nhập",
                "Đăng ký",
                "Lịch sử đơn hàng",
                "Danh sách yêu thích",
                "Thông tin cá nhân",
              ].map((item) => (
                <li key={item}>
                  <a
                    href="#"
                    className="text-gray-400 hover:text-orange-400 transition-colors text-sm"
                  >
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-6 sm:pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-xs sm:text-sm text-center md:text-left">
            © 2026 TechParts. Tất cả quyền được bảo lưu.
          </p>
          <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs sm:text-sm">
            <a
              href="#"
              className="text-gray-400 hover:text-orange-400 transition-colors"
            >
              Chính sách bảo mật
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-orange-400 transition-colors"
            >
              Điều khoản dịch vụ
            </a>
            <a
              href="#"
              className="text-gray-400 hover:text-orange-400 transition-colors"
            >
              Cookie
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
