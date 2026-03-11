import { Article } from '../types/article';

export const mockArticles: Article[] = [
    {
        id: '1',
        title: 'Trí tuệ nhân tạo đang thay đổi cách chúng ta làm việc như thế nào',
        excerpt: 'Từ tự động hóa quy trình đến hỗ trợ ra quyết định, AI đang định hình lại mọi ngành nghề trong năm 2025.',
        content: `Trí tuệ nhân tạo (AI) không còn là một khái niệm xa vời trong phim khoa học viễn tưởng. Nó đã trở thành một phần không thể thiếu trong cuộc sống hàng ngày và đặc biệt là trong môi trường làm việc.

Theo báo cáo mới nhất từ McKinsey, hơn 65% doanh nghiệp toàn cầu đã áp dụng ít nhất một giải pháp AI vào quy trình kinh doanh của họ. Con số này tăng gần gấp đôi so với năm ngoái.

Trong lĩnh vực y tế, AI đang giúp các bác sĩ chẩn đoán bệnh chính xác hơn. Các thuật toán học sâu có thể phân tích hình ảnh X-quang và MRI với độ chính xác cao, thậm chí phát hiện các dấu hiệu bệnh mà mắt thường khó nhìn thấy.

Ngành tài chính cũng không nằm ngoài cuộc cách mạng này. Các ngân hàng lớn đang sử dụng AI để phát hiện gian lận, đánh giá rủi ro tín dụng và cá nhân hóa trải nghiệm khách hàng.

Tuy nhiên, sự phát triển nhanh chóng của AI cũng đặt ra nhiều câu hỏi về đạo đức và việc làm. Liệu AI có thay thế con người? Hay nó sẽ tạo ra những cơ hội mới mà chúng ta chưa từng nghĩ đến?`,
        category: 'Công nghệ',
        categorySlug: 'cong-nghe',
        authorId: '1',
        authorName: 'Nguyễn Văn An',
        tags: ['AI', 'Công nghệ', 'Tương lai'],
        status: 'published',
        viewCount: 1234,
        bookmarkCount: 89,
        publishedAt: '2025-03-10T08:00:00Z',
        updatedAt: '2025-03-10T08:00:00Z',
        isFeatured: true,
    },
    {
        id: '2',
        title: 'Thị trường bất động sản 2025: Cơ hội hay rủi ro?',
        excerpt: 'Phân tích chuyên sâu về xu hướng thị trường bất động sản trong bối cảnh kinh tế mới.',
        content: `Thị trường bất động sản Việt Nam đang trải qua giai đoạn biến động mạnh. Sau một thời kỳ sụt giảm, nhiều chuyên gia nhận định rằng 2025 có thể là năm bản lề cho sự phục hồi.

Theo số liệu từ Bộ Xây dựng, số lượng giao dịch trong quý đầu năm đã tăng 45% so với cùng kỳ năm trước. Tuy nhiên, giá bất động sản vẫn ở mức cao, đặc biệt tại các thành phố lớn.

Phân khúc căn hộ chung cư tiếp tục là lựa chọn phổ biến nhất cho người mua lần đầu. Với mức giá dao động từ 2-4 tỷ đồng, đây được coi là phân khúc vừa tầm với thu nhập trung bình.

Đất nền tại các tỉnh vệ tinh như Long An, Bình Dương cũng đang thu hút sự quan tâm lớn nhờ hạ tầng giao thông được cải thiện đáng kể.`,
        category: 'Kinh doanh',
        categorySlug: 'kinh-doanh',
        authorId: '2',
        authorName: 'Trần Thị Bình',
        tags: ['Bất động sản', 'Đầu tư', 'Kinh tế'],
        status: 'published',
        viewCount: 856,
        bookmarkCount: 42,
        publishedAt: '2025-03-09T14:30:00Z',
        updatedAt: '2025-03-09T14:30:00Z',
    },
    {
        id: '3',
        title: 'Đội tuyển Việt Nam chuẩn bị cho vòng loại World Cup',
        excerpt: 'Huấn luyện viên đã công bố danh sách triệu tập cho loạt trận vòng loại sắp tới.',
        content: `Đội tuyển bóng đá Việt Nam đang trong giai đoạn chuẩn bị tích cực cho loạt trận vòng loại World Cup 2026 khu vực châu Á.

Huấn luyện viên trưởng đã công bố danh sách 30 cầu thủ được triệu tập, trong đó có nhiều gương mặt mới từ V-League.

Các cầu thủ sẽ tập trung tại Hà Nội trong vòng 10 ngày trước khi di chuyển đến nước chủ nhà cho trận đấu đầu tiên.

Mục tiêu của đội tuyển là giành được ít nhất 4 điểm từ 2 trận sắp tới để giữ vững vị trí trong bảng đấu.`,
        category: 'Thể thao',
        categorySlug: 'the-thao',
        authorId: '3',
        authorName: 'Lê Minh Cường',
        tags: ['Bóng đá', 'World Cup', 'Đội tuyển'],
        status: 'published',
        viewCount: 2341,
        bookmarkCount: 156,
        publishedAt: '2025-03-08T10:00:00Z',
        updatedAt: '2025-03-08T10:00:00Z',
    },
    {
        id: '4',
        title: 'Xu hướng ăn uống lành mạnh: Từ farm-to-table đến plant-based',
        excerpt: 'Người tiêu dùng đang ngày càng quan tâm đến nguồn gốc thực phẩm và chế độ ăn bền vững.',
        content: `Xu hướng ăn uống lành mạnh đang thay đổi nhanh chóng. Người tiêu dùng Việt Nam, đặc biệt là thế hệ trẻ, đang chuyển dần sang các lựa chọn thực phẩm có nguồn gốc rõ ràng.

Mô hình farm-to-table, nơi thực phẩm được đưa trực tiếp từ nông trại đến bàn ăn, đang phát triển mạnh tại các thành phố lớn.

Bên cạnh đó, chế độ ăn plant-based không còn là xu hướng của riêng phương Tây. Nhiều nhà hàng tại Việt Nam đã bắt đầu cung cấp các thực đơn hoàn toàn từ thực vật.`,
        category: 'Sức khỏe',
        categorySlug: 'suc-khoe',
        authorId: '2',
        authorName: 'Trần Thị Bình',
        tags: ['Sức khỏe', 'Ẩm thực', 'Lành mạnh'],
        status: 'published',
        viewCount: 567,
        bookmarkCount: 78,
        publishedAt: '2025-03-07T09:15:00Z',
        updatedAt: '2025-03-07T09:15:00Z',
    },
    {
        id: '5',
        title: 'Startup Việt nhận vốn đầu tư 50 triệu USD từ quỹ ngoại',
        excerpt: 'Thương vụ đầu tư lớn nhất quý 1/2025 trong lĩnh vực fintech tại Đông Nam Á.',
        content: `Một startup fintech Việt Nam vừa hoàn tất vòng gọi vốn Series C trị giá 50 triệu USD, đánh dấu thương vụ đầu tư lớn nhất trong lĩnh vực công nghệ tài chính tại Đông Nam Á trong quý đầu năm 2025.

Khoản đầu tư được dẫn dắt bởi một quỹ đầu tư mạo hiểm có trụ sở tại Singapore, với sự tham gia của nhiều nhà đầu tư quốc tế.

Startup này hiện có hơn 5 triệu người dùng và xử lý hơn 1 tỷ USD giao dịch mỗi tháng.`,
        category: 'Kinh doanh',
        categorySlug: 'kinh-doanh',
        authorId: '1',
        authorName: 'Nguyễn Văn An',
        tags: ['Startup', 'Fintech', 'Đầu tư'],
        status: 'published',
        viewCount: 1089,
        bookmarkCount: 63,
        publishedAt: '2025-03-06T16:45:00Z',
        updatedAt: '2025-03-06T16:45:00Z',
    },
    {
        id: '6',
        title: 'Nghiên cứu mới về vắc-xin phòng bệnh ung thư',
        excerpt: 'Các nhà khoa học công bố kết quả thử nghiệm giai đoạn 3 đầy hứa hẹn.',
        content: `Một nhóm nghiên cứu quốc tế vừa công bố kết quả thử nghiệm lâm sàng giai đoạn 3 của loại vắc-xin mRNA phòng một số loại ung thư phổ biến.

Kết quả cho thấy vắc-xin có hiệu quả giảm 44% nguy cơ tái phát ở bệnh nhân ung thư da giai đoạn III và IV khi kết hợp với liệu pháp miễn dịch.

Đây là bước tiến quan trọng trong cuộc chiến chống ung thư, mở ra hy vọng mới cho hàng triệu bệnh nhân trên toàn thế giới.`,
        category: 'Khoa học',
        categorySlug: 'khoa-hoc',
        authorId: '1',
        authorName: 'Nguyễn Văn An',
        tags: ['Khoa học', 'Y tế', 'Ung thư'],
        status: 'published',
        viewCount: 923,
        bookmarkCount: 94,
        publishedAt: '2025-03-05T11:00:00Z',
        updatedAt: '2025-03-05T11:00:00Z',
        isFeatured: true,
    },
    {
        id: '7',
        title: 'Bài viết chờ duyệt: Đánh giá iPhone 17 Pro Max',
        excerpt: 'Đánh giá chi tiết sau 2 tuần sử dụng mẫu iPhone mới nhất của Apple.',
        content: 'Nội dung bài viết đang chờ duyệt...',
        category: 'Công nghệ',
        categorySlug: 'cong-nghe',
        authorId: '3',
        authorName: 'Lê Minh Cường',
        tags: ['iPhone', 'Apple', 'Đánh giá'],
        status: 'pending',
        viewCount: 0,
        bookmarkCount: 0,
        publishedAt: '2025-03-10T20:00:00Z',
        updatedAt: '2025-03-10T20:00:00Z',
    },
    {
        id: '8',
        title: 'Draft: Tổng hợp sự kiện thể thao tuần này',
        excerpt: 'Bản nháp tổng hợp các sự kiện thể thao đáng chú ý.',
        content: 'Đang viết...',
        category: 'Thể thao',
        categorySlug: 'the-thao',
        authorId: '3',
        authorName: 'Lê Minh Cường',
        tags: ['Thể thao'],
        status: 'draft',
        viewCount: 0,
        bookmarkCount: 0,
        publishedAt: '2025-03-10T22:00:00Z',
        updatedAt: '2025-03-10T22:00:00Z',
    },
];
