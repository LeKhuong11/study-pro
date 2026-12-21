# Study Pro — Đặc Tả Dự Án & Hướng Dẫn AI Code (AI Prompt Spec)

> **Hướng dẫn sử dụng:** Hãy đưa toàn bộ file Markdown này cho AI (Cursor, Windsurf, ChatGPT, Claude, v.v.) và yêu cầu: *"Hãy xây dựng dự án Study Pro theo đúng đặc tả trong file này."*

---

## 1. Tổng quan dự án
* **Tên ứng dụng:** **Study Pro** (viết tắt trên logo: `Study` + badge `PRO`).
* **Mục tiêu:** Web ôn tập học kỳ nội bộ cho lớp, ưu tiên **mobile-first**, load nhanh, dễ nhập đề từ file JSON, không cần backend.
* **Tech Stack bắt buộc:**
  * **React (Vite)** + **TypeScript** (bản thường, không cần React Compiler).
  * **Tailwind CSS v4** (`@import "tailwindcss";` trong `src/index.css`).
  * **Lucide React** (`lucide-react`) cho toàn bộ hệ thống icon.
  * **Lưu trữ:** File JSON tĩnh cho nội dung đề thi & lý thuyết + `localStorage` cho lịch sử điểm, danh sách câu hay sai và chế độ Sáng/Tối.

---

## 2. Phong cách thiết kế & Thương hiệu (UI/UX)
* **Phong cách:** Hiện đại, trẻ trung, bo góc mềm mại (`rounded-xl`, `rounded-2xl`, `rounded-3xl`), có hỗ trợ **Dark Mode / Light Mode** (`darkMode: 'class'`).
* **Bảng màu chính:**
  * Nền Sáng: `bg-slate-50`, card `bg-white`, viền `border-slate-200`.
  * Nền Tối: `bg-slate-950`, card `bg-slate-900`, viền `border-slate-800`.
  * Màu nhấn (Brand): Gradient xanh dương / Indigo (`from-indigo-600 to-blue-500`), nút chính `bg-indigo-600 hover:bg-indigo-700`.
  * Đúng: `emerald-500` / `emerald-600`.
  * Sai: `rose-500` / `rose-600`.
  * Cảnh báo / Ôn câu sai: `amber-500` / `orange-500`.
* **Logo Study Pro (SVG ở Header):**
  * Khung vuông bo góc `w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 via-indigo-500 to-blue-500`.
  * Icon SVG kết hợp mũ tốt nghiệp tối giản phía trên quyển sách mở.
  * Chữ `Study` (in đậm `font-extrabold text-xl`) + badge `PRO` (`rounded-lg bg-gradient-to-r from-indigo-600 to-blue-500 text-white text-[11px] font-extrabold uppercase`).
* **Font chữ:** `Inter` (cho văn bản) và font `monospace` (cho các khối code trong câu hỏi trắc nghiệm).

---

## 3. Cấu trúc thư mục chuẩn

```text
study-pro/
├── public/
│   └── data/
│       ├── subjects.json           # Danh sách môn học (hiển thị trang chủ)
│       ├── lap-trinh-python.json   # Dữ liệu môn mẫu (có code snippet + độ khó)
│       ├── triet-hoc.json
│       └── mang-may-tinh.json
├── src/
│   ├── types/
│   │   └── index.ts                # Định nghĩa TypeScript interfaces
│   ├── utils/
│   │   ├── storage.ts              # Đọc/ghi localStorage (history, wrongIds, theme)
│   │   └── shuffle.ts              # Hàm trộn câu hỏi & đáp án an toàn
│   ├── components/
│   │   ├── Header.tsx              # Logo Study Pro + Nút Lịch sử + Dark/Light toggle
│   │   ├── HistoryModal.tsx        # Modal xem & xóa lịch sử điểm (xác nhận 2 bước)
│   │   └── QuizCard.tsx            # Component câu hỏi trắc nghiệm (theo mẫu UI)
│   ├── pages/
│   │   ├── HomePage.tsx            # Chọn môn học
│   │   ├── SubjectPage.tsx         # Chọn chủ đề + Banner ôn câu hay sai
│   │   ├── TheoryPage.tsx          # Học lý thuyết (Accordion & Flashcard 3D)
│   │   ├── QuizSetupPage.tsx       # Chọn chế độ Ôn luyện / Thi thử + Toggle trộn đề
│   │   ├── QuizPage.tsx            # Màn hình làm trắc nghiệm
│   │   └── ResultPage.tsx          # Màn hình điểm số + Xem lại chi tiết từng câu
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
└── package.json
```

