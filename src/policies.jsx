import React from 'react'
import { Icon } from './common'

export const POLICIES = [
  {
    slug: 'thong-tin-cua-hang',
    title: 'Thông tin cửa hàng & điều kiện giao dịch',
    summary: 'Phạm vi hoạt động thử nghiệm, thông tin sản phẩm và giới hạn trách nhiệm.',
    sections: [
      {
        heading: 'Phạm vi vận hành hiện tại',
        body: 'GreenSpace là website thương mại điện tử mô phỏng thuộc đồ án học phần Thương mại điện tử, chuyên giới thiệu và thử nghiệm quy trình bán cây cảnh mini tại khu vực nội thành Buôn Ma Thuột.',
      },
      {
        heading: 'Thông tin pháp lý trước khi mở bán thật',
        body: 'Trước khi vận hành thương mại chính thức, cửa hàng cần công bố đầy đủ thông tin định danh người bán, mã số thuế/giấy đăng ký kinh doanh, địa chỉ giao dịch, số điện thoại liên hệ và hoàn tất thủ tục thông báo theo Luật Thương mại điện tử.',
      },
      {
        heading: 'Điều kiện sản phẩm',
        body: 'Giá hiển thị theo từng chậu kèm quy cách đo lường (khi có) và chưa bao gồm phí giao hàng. Tiền cây và phí giao luôn được tách riêng trước khi khách xác nhận đặt đơn.',
      },
    ],
  },
  {
    slug: 'mua-hang-dat-don',
    title: 'Chính sách đặt hàng & xác nhận tồn kho',
    summary: 'Quy định khóa giá, mã đơn GS- và nguyên tắc trừ kho khi xác nhận.',
    sections: [
      {
        heading: 'Đặt nhanh hoặc qua tài khoản',
        body: 'Khách hàng có thể đặt nhanh không cần tài khoản (nhận mã đơn GS- và mã tra cứu riêng) hoặc đăng ký/đăng nhập tại mục Tài khoản (#/tai-khoan) để theo dõi danh sách đơn của chính mình.',
      },
      {
        heading: 'Khóa giá và kiểm tra máy chủ',
        body: 'Khi đặt hàng, máy chủ tự tính lại tiền cây, mã giảm giá (nếu hợp lệ) và phí giao. Nếu giá bán hoặc phí giao vừa thay đổi so với giỏ hàng, máy chủ từ chối mã cũ (409) để khách kiểm tra lại tổng mới trước khi xác nhận.',
      },
      {
        heading: 'Trừ kho khi xác nhận đơn',
        body: 'Đơn mới ở trạng thái Chờ xác nhận chưa giữ tồn kho nhằm tránh giam hàng do đơn ảo. Khi cửa hàng xác nhận đơn, hệ thống kiểm tra đủ số lượng cho mọi dòng rồi mới trừ kho một lần duy nhất.',
      },
    ],
  },
  {
    slug: 'thanh-toan',
    title: 'Chính sách thanh toán',
    summary: 'COD, chuyển khoản đối soát thủ công và cổng sandbox mô phỏng HMAC.',
    sections: [
      {
        heading: 'Thanh toán khi nhận hàng (COD)',
        body: 'Khách thanh toán trực tiếp cho người giao khi kiểm tra xong kiện hàng. Cửa hàng đối chiếu tiền thu hộ từ đối tác giao hàng sau khi hoàn tất giao.',
      },
      {
        heading: 'Chuyển khoản ngân hàng (đối soát thủ công)',
        body: 'Khi bật hình thức chuyển khoản, khách nên chờ cửa hàng xác nhận còn hàng trước khi chuyển đúng số tiền với nội dung là mã đơn GS-. Nhân viên/quản trị chỉ bấm Xác nhận đã nhận tiền sau khi đối chiếu biến động tài khoản thực.',
      },
      {
        heading: 'Cổng thanh toán sandbox mô phỏng',
        body: 'Bản thử nghiệm TMĐT có cổng sandbox cục bộ sử dụng chữ ký HMAC-SHA256, chống xử lý lặp (idempotency) và trạng thái hết hạn (EXPIRED). Hệ thống chưa kết nối khóa merchant thật của VNPay, MoMo hoặc PayOS.',
      },
    ],
  },
  {
    slug: 'van-chuyen',
    title: 'Chính sách giao hàng & đồng kiểm cây sống',
    summary: 'Khu vực phục vụ, phí giao minh bạch và lưu ý kiểm tra khi nhận.',
    sections: [
      {
        heading: 'Phạm vi và phí giao dự kiến',
        body: 'Phạm vi thử nghiệm tập trung ở nội thành Buôn Ma Thuột nhằm hạn chế thời gian vận chuyển cây sống. Phí giao được tách rõ theo cấu hình cửa hàng hoặc báo giá mô phỏng từ dịch vụ 3PL (GS3PL-...).',
      },
      {
        heading: 'Đóng gói và đồng kiểm',
        body: 'Cây và chậu gốm cần được cố định chống sốc và giữ ẩm trước khi bàn giao vận chuyển. Người mua nên đồng kiểm tình trạng chậu, tán lá và chụp ảnh/quay video mở hàng ngay khi nhận để làm căn cứ hỗ trợ.',
      },
      {
        heading: 'Trạng thái vận chuyển tách riêng',
        body: 'Hệ thống tách ba trạng thái độc lập gồm trạng thái đơn hàng (status), trạng thái thanh toán (paymentStatus) và trạng thái vận chuyển (shippingStatus) để hạn chế giao đơn chuyển khoản chưa ghi nhận tiền.',
      },
    ],
  },
  {
    slug: 'doi-tra-hoan-tien',
    title: 'Chính sách đổi trả, hoàn tiền & hủy đơn',
    summary: 'Điều kiện hủy đơn, hoàn kho một lần và hướng xử lý cây/chậu hư hỏng.',
    sections: [
      {
        heading: 'Hủy đơn trước khi thu tiền và giao đi',
        body: 'Đơn chưa giao và chưa ghi nhận đã thu tiền (PAID) có thể được hủy. Nếu đơn đã xác nhận trước đó, hệ thống chỉ hoàn lại số chậu đã trừ vào kho đúng một lần.',
      },
      {
        heading: 'Đơn đã thu tiền hoặc đang giao',
        body: 'Máy chủ chặn thao tác hủy trực tiếp (409) đối với đơn đã ghi nhận thanh toán hoặc đã bàn giao vận chuyển để tránh sai lệch đối soát. Trường hợp phát sinh sẽ được xử lý theo quy trình hoàn tiền/logistics ngược.',
      },
      {
        heading: 'Đổi trả do lỗi giao hoặc cây hư hỏng',
        body: 'Cây gãy, dập hoặc chậu nứt do đóng gói/vận chuyển cần gửi kèm ảnh hoặc video hiện trạng qua mục Liên hệ (#/lien-he) trong thời hạn đồng kiểm ngắn để cửa hàng xác minh phương án đổi cây hoặc hoàn tiền.',
      },
    ],
  },
  {
    slug: 'bao-mat-du-lieu',
    title: 'Chính sách bảo mật & dữ liệu cá nhân',
    summary: 'Nguyên tắc thu thập tối thiểu, băm mật khẩu/mã tra cứu và chống BOLA.',
    sections: [
      {
        heading: 'Thu thập tối thiểu',
        body: 'Cửa hàng chỉ thu thập họ tên, số điện thoại và địa chỉ để phục vụ xác nhận và giao đơn; email dùng cho tài khoản khách hoặc phản hồi liên hệ.',
      },
      {
        heading: 'Bảo vệ mật khẩu và chống truy cập chéo (BOLA)',
        body: 'Mật khẩu tài khoản được băm bằng Argon2id. Mã tra cứu đơn và phản hồi được tạo ngẫu nhiên và lưu dưới dạng băm SHA-256. Khách đã đăng nhập chỉ đọc được danh sách đơn thuộc chính phiên của mình.',
      },
      {
        heading: 'Phiên đăng nhập và chống giả mạo yêu cầu',
        body: 'Cookie phiên đặt HttpOnly và SameSite=Lax; các thao tác ghi dữ liệu kiểm tra Origin hợp lệ, tiêu đề X-GreenSpace: 1 và mã CSRF đối với khu vực quản trị.',
      },
    ],
  },
  {
    slug: 'khieu-nai',
    title: 'Quy trình tiếp nhận & giải quyết khiếu nại',
    summary: 'Gửi yêu cầu kèm mã đơn GS-, tra cứu riêng bằng mã bảo mật.',
    sections: [
      {
        heading: 'Bước 1 — Gửi thông tin',
        body: 'Khách hàng gửi mô tả vấn đề kèm mã đơn GS- tại trang Liên hệ (#/lien-he). Mỗi yêu cầu được cấp một mã tra cứu riêng để bảo vệ thông tin cá nhân.',
      },
      {
        heading: 'Bước 2 — Kiểm tra và phản hồi',
        body: 'Nhân viên/quản trị viên tiếp nhận tại hộp thư quản trị, đối chiếu trạng thái đơn, bằng chứng đồng kiểm hoặc biến động giao dịch rồi cập nhật nội dung trả lời.',
      },
      {
        heading: 'Bước 3 — Theo dõi kết quả',
        body: 'Khách hàng mở mục Tra cứu phản hồi (#/tra-cuu) và nhập mã riêng để đọc câu trả lời mà không làm lộ họ tên hoặc email của người gửi.',
      },
    ],
  },
]

