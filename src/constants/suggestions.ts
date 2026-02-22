export interface Suggestion {
  label: string;
  prompt: string;
  category: 'frontend' | 'backend' | 'styling' | 'optimization' | 'general';
}

export const SUGGESTIONS: Suggestion[] = [
  {
    label: 'Tạo Landing Page React',
    prompt: 'Viết một component React hoàn chỉnh cho một Landing Page hiện đại, sử dụng Tailwind CSS. Bao gồm Hero section, Features, và Footer.',
    category: 'frontend'
  },
  {
    label: 'Giải thích useEffect',
    prompt: 'Giải thích chi tiết cách hoạt động của hook useEffect trong React, kèm theo các ví dụ về dependency array và cleanup function.',
    category: 'frontend'
  },
  {
    label: 'Layout Bento Grid',
    prompt: 'Hướng dẫn cách tạo layout Bento Grid bằng Tailwind CSS. Cung cấp mã nguồn cho một dashboard mẫu.',
    category: 'styling'
  },
  {
    label: 'Tối ưu hóa Performance',
    prompt: 'Cung cấp các kỹ thuật tối ưu hóa hiệu suất cho ứng dụng React (memo, useMemo, useCallback, code splitting).',
    category: 'optimization'
  },
  {
    label: 'Xây dựng API Express',
    prompt: 'Viết một boilerplate cho server Express.js với TypeScript, bao gồm middleware xử lý lỗi và kết nối database mẫu.',
    category: 'backend'
  },
  {
    label: 'API JSON đơn giản',
    prompt: 'Tạo một endpoint API Express.js đơn giản trả về dữ liệu JSON (ví dụ: danh sách sản phẩm) kèm theo hướng dẫn cách test bằng fetch hoặc curl.',
    category: 'backend'
  },
  {
    label: 'Animation với Motion',
    prompt: 'Hướng dẫn cách sử dụng thư viện motion (framer-motion) để tạo hiệu ứng xuất hiện mượt mà cho các phần tử trong trang web.',
    category: 'styling'
  },
  {
    label: 'Responsive Design Tips',
    prompt: 'Các quy tắc quan trọng khi thiết kế giao diện responsive. Cách sử dụng breakpoint trong Tailwind CSS hiệu quả.',
    category: 'styling'
  },
  {
    label: 'Xử lý Form trong React',
    prompt: 'Cách tốt nhất để quản lý state của form phức tạp trong React mà không cần thư viện bên thứ ba.',
    category: 'frontend'
  }
];

export const CODE_ACTIONS = [
  { label: 'Giải thích mã này', action: 'Hãy giải thích chi tiết đoạn mã này hoạt động như thế nào.' },
  { label: 'Tối ưu hiệu suất', action: 'Hãy tối ưu hóa đoạn mã này để đạt hiệu suất tốt hơn.' },
  { label: 'Thêm TypeScript', action: 'Hãy chuyển đoạn mã này sang TypeScript với các interface đầy đủ.' },
  { label: 'Tìm lỗi tiềm ẩn', action: 'Hãy kiểm tra đoạn mã này xem có lỗi logic hoặc bảo mật nào không.' },
  { label: 'Viết Unit Test', action: 'Hãy viết các bản kiểm thử (unit tests) cho đoạn mã này bằng Vitest hoặc Jest.' }
];