---

## 4. Đặc tả cấu trúc dữ liệu (TypeScript & JSON)

### 4.1. Interfaces (`src/types/index.ts`)
```ts
export type Difficulty = 'Dễ' | 'Trung bình' | 'Khó';

export interface TheoryItem {
  heading: string;
  content: string;
}

export interface Question {
  id: string;                  // Bắt buộc duy nhất (vd: "py_c1_005")
  difficulty?: Difficulty;     // Nhãn độ khó hiển thị cạnh "Câu X."
  question: string;            // Nội dung câu hỏi
  code?: string;               // Đoạn code mẫu (tùy chọn, dùng cho môn lập trình)
  options: string[];           // Mảng 4 đáp án
  correctIndex: number;        // Chỉ số đáp án đúng (0, 1, 2, 3) - KHÔNG dùng chữ A/B/C/D
  explanation: string;         // Giải thích chi tiết (hiển thị ngay sau khi chọn dù đúng hay sai)
}

export interface Topic {
  id: string;
  title: string;
  theory: TheoryItem[];
  questions: Question[];
}

export interface SubjectData {
  id: string;
  name: string;
  shortDesc: string;
  badge: string;               // vd: "Đại cương", "Chuyên ngành"
  topics: Topic[];
}

export interface HistoryEntry {
  id: string;
  subjectId: string;
  subjectName: string;
  topicTitle: string;
  mode: 'Ôn luyện' | 'Thi thử';
  score: number;
  total: number;
  timestamp: string;
}
```

### 4.2. Quy tắc `localStorage`
* `studypro_theme`: `'light' | 'dark'`
* `studypro_history`: `HistoryEntry[]` (tối đa 50 lượt gần nhất)
* `studypro_wrong_questions`: `Record<string, string[]>` (key là `subjectId`, value là mảng các `question.id` làm sai)

---

## 5. Đặc tả chi tiết màn hình Làm Trắc Nghiệm (`QuizCard.tsx`)

Đây là **phần quan trọng nhất** của dự án, yêu cầu AI code đúng theo thiết kế sau:

1. **Dòng tiêu đề câu hỏi:**
   * Hiển thị **`Câu {số}.`** màu xanh dương/indigo nổi bật (`font-bold text-indigo-600 dark:text-sky-400`).
   * Ngay bên cạnh là **badge độ khó** dạng viên thuốc (`rounded-full border px-2 py-0.5 text-xs font-semibold`):
     * `Dễ`: xanh lá (`border-emerald-500/60 text-emerald-600 dark:text-emerald-400 bg-emerald-500/10`)
     * `Trung bình`: vàng cam (`border-amber-500/60 text-amber-600 dark:text-amber-400 bg-amber-500/10`)
     * `Khó`: đỏ (`border-rose-500/60 text-rose-600 dark:text-rose-400 bg-rose-500/10`)
   * Tiếp theo là nội dung câu hỏi (`question`).
2. **Khối code mẫu (nếu `question.code` tồn tại):**
   * Hiển thị trong thẻ `<pre><code>` bo góc `rounded-xl`, nền tối dịu (`bg-slate-100 dark:bg-slate-800/90`), viền mảnh `border border-slate-200 dark:border-slate-700`, font `font-mono text-sm`, cho phép cuộn ngang (`overflow-x-auto`) trên điện thoại.
