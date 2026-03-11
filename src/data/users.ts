import { User } from '../types/user';

export const mockUsers: User[] = [
    {
        id: '1',
        name: 'Nguyễn Văn An',
        email: 'an.nguyen@email.com',
        bio: 'Nhà báo chuyên mảng công nghệ với 10 năm kinh nghiệm',
        role: 'author',
        avatarInitial: 'A',
        createdAt: '2024-01-15',
        articleCount: 45,
    },
    {
        id: '2',
        name: 'Trần Thị Bình',
        email: 'binh.tran@email.com',
        bio: 'Biên tập viên kinh tế tại Sài Gòn',
        role: 'author',
        avatarInitial: 'B',
        createdAt: '2024-02-20',
        articleCount: 32,
    },
    {
        id: '3',
        name: 'Lê Minh Cường',
        email: 'cuong.le@email.com',
        bio: 'Phóng viên thể thao',
        role: 'author',
        avatarInitial: 'C',
        createdAt: '2024-03-10',
        articleCount: 28,
    },
    {
        id: '4',
        name: 'Phạm Hồng Đào',
        email: 'dao.pham@email.com',
        bio: '',
        role: 'user',
        avatarInitial: 'Đ',
        createdAt: '2024-06-01',
    },
    {
        id: '5',
        name: 'Admin System',
        email: 'admin@papernews.vn',
        bio: 'Quản trị viên hệ thống',
        role: 'admin',
        avatarInitial: 'A',
        createdAt: '2024-01-01',
    },
];

export const currentUser: User = mockUsers[0];