export function Policies({ slug }) {
  const active = slug ? POLICIES.find((p) => p.slug === slug) : null
  if (slug && !active) {
    return (
      <section className="support">
        <aside>
          <span className="eyebrow">
            <Icon name="bag" /> Chính sách
          </span>
          <h1>Không tìm thấy trang chính sách</h1>
          <p>Đường dẫn chính sách này chưa tồn tại hoặc đã thay đổi.</p>
          <div className="actions">
            <a className="primary" href="#/chinh-sach">
              Xem 7 chính sách
            </a>
          </div>
        </aside>
      </section>
    )
  }

  return (
    <section className="support">
      <aside>
        <span className="eyebrow">
          <Icon name="bag" /> Chính sách cửa hàng
        </span>
        <h1>{active ? active.title : 'Chính sách GreenSpace'}</h1>
        <p>
          {active
            ? active.summary
            : 'Bảy trang chính sách tách riêng phục vụ minh bạch thông tin trong mô hình thử nghiệm TMĐT GreenSpace.'}
        </p>
        <nav aria-label="Danh sách 7 chính sách" style={{ display: 'grid', gap: 8, marginTop: 18 }}>
          {POLICIES.map((p, idx) => (
            <a
              key={p.slug}
              className="textlink"
              href={'#/chinh-sach/' + p.slug}
              aria-current={active?.slug === p.slug ? 'page' : undefined}
              style={{
                justifyContent: 'flex-start',
                fontWeight: active?.slug === p.slug ? 700 : 400,
              }}
            >
              {idx + 1}. {p.title}
            </a>
          ))}
        </nav>
      </aside>
      <div className="panel steps" style={{ display: 'grid', gap: 18 }}>
        {active ? (
          <>
            {active.sections.map((sec) => (
              <article key={sec.heading}>
                <h2>{sec.heading}</h2>
                <p>{sec.body}</p>
              </article>
            ))}
            <div className="actions" style={{ marginTop: 8 }}>
              <a className="textlink" href="#/chinh-sach">
                ← Xem tất cả 7 chính sách
              </a>
              <a className="textlink" href="#/lien-he">
                Gửi câu hỏi
              </a>
            </div>
          </>
        ) : (
          POLICIES.map((p, idx) => (
            <article key={p.slug}>
              <h2>
                <a href={'#/chinh-sach/' + p.slug}>
                  {idx + 1}. {p.title}
                </a>
              </h2>
              <p>{p.summary}</p>
            </article>
          ))
        )}
      </div>
    </section>
  )
}
