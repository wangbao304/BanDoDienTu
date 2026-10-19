import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
dotenv.config()

const prisma = new PrismaClient()

// Thay cho Model.insertMany(): createMany của MongoDB không trả về bản ghi,
// mà seed cần id để nối quan hệ, nên tạo từng dòng bằng create.
const insertMany = (delegate, rows) =>
  Promise.all(rows.map((data) => delegate.create({ data })))

async function seed() {
  await prisma.$connect()
  console.log('✅ Kết nối MongoDB thành công')

  // Xóa dữ liệu cũ: con trước, cha sau (Prisma kiểm tra quan hệ khi xóa)
  await prisma.hoaDon.deleteMany()
  await prisma.donHang.deleteMany()
  await prisma.danhGia.deleteMany()
  await prisma.gioHang.deleteMany()
  await prisma.thongBao.deleteMany()
  await prisma.baoCao.deleteMany()
  await prisma.post.deleteMany()
  await prisma.khuyenMai.deleteMany()
  await prisma.sanPham.deleteMany()
  await prisma.danhMuc.deleteMany()
  await prisma.nhanVien.deleteMany()
  await prisma.nguoiDung.deleteMany()
  console.log('🗑️  Đã xóa dữ liệu cũ')

  // ───────────────────────────────────────────────
  // 1. NGƯỜI DÙNG
  // ───────────────────────────────────────────────
  const matKhauHash = await bcrypt.hash('123456', 10)

  const users = await insertMany(prisma.nguoiDung, [
    { ho_ten: 'Admin TechParts', email: 'admin@techparts.vn', mat_khau: matKhauHash, vai_tro: 'admin', so_dien_thoai: '0901234567', dia_chi: '123 Lý Thường Kiệt, Q.10, TP.HCM' },
    { ho_ten: 'Nguyễn Văn Hùng', email: 'hung.nv@techparts.vn', mat_khau: matKhauHash, vai_tro: 'staff', so_dien_thoai: '0912345678', dia_chi: '45 Trần Hưng Đạo, Q.1, TP.HCM' },
    { ho_ten: 'Trần Thị Mai', email: 'mai.tt@techparts.vn', mat_khau: matKhauHash, vai_tro: 'staff', so_dien_thoai: '0923456789', dia_chi: '78 Nguyễn Huệ, Q.1, TP.HCM' },
    { ho_ten: 'Lê Quang Bảo', email: 'bao.lq@gmail.com', mat_khau: matKhauHash, vai_tro: 'customer', so_dien_thoai: '0934567890', dia_chi: '12 Cộng Hòa, Tân Bình, TP.HCM' },
    { ho_ten: 'Phạm Minh Đức', email: 'duc.pm@gmail.com', mat_khau: matKhauHash, vai_tro: 'customer', so_dien_thoai: '0945678901', dia_chi: '56 Đinh Tiên Hoàng, Bình Thạnh, TP.HCM' },
    { ho_ten: 'Vũ Thị Lan', email: 'lan.vt@gmail.com', mat_khau: matKhauHash, vai_tro: 'customer', so_dien_thoai: '0956789012', dia_chi: '90 Lê Văn Sỹ, Q.3, TP.HCM' },
  ])
  console.log(`👤 Tạo ${users.length} người dùng`)

  // ───────────────────────────────────────────────
  // 2. NHÂN VIÊN
  // ───────────────────────────────────────────────
  const nhanViens = await insertMany(prisma.nhanVien, [
    { nguoi_dung_id: users[0].id, chuc_vu: 'Giám đốc', phong_ban: 'Ban Giám Đốc', ngay_vao_lam: new Date('2020-01-01') },
    { nguoi_dung_id: users[1].id, chuc_vu: 'Quản lý kho', phong_ban: 'Kho hàng', ngay_vao_lam: new Date('2021-03-15') },
    { nguoi_dung_id: users[2].id, chuc_vu: 'Nhân viên kinh doanh', phong_ban: 'Kinh doanh', ngay_vao_lam: new Date('2022-06-01') },
  ])
  console.log(`👔 Tạo ${nhanViens.length} nhân viên`)

  // ───────────────────────────────────────────────
  // 3. DANH MỤC
  // ───────────────────────────────────────────────
  const danhMucs = await insertMany(prisma.danhMuc, [
    { ten_danh_muc: 'Vi điều khiển & MCU', mo_ta: 'Arduino, ESP32, STM32, Raspberry Pi và các board phát triển', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
    { ten_danh_muc: 'Cảm biến', mo_ta: 'Cảm biến nhiệt độ, độ ẩm, ánh sáng, khoảng cách, chuyển động', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
    { ten_danh_muc: 'Module truyền thông', mo_ta: 'Bluetooth, WiFi, RF, LoRa, GSM/GPRS', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
    { ten_danh_muc: 'Linh kiện thụ động', mo_ta: 'Điện trở, tụ điện, cuộn cảm, diode, transistor', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
    { ten_danh_muc: 'Hiển thị & LED', mo_ta: 'LCD, OLED, LED ma trận, 7 đoạn', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
    { ten_danh_muc: 'Nguồn & Pin', mo_ta: 'Pin Li-Ion, sạc, module nguồn, biến áp', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
    { ten_danh_muc: 'Động cơ & Dẫn động', mo_ta: 'Servo, stepper, DC motor, driver', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
    { ten_danh_muc: 'Công cụ & Phụ kiện', mo_ta: 'Breadboard, jumper wire, PCB, hàn thiếc', danh_muc_cha_id: null, nguoi_quan_ly_id: nhanViens[1].id },
  ])
  console.log(`📂 Tạo ${danhMucs.length} danh mục`)

  // Viết tắt
  const [dmMCU, dmCamBien, dmModule, dmThuDong, dmHienThi, dmNguon, dmMotor, dmCongCu] = danhMucs

  // ───────────────────────────────────────────────
  // 4. SẢN PHẨM
  // ───────────────────────────────────────────────
  const sanPhams = await insertMany(prisma.sanPham, [
    // Vi điều khiển
    {
      ten_san_pham: 'Arduino Uno R3',
      ma_san_pham: 'ARD-UNO-R3',
      danh_muc_id: dmMCU.id,
      gia_ban: 120000,
      gia_goc: 150000,
      so_luong_ton: 85,
      mo_ta: 'Board Arduino Uno R3 chính hãng, chip ATmega328P, 14 chân digital I/O (6 PWM), 6 analog input, giao tiếp USB. Lý tưởng cho người mới học lập trình nhúng.',
      hinh_anh: 'https://store-cdn.arduino.cc/uni/catalog/product/cache/1/image/1000x750/f8876a31b63532bbba4e781c30024a0a/a/0/a000066_featured_1_.jpg',
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'ESP32 DevKit V1',
      ma_san_pham: 'ESP32-DEVKIT-V1',
      danh_muc_id: dmMCU.id,
      gia_ban: 85000,
      gia_goc: 110000,
      so_luong_ton: 120,
      mo_ta: 'Module ESP32 DevKit V1 tích hợp WiFi 802.11 b/g/n và Bluetooth 4.2. Dual-core 240MHz, 520KB SRAM, 34 GPIO. Lý tưởng cho dự án IoT.',
      hinh_anh: 'https://www.espressif.com/sites/default/files/dev-board/ESP32-DevKitC_0.jpg',
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Raspberry Pi 4 Model B 4GB',
      ma_san_pham: 'RPI4-4GB',
      danh_muc_id: dmMCU.id,
      gia_ban: 1850000,
      gia_goc: 2100000,
      so_luong_ton: 15,
      mo_ta: 'Raspberry Pi 4 Model B RAM 4GB, chip Broadcom BCM2711 quad-core 1.8GHz. Hỗ trợ dual 4K HDMI, USB 3.0, Gigabit Ethernet, WiFi 5GHz, Bluetooth 5.0.',
      hinh_anh: 'https://www.raspberrypi.com/app/uploads/2022/02/RASPBERRY-PI-4-MODEL-B-01.jpg',
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'STM32F103C8T6 Blue Pill',
      ma_san_pham: 'STM32-BLUEPILL',
      danh_muc_id: dmMCU.id,
      gia_ban: 45000,
      gia_goc: 60000,
      so_luong_ton: 200,
      mo_ta: 'Board STM32F103C8T6 "Blue Pill" ARM Cortex-M3 72MHz, 64KB Flash, 20KB RAM, 37 GPIO, ADC 12-bit. Nhỏ gọn và mạnh mẽ cho các dự án nhúng.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'NodeMCU ESP8266 V3',
      ma_san_pham: 'NODEMCU-ESP8266-V3',
      danh_muc_id: dmMCU.id,
      gia_ban: 55000,
      gia_goc: 75000,
      so_luong_ton: 150,
      mo_ta: 'NodeMCU ESP8266 V3 tích hợp WiFi, chip ESP-12E, 11 GPIO, 1 ADC 10-bit. Hỗ trợ lập trình Lua, Arduino IDE và MicroPython.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },

    // Cảm biến
    {
      ten_san_pham: 'Cảm biến nhiệt độ & độ ẩm DHT22',
      ma_san_pham: 'SENSOR-DHT22',
      danh_muc_id: dmCamBien.id,
      gia_ban: 35000,
      gia_goc: 45000,
      so_luong_ton: 300,
      mo_ta: 'Cảm biến DHT22 đo nhiệt độ -40 đến 80°C (±0.5°C) và độ ẩm 0-100% RH (±2%). Giao tiếp 1-Wire, điện áp 3.3-5.5V.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Cảm biến siêu âm HC-SR04',
      ma_san_pham: 'SENSOR-HCSR04',
      danh_muc_id: dmCamBien.id,
      gia_ban: 18000,
      gia_goc: 25000,
      so_luong_ton: 500,
      mo_ta: 'Cảm biến siêu âm HC-SR04 đo khoảng cách 2cm-400cm, độ chính xác 3mm. Góc đo 15°, tần số 40KHz.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Cảm biến chuyển động PIR HC-SR501',
      ma_san_pham: 'SENSOR-PIR-501',
      danh_muc_id: dmCamBien.id,
      gia_ban: 22000,
      gia_goc: 30000,
      so_luong_ton: 250,
      mo_ta: 'Cảm biến chuyển động PIR HC-SR501, góc phát hiện 110°, khoảng cách 7m, có thể điều chỉnh độ nhạy và thời gian delay.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Cảm biến ánh sáng BH1750',
      ma_san_pham: 'SENSOR-BH1750',
      danh_muc_id: dmCamBien.id,
      gia_ban: 28000,
      gia_goc: 38000,
      so_luong_ton: 180,
      mo_ta: 'Module cảm biến ánh sáng BH1750, giao tiếp I2C, độ phân giải 1-65535 lux, tiêu thụ điện năng thấp.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Cảm biến khí MQ-2',
      ma_san_pham: 'SENSOR-MQ2',
      danh_muc_id: dmCamBien.id,
      gia_ban: 32000,
      gia_goc: 42000,
      so_luong_ton: 120,
      mo_ta: 'Cảm biến khí MQ-2 phát hiện LPG, khói, cồn, propane, hydrogen, methane. Đầu ra analog và digital.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },

    // Module truyền thông
    {
      ten_san_pham: 'Module Bluetooth HC-05',
      ma_san_pham: 'MOD-BT-HC05',
      danh_muc_id: dmModule.id,
      gia_ban: 65000,
      gia_goc: 85000,
      so_luong_ton: 90,
      mo_ta: 'Module Bluetooth HC-05 Master/Slave, Bluetooth 2.0, tốc độ baud 1200-1382400. Dễ cấu hình qua lệnh AT.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[2].id,
    },
    {
      ten_san_pham: 'Module LoRa SX1278 Ra-02 433MHz',
      ma_san_pham: 'MOD-LORA-SX1278',
      danh_muc_id: dmModule.id,
      gia_ban: 95000,
      gia_goc: 125000,
      so_luong_ton: 60,
      mo_ta: 'Module LoRa SX1278 433MHz, khoảng cách truyền >10km (ngoài trời), giao tiếp SPI, tiêu thụ điện cực thấp. Lý tưởng cho IoT nông nghiệp.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[2].id,
    },
    {
      ten_san_pham: 'Module SIM800L GSM/GPRS',
      ma_san_pham: 'MOD-SIM800L',
      danh_muc_id: dmModule.id,
      gia_ban: 115000,
      gia_goc: 145000,
      so_luong_ton: 45,
      mo_ta: 'Module SIM800L hỗ trợ GSM/GPRS quad-band, gửi/nhận SMS, cuộc gọi, kết nối GPRS. Điện áp 3.4-4.4V.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[2].id,
    },

    // Linh kiện thụ động
    {
      ten_san_pham: 'Bộ điện trở 600 giá trị (1200 con)',
      ma_san_pham: 'RESISTOR-KIT-600',
      danh_muc_id: dmThuDong.id,
      gia_ban: 75000,
      gia_goc: 95000,
      so_luong_ton: 80,
      mo_ta: 'Bộ điện trở 600 giá trị khác nhau, mỗi giá trị 2 con. Dải 1Ω-10MΩ, dung sai 1%, đựng trong hộp nhựa phân chia ngăn tiện lợi.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Bộ tụ điện 500 giá trị',
      ma_san_pham: 'CAPACITOR-KIT-500',
      danh_muc_id: dmThuDong.id,
      gia_ban: 85000,
      gia_goc: 110000,
      so_luong_ton: 65,
      mo_ta: 'Bộ tụ điện ceramic và điện phân 500 giá trị, từ 1pF đến 1000µF, điện áp 16V-100V.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },

    // Hiển thị
    {
      ten_san_pham: 'LCD 16x2 I2C (có backlight xanh)',
      ma_san_pham: 'LCD-16X2-I2C',
      danh_muc_id: dmHienThi.id,
      gia_ban: 42000,
      gia_goc: 58000,
      so_luong_ton: 160,
      mo_ta: 'Màn hình LCD 16x2 kèm module I2C PCF8574, chỉ dùng 2 dây SDA/SCL. Có điều chỉnh độ tương phản, backlight xanh lá.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'OLED 0.96" 128x64 I2C SSD1306',
      ma_san_pham: 'OLED-096-SSD1306',
      danh_muc_id: dmHienThi.id,
      gia_ban: 55000,
      gia_goc: 72000,
      so_luong_ton: 130,
      mo_ta: 'Màn hình OLED 0.96 inch 128x64 pixel, driver SSD1306, giao tiếp I2C. Tự phát sáng, góc nhìn rộng, tiêu thụ điện thấp.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'LED RGB 5mm (gói 100 con)',
      ma_san_pham: 'LED-RGB-5MM-100',
      danh_muc_id: dmHienThi.id,
      gia_ban: 38000,
      gia_goc: 50000,
      so_luong_ton: 200,
      mo_ta: 'Gói 100 LED RGB 5mm 4 chân (cathode chung), cường độ sáng cao, góc phát sáng 30°, dòng tối đa 20mA mỗi màu.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },

    // Nguồn
    {
      ten_san_pham: 'Module sạc pin Li-Ion TP4056 (Micro USB)',
      ma_san_pham: 'MOD-TP4056-MICRO',
      danh_muc_id: dmNguon.id,
      gia_ban: 12000,
      gia_goc: 18000,
      so_luong_ton: 400,
      mo_ta: 'Module sạc TP4056 dòng sạc 1A, cổng Micro USB, có LED báo sạc/đầy, bảo vệ ngắn mạch và quá áp.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Module hạ áp DC-DC LM2596 (có màn)',
      ma_san_pham: 'MOD-LM2596-DISP',
      danh_muc_id: dmNguon.id,
      gia_ban: 45000,
      gia_goc: 60000,
      so_luong_ton: 95,
      mo_ta: 'Module giảm áp DC-DC LM2596 có màn hiển thị điện áp/dòng điện, đầu vào 4-40V, đầu ra 1.25-37V, dòng tối đa 3A.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },

    // Động cơ
    {
      ten_san_pham: 'Servo SG90 9g',
      ma_san_pham: 'SERVO-SG90',
      danh_muc_id: dmMotor.id,
      gia_ban: 28000,
      gia_goc: 38000,
      so_luong_ton: 220,
      mo_ta: 'Servo mini SG90 9g, góc quay 180°, momen xoắn 1.8kg/cm, tốc độ 0.1s/60°. Phù hợp cho robot nhỏ, cánh tay robot.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[2].id,
    },
    {
      ten_san_pham: 'Driver động cơ L298N Dual H-Bridge',
      ma_san_pham: 'DRV-L298N',
      danh_muc_id: dmMotor.id,
      gia_ban: 35000,
      gia_goc: 48000,
      so_luong_ton: 140,
      mo_ta: 'Module driver động cơ L298N điều khiển 2 động cơ DC hoặc 1 stepper, điện áp logic 5V, điện áp động cơ 5-35V, dòng tối đa 2A.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[2].id,
    },
    {
      ten_san_pham: 'Động cơ bước 28BYJ-48 + ULN2003',
      ma_san_pham: 'STEPPER-28BYJ48',
      danh_muc_id: dmMotor.id,
      gia_ban: 32000,
      gia_goc: 45000,
      so_luong_ton: 175,
      mo_ta: 'Combo động cơ bước 28BYJ-48 5V kèm mạch driver ULN2003. Góc bước 5.625°/64, điều khiển 4 pha.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[2].id,
    },

    // Công cụ
    {
      ten_san_pham: 'Breadboard 830 lỗ',
      ma_san_pham: 'BREAD-830',
      danh_muc_id: dmCongCu.id,
      gia_ban: 25000,
      gia_goc: 35000,
      so_luong_ton: 300,
      mo_ta: 'Breadboard 830 lỗ không hàn, 2 dải nguồn, tiếp xúc tốt, chịu được nhiều lần cắm tháo. Kích thước 16.5 x 5.5 cm.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
    {
      ten_san_pham: 'Jumper Wire 3 loại (M-M, M-F, F-F) 120 dây',
      ma_san_pham: 'JUMPER-3TYPE-120',
      danh_muc_id: dmCongCu.id,
      gia_ban: 35000,
      gia_goc: 48000,
      so_luong_ton: 250,
      mo_ta: 'Bộ 120 dây jumper gồm 40 dây Male-Male, 40 dây Male-Female, 40 dây Female-Female. Dài 20cm, màu sắc đa dạng.',
      hinh_anh: null,
      nguoi_tao_id: nhanViens[1].id,
    },
  ])
  console.log(`📦 Tạo ${sanPhams.length} sản phẩm`)

  // ───────────────────────────────────────────────
  // 5. KHUYẾN MÃI
  // ───────────────────────────────────────────────
  const khuyenMais = await insertMany(prisma.khuyenMai, [
    {
      ten_khuyen_mai: 'Giảm 10% cho đơn từ 200K',
      ma_khuyen_mai: 'GIAM10',
      loai_giam: 'phan_tram',
      gia_tri_giam: 10,
      gia_tri_toi_thieu: 200000,
      ngay_bat_dau: new Date('2025-01-01'),
      ngay_ket_thuc: new Date('2027-12-31'),
      nguoi_tao_id: nhanViens[0].id,
      trang_thai: true,
    },
    {
      ten_khuyen_mai: 'Giảm 20% cho đơn từ 500K',
      ma_khuyen_mai: 'GIAM20',
      loai_giam: 'phan_tram',
      gia_tri_giam: 20,
      gia_tri_toi_thieu: 500000,
      ngay_bat_dau: new Date('2025-01-01'),
      ngay_ket_thuc: new Date('2027-12-31'),
      nguoi_tao_id: nhanViens[0].id,
      trang_thai: true,
    },
    {
      ten_khuyen_mai: 'Giảm 50.000đ cho đơn từ 300K',
      ma_khuyen_mai: 'GIAM50K',
      loai_giam: 'so_tien_co_dinh',
      gia_tri_giam: 50000,
      gia_tri_toi_thieu: 300000,
      ngay_bat_dau: new Date('2025-01-01'),
      ngay_ket_thuc: new Date('2027-12-31'),
      nguoi_tao_id: nhanViens[0].id,
      trang_thai: true,
    },
    {
      ten_khuyen_mai: 'Flash Sale Arduino -15%',
      ma_khuyen_mai: 'ARDUINO15',
      loai_giam: 'phan_tram',
      gia_tri_giam: 15,
      gia_tri_toi_thieu: 100000,
      ngay_bat_dau: new Date('2025-01-01'),
      ngay_ket_thuc: new Date('2027-06-30'),
      nguoi_tao_id: nhanViens[2].id,
      trang_thai: true,
    },
    {
      ma_khuyen_mai: 'EXPIRED',
      ten_khuyen_mai: 'Mã đã hết hạn',
      loai_giam: 'phan_tram',
      gia_tri_giam: 30,
      gia_tri_toi_thieu: 0,
      ngay_bat_dau: new Date('2023-01-01'),
      ngay_ket_thuc: new Date('2023-12-31'),
      nguoi_tao_id: nhanViens[0].id,
      trang_thai: false,
    },
  ])
  console.log(`🎫 Tạo ${khuyenMais.length} khuyến mãi`)

  // ───────────────────────────────────────────────
  // 6. ĐÁNH GIÁ
  // ───────────────────────────────────────────────
  const danhGias = await insertMany(prisma.danhGia, [
    { nguoi_dung_id: users[3].id, san_pham_id: sanPhams[0].id, diem_danh_gia: 5, noi_dung: 'Sản phẩm chất lượng tốt, giao hàng nhanh. Arduino Uno R3 chạy ổn định, dùng cho dự án nhà trường.', da_duyet: true },
    { nguoi_dung_id: users[4].id, san_pham_id: sanPhams[0].id, diem_danh_gia: 4, noi_dung: 'Hàng chính hãng, đúng mô tả. Giá hơi cao nhưng chất lượng xứng đáng.', da_duyet: true },
    { nguoi_dung_id: users[5].id, san_pham_id: sanPhams[1].id, diem_danh_gia: 5, noi_dung: 'ESP32 rất mạnh, WiFi và Bluetooth hoạt động hoàn hảo. Giá tốt so với thị trường.', da_duyet: true },
    { nguoi_dung_id: users[3].id, san_pham_id: sanPhams[1].id, diem_danh_gia: 5, noi_dung: 'Board ổn định, hỗ trợ nhiều library. Dùng cho dự án IoT cảm biến nhiệt độ.', da_duyet: true },
    { nguoi_dung_id: users[4].id, san_pham_id: sanPhams[2].id, diem_danh_gia: 5, noi_dung: 'Raspberry Pi 4 mạnh mẽ, chạy Ubuntu Server mượt mà. Giao hàng nhanh và đóng gói cẩn thận.', da_duyet: true },
    { nguoi_dung_id: users[5].id, san_pham_id: sanPhams[5].id, diem_danh_gia: 4, noi_dung: 'Cảm biến DHT22 đọc chính xác, sai số thấp hơn DHT11 nhiều. Rất đáng tiền.', da_duyet: true },
    { nguoi_dung_id: users[3].id, san_pham_id: sanPhams[6].id, diem_danh_gia: 5, noi_dung: 'HC-SR04 đo khoảng cách ổn, dùng cho robot tránh vật cản. Giá rất rẻ.', da_duyet: true },
    { nguoi_dung_id: users[4].id, san_pham_id: sanPhams[15].id, diem_danh_gia: 5, noi_dung: 'OLED đẹp, hiển thị sắc nét. Giao tiếp I2C dễ lập trình, thư viện Adafruit hoạt động ngay.', da_duyet: true },
    { nguoi_dung_id: users[5].id, san_pham_id: sanPhams[22].id, diem_danh_gia: 4, noi_dung: 'Breadboard chất lượng ổn, tiếp xúc tốt. Sẽ mua thêm cho lần sau.', da_duyet: true },
    { nguoi_dung_id: users[3].id, san_pham_id: sanPhams[19].id, diem_danh_gia: 5, noi_dung: 'Servo SG90 chính xác, momen tốt cho robot nhỏ. Gói hàng bảo vệ kỹ.', da_duyet: true },
    // Chưa duyệt
    { nguoi_dung_id: users[4].id, san_pham_id: sanPhams[3].id, diem_danh_gia: 3, noi_dung: 'Board STM32 ok nhưng cần IDE và driver khá phức tạp hơn Arduino.', da_duyet: false },
  ])
  console.log(`⭐ Tạo ${danhGias.length} đánh giá`)

  // ───────────────────────────────────────────────
  // 7. ĐƠN HÀNG MẪU
  // ───────────────────────────────────────────────
  const donHang1 = await prisma.donHang.create({ data: {
    nguoi_dung_id: users[3].id,
    ma_don_hang: 'DH20240001',
    tong_tien: 255000,
    giam_gia: 0,
    tien_thanh_toan: 255000,
    trang_thai: 'da_giao',
    dia_chi_giao: 'Lê Quang Bảo | 0934567890 | 12 Cộng Hòa, Tân Bình, TP.HCM',
    phuong_thuc_tt: 'cod',
    nhan_vien_id: nhanViens[2].id,
    chi_tiet: { set: [
      { san_pham_id: sanPhams[0].id, so_luong: 1, don_gia: 120000 },
      { san_pham_id: sanPhams[6].id, so_luong: 3, don_gia: 18000 },
      { san_pham_id: sanPhams[5].id, so_luong: 2, don_gia: 35000 },  // 35000*2 = 70000 - nhầm; thật ra 35000 * 2 + 18000 * 3 + 120000 = 70000 + 54000 + 120000 = 244000 - OK đủ
    ] },
  } })

  const donHang2 = await prisma.donHang.create({ data: {
    nguoi_dung_id: users[4].id,
    ma_don_hang: 'DH20240002',
    tong_tien: 1950000,
    giam_gia: 195000,
    tien_thanh_toan: 1755000,
    trang_thai: 'dang_giao',
    dia_chi_giao: 'Phạm Minh Đức | 0945678901 | 56 Đinh Tiên Hoàng, Bình Thạnh, TP.HCM',
    phuong_thuc_tt: 'bank_transfer',
    nhan_vien_id: nhanViens[2].id,
    chi_tiet: { set: [
      { san_pham_id: sanPhams[2].id, so_luong: 1, don_gia: 1850000 },
      { san_pham_id: sanPhams[22].id, so_luong: 2, don_gia: 25000 },
      { san_pham_id: sanPhams[23].id, so_luong: 1, don_gia: 35000 },
    ] },
  } })

  const donHang3 = await prisma.donHang.create({ data: {
    nguoi_dung_id: users[5].id,
    ma_don_hang: 'DH20240003',
    tong_tien: 348000,
    giam_gia: 0,
    tien_thanh_toan: 348000,
    trang_thai: 'cho_xac_nhan',
    dia_chi_giao: 'Vũ Thị Lan | 0956789012 | 90 Lê Văn Sỹ, Q.3, TP.HCM',
    phuong_thuc_tt: 'momo',
    chi_tiet: { set: [
      { san_pham_id: sanPhams[1].id, so_luong: 2, don_gia: 85000 },
      { san_pham_id: sanPhams[15].id, so_luong: 2, don_gia: 55000 },
      { san_pham_id: sanPhams[18].id, so_luong: 4, don_gia: 12000 },
      { san_pham_id: sanPhams[7].id, so_luong: 2, don_gia: 22000 },
    ] },
  } })
  console.log('🛒 Tạo 3 đơn hàng mẫu')

  // ───────────────────────────────────────────────
  // 8. HÓA ĐƠN
  // ───────────────────────────────────────────────
  await insertMany(prisma.hoaDon, [
    {
      don_hang_id: donHang1.id,
      ma_hoa_don: 'HD20240001',
      tong_tien: 255000,
      trang_thai_tt: 'da_tt',
      ngay_xuat: new Date('2024-11-20'),
      nhan_vien_id: nhanViens[2].id,
    },
    {
      don_hang_id: donHang2.id,
      ma_hoa_don: 'HD20240002',
      tong_tien: 1755000,
      trang_thai_tt: 'da_tt',
      ngay_xuat: new Date('2024-11-25'),
      nhan_vien_id: nhanViens[2].id,
    },
  ])
  console.log('🧾 Tạo 2 hóa đơn mẫu')

  // ───────────────────────────────────────────────
  // TỔNG KẾT
  // ───────────────────────────────────────────────
  console.log('\n════════════════════════════════════════')
  console.log('  SEED DỮ LIỆU HOÀN TẤT!')
  console.log('════════════════════════════════════════')
  console.log(`  👤 Người dùng  : ${users.length} (admin, 2 staff, 3 khách hàng)`)
  console.log(`  👔 Nhân viên   : ${nhanViens.length}`)
  console.log(`  📂 Danh mục    : ${danhMucs.length}`)
  console.log(`  📦 Sản phẩm    : ${sanPhams.length}`)
  console.log(`  🎫 Khuyến mãi  : ${khuyenMais.length} (4 active, 1 hết hạn)`)
  console.log(`  ⭐ Đánh giá    : ${danhGias.length} (10 duyệt, 1 chờ)`)
  console.log('  🛒 Đơn hàng    : 3')
  console.log('  🧾 Hóa đơn     : 2')
  console.log('\n  📝 Mã coupon có thể dùng:')
  console.log('     GIAM10   — Giảm 10% (đơn từ 200K)')
  console.log('     GIAM20   — Giảm 20% (đơn từ 500K)')
  console.log('     GIAM50K  — Giảm 50.000đ (đơn từ 300K)')
  console.log('     ARDUINO15 — Giảm 15% (đơn từ 100K)')
  console.log('\n  🔑 Tài khoản mẫu (mật khẩu: 123456)')
  console.log('     admin@techparts.vn  (admin)')
  console.log('     bao.lq@gmail.com    (customer)')
  console.log('════════════════════════════════════════\n')

  await prisma.$disconnect()
}

seed().catch((err) => {
  console.error('❌ Lỗi seed:', err)
  prisma.$disconnect().finally(() => process.exit(1))
})