import { Link } from 'react-router-dom'

function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gpt-dark-sidebar via-gpt-dark-main to-gpt-dark-light text-white">
      <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <header className="text-center mb-16">
          <h1 className="text-6xl font-bold mb-4 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            AI Chatbot
          </h1>
          <p className="text-xl text-gpt-gray">
            Trợ lý AI thông minh với khả năng tìm kiếm tài liệu
          </p>
        </header>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-gpt-dark-light p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">💬</div>
            <h3 className="text-2xl font-semibold mb-3">Chat thông minh</h3>
            <p className="text-gpt-gray">
              Trò chuyện với AI sử dụng các mô hình ngôn ngữ tiên tiến nhất
            </p>
          </div>

          <div className="bg-gpt-dark-light p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">📚</div>
            <h3 className="text-2xl font-semibold mb-3">Quản lý tài liệu</h3>
            <p className="text-gpt-gray">
              Upload và tổ chức tài liệu của bạn thành các bộ sưu tập
            </p>
          </div>

          <div className="bg-gpt-dark-light p-8 rounded-lg shadow-lg hover:shadow-xl transition-shadow">
            <div className="text-4xl mb-4">👥</div>
            <h3 className="text-2xl font-semibold mb-3">Chia sẻ nhóm</h3>
            <p className="text-gpt-gray">
              Tạo nhóm và chia sẻ tài liệu với đồng nghiệp
            </p>
          </div>
        </div>

        {/* How to use */}
        <div className="bg-gpt-dark-light p-8 rounded-lg shadow-lg mb-16">
          <h2 className="text-3xl font-bold mb-6 text-center">Cách sử dụng</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="flex items-start space-x-4">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">
                1
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Đăng ký tài khoản</h4>
                <p className="text-gpt-gray">Tạo tài khoản miễn phí để bắt đầu</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">
                2
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Upload tài liệu</h4>
                <p className="text-gpt-gray">Tạo collection và thêm tài liệu của bạn</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">
                3
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Chat với AI</h4>
                <p className="text-gpt-gray">Đặt câu hỏi dựa trên tài liệu của bạn</p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="bg-blue-500 text-white rounded-full w-10 h-10 flex items-center justify-center flex-shrink-0 font-bold">
                4
              </div>
              <div>
                <h4 className="text-xl font-semibold mb-2">Chia sẻ và cộng tác</h4>
                <p className="text-gpt-gray">Làm việc nhóm với tài liệu chung</p>
              </div>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link
            to="/auth"
            className="inline-block bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-bold text-lg px-12 py-4 rounded-full transition-all transform hover:scale-105 shadow-lg"
          >
            Bắt đầu ngay
          </Link>
        </div>
      </div>
    </div>
  )
}

export default HomePage