3. **Danh sách 4 đáp án (`a.`, `b.`, `c.`, `d.`):**
   * Thiết kế dạng nút dài toàn chiều rộng, bo góc `rounded-xl`, viền rõ ràng, dễ bấm bằng 1 tay trên điện thoại.
   * **Trước khi chọn:** Hover đổi viền nhẹ sang `indigo-400`.
   * **Sau khi chọn đáp án:**
     * Khóa không cho chọn lại câu đó.
     * Đáp án **đúng**: Viền xanh lá (`border-emerald-500`), nền xanh lá mờ (`bg-emerald-500/10`), chữ xanh lá (`text-emerald-700 dark:text-emerald-400`).
     * Đáp án **sai** (nếu người dùng chọn nhầm): Viền đỏ (`border-rose-500`), nền đỏ mờ (`bg-rose-500/10`), chữ đỏ (`text-rose-700 dark:text-rose-400`).
4. **Khu vực giải thích (BẮT BUỘC hiện ngay sau khi chọn — dù ĐÚNG hay SAI):**
   * Dòng trạng thái:
     * Nếu đúng: **`Đúng ✓`** màu xanh lá (`font-bold text-emerald-600 dark:text-emerald-400`).
     * Nếu sai: **`Chưa đúng ✗`** màu đỏ (`font-bold text-rose-600 dark:text-rose-400`).
   * Hộp giải thích phía dưới:
     * Có **viền trái dày màu xanh dương** (`border-l-4 border-sky-500 dark:border-sky-400`), nền `bg-slate-100/80 dark:bg-slate-800/70`, bo góc phải `rounded-r-xl`, padding `p-4`.
     * Hỗ trợ hiển thị xuống dòng (`whitespace-pre-line`) và giữ nguyên khoảng trắng cho các biểu thức/ví dụ code.

---

## 6. Yêu cầu các luồng tính năng còn lại
1. **Trang chủ (`HomePage`):** Lưới thẻ môn học hiển thị tên môn, badge phân loại, mô tả ngắn, số chủ đề, số câu hỏi, số câu sai (nếu có) và điểm lần làm gần nhất.
2. **Trang Môn học (`SubjectPage`):**
   * Nếu môn đó có câu sai trong `localStorage`, hiển thị banner màu vàng/cam **`Ôn lại các câu hay sai (X câu)`** kèm nút **`Ôn ngay`**.
   * Danh sách các chủ đề, mỗi chủ đề có 2 nút: **`Học lý thuyết`** và **`Làm trắc nghiệm`**.
3. **Trang Lý thuyết (`TheoryPage`):**
   * Có tab chuyển đổi giữa **Mục thu gọn (Accordion)** và **Thẻ lật 3D (Flashcard)**.
4. **Trang Thiết lập Quiz (`QuizSetupPage`):**
   * Công tắc (Toggle) **Trộn câu hỏi & đáp án** (mặc định bật). Khi trộn, so sánh đáp án bằng **chuỗi văn bản gốc** (`correctText`) thay vì `index` để tránh sai lệch.
   * Chọn 2 chế độ: **Ôn luyện** (không giới hạn thời gian) hoặc **Thi thử** (có đồng hồ đếm ngược).
5. **Trang Kết quả (`ResultPage`):**
   * Hiển thị điểm số (`score/total`), tỷ lệ `%`, lời nhận xét, số câu sai vừa được tự động lưu.
   * 3 nút hành động: **Làm lại bài này**, **Xem lại từng câu** (toggle mở danh sách chi tiết đúng/sai kèm giải thích), **Về chủ đề**.
6. **Modal Lịch sử (`HistoryModal`):**
   * Xem danh sách điểm đã lưu theo thứ tự mới nhất lên đầu.
   * Nút **Xóa lịch sử** có xác nhận 2 bước ngay trên giao diện (không dùng `window.confirm()`).

---

## 7. Checklist nghiệm thu cho AI
- [ ] Code sạch, tách component hợp lý, không có lỗi TypeScript.
- [ ] Mobile-first: hiển thị đẹp và dễ bấm trên màn hình điện thoại (`375px` trở lên).
- [ ] Chuyển đổi Light/Dark mode mượt mà và nhớ lựa chọn khi tải lại trang.
- [ ] Chọn đáp án xong **bắt buộc** hiện trạng thái Đúng/Sai + hộp giải thích viền trái xanh dương ở cả trường hợp đúng lẫn sai.
- [ ] Hỗ trợ hiển thị khối `code` đẹp mắt cho các câu hỏi môn lập trình.