import React, { useState, useEffect } from 'react';
import {
  Terminal,
  Cpu,
  ShieldCheck,
  History,
  Sun,
  Moon,
  ChevronRight,
  ArrowLeft,
  Check,
  X,
} from 'lucide-react';

// =============================================================================
// 1. DỮ LIỆU MÔN HỌC, 9 CHỦ ĐỀ PYTHON & 4 CÂU HỎI MẪU THỰC TẾ
// =============================================================================
const PYTHON_TOPICS = [
  { code: 'cb', name: 'Cơ bản' },
  { code: 'dk', name: 'Điều kiện' },
  { code: 'lp', name: 'Vòng lặp' },
  { code: 'ds', name: 'List/Tuple/Set/Dict' },
  { code: 'str', name: 'Chuỗi' },
  { code: 'fn', name: 'Hàm' },
  { code: 'cls', name: 'Class' },
  { code: 'mod', name: 'Module' },
  { code: 'exc', name: 'Lỗi & ngoại lệ' },
];

const PYTHON_SAMPLE_QUESTIONS = [
  {
    id: 'python-055',
    topicCode: 'str',
    difficulty: 'Dễ',
    prompt: 'Cho biết kết quả của đoạn chương trình sau?',
    code: 'print("-".join(["2024", "05", "01"]))',
    options: [
      '2024-05-01',
      '-2024-05-01-',
      "['2024', '05', '01']",
      '2024 05 01',
    ],
    correctIndex: 0,
    explanation:
      '"-".join(...) nối các phần tử trong list lại, đặt dấu "-" vào GIỮA hai phần tử liền nhau (không thêm ở đầu và cuối).\n→ "2024" + "-" + "05" + "-" + "01" = "2024-05-01".',
  },
  {
    id: 'python-053',
    topicCode: 'str',
    difficulty: 'Trung bình',
    prompt: 'Cho biết kết quả của đoạn chương trình sau?',
    code: 's = "a,b,,c"\nprint(s.split(","))',
    options: [
      "['a', 'b', 'c']",
      "['a', 'b', '', 'c']",
      "['a,b,,c']",
      "['a', 'b', ',', 'c']",
    ],
    correctIndex: 1,
    explanation:
      'split(",") cắt chuỗi tại mỗi dấu phẩy: "a" | "b" | "" | "c".\nGiữa hai dấu phẩy liền nhau (,,) không có ký tự nào, nên tạo ra một chuỗi rỗng \'\'.\n→ [\'a\', \'b\', \'\', \'c\']',
  },
  {
    id: 'python-014',
    topicCode: 'ds',
    difficulty: 'Trung bình',
    prompt: 'Cho đoạn chương trình sau. Kết quả in ra màn hình là gì?',
    code: 'nums = [10, 20, 30, 40, 50, 60]\nprint(nums[4:1:-1])',
    options: [
      '[50, 40]',
      '[50, 40, 30]',
      '[40, 30]',
      '[]',
    ],
    correctIndex: 1,
    explanation:
      'Bước -1 nghĩa là đi lùi. Chỉ số: 10 → 0, 20 → 1, 30 → 2, 40 → 3, 50 → 4, 60 → 5.\n[4:1:-1]: bắt đầu ở chỉ số 4, lùi dần, dừng TRƯỚC chỉ số 1 (không lấy chỉ số 1).\n→ lấy chỉ số 4, 3, 2 → [50, 40, 30].',
  },
  {
    id: 'python-002',
    topicCode: 'cb',
    difficulty: 'Trung bình',
    prompt: 'Hàm bool(False + 1) trả về giá trị?',
    code: null,
    options: [
      'True',
      '1',
      'Gây ra lỗi',
      'False',
    ],
    correctIndex: 0,
    explanation:
      'Bước 1: Khi tính toán, Python coi False là 0 và True là 1.\nBước 2: False + 1 = 0 + 1 = 1.\nBước 3: bool(1): mọi số khác 0 khi đổi sang bool đều là True.\nKết quả là True (không phải số 1, vì bool() chỉ trả về True hoặc False).',
  },
];

const SUBJECTS = [
  {
    id: 'python',
    category: 'LẬP TRÌNH',
    title: 'Python',
    description: 'Ôn cú pháp, cấu trúc dữ liệu, hàm và các kiến thức lập trình Python.',
    topicCount: 9,
    questionCount: 160,
    available: true,
    icon: Terminal,
  },
  {
    id: 'ai',
    category: 'AI',
    title: 'Trí tuệ nhân tạo',
    description: 'Ôn kiến thức nền tảng về trí tuệ nhân tạo và học máy.',
    topicCount: 9,
    questionCount: 183,
    available: true,
    icon: Cpu,
  },
  {
    id: 'infosec',
    category: 'BẢO MẬT',
    title: 'An toàn thông tin',
    description: 'Ôn kiến thức nền tảng về bảo mật dữ liệu và hệ thống.',
    topicCount: 0,
    questionCount: 0,
    available: false,
    icon: ShieldCheck,
  },
];

function formatTimestamp(date) {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const mo = String(date.getMonth() + 1).padStart(2, '0');
  return `${hh}:${mm}:${ss} · ${dd}/${mo}`;
}

// =============================================================================
// 2. COMPONENT: CODE BLOCK (tô màu cú pháp Python dịu mắt, không neon)
// =============================================================================
function CodeBlock({ code, theme }) {
  const isDark = theme === 'dark';

  const renderTokenizedLine = (line, lineIdx) => {
    const tokens = [];
    const regex = /(".*?"|'.*?'|\b(?:print|for|in|if|else|def|return|True|False|None)\b|\b\d+\b)/g;
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(line)) !== null) {
      if (match.index > lastIndex) {
        tokens.push(
          <span key={`t-${lineIdx}-${lastIndex}`}>
            {line.slice(lastIndex, match.index)}
          </span>
        );
      }

      const value = match[0];
      let color = isDark ? '#E2E8F0' : '#0F172A';

      if (value.startsWith('"') || value.startsWith("'")) {
        color = isDark ? '#86EFAC' : '#15803D';
      } else if (/^\d+$/.test(value)) {
        color = isDark ? '#FCD34D' : '#B45309';
      } else {
        color = isDark ? '#93C5FD' : '#1D4ED8';
      }

      tokens.push(
        <span key={`m-${lineIdx}-${match.index}`} style={{ color }}>
          {value}
        </span>
      );
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < line.length) {
      tokens.push(
        <span key={`e-${lineIdx}-${lastIndex}`}>{line.slice(lastIndex)}</span>
      );
    }

    return tokens;
  };

  return (
    <pre
      className="p-4 rounded-lg border overflow-x-auto font-mono text-[13px] leading-relaxed"
      style={{
        backgroundColor: isDark ? '#0D1524' : '#F1F5F9',
        borderColor: isDark ? '#1E2C45' : '#E2E8F0',
        color: isDark ? '#E2E8F0' : '#0F172A',
      }}
    >
      <code>
        {code.split('\n').map((line, idx) => (
          <div key={idx}>{renderTokenizedLine(line, idx)}</div>
        ))}
      </code>
    </pre>
  );
}

// =============================================================================
// 3. COMPONENT: NAVBAR
// =============================================================================
function Navbar({ theme, onToggleTheme, onGoHome, onOpenHistory, activeView, historyCount }) {
  const isDark = theme === 'dark';

  return (
    <header
      className="sticky top-0 z-20 h-14 sm:h-16 border-b transition-colors duration-150"
      style={{
        backgroundColor: isDark ? '#080D1A' : '#FFFFFF',
        borderColor: isDark ? '#182338' : '#E2E8F0',
      }}
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-6 h-full flex items-center justify-between">
        {/* Logo: >_ Study PRO */}
        <button
          type="button"
          onClick={onGoHome}
          className="flex items-center gap-2.5 rounded-md focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          aria-label="Study Pro - Về trang chủ"
        >
          <span
            className="w-7 h-7 rounded-md flex items-center justify-center font-mono font-semibold text-[13px] leading-none select-none"
            style={{
              backgroundColor: isDark ? '#F1F5F9' : '#0F172A',
              color: isDark ? '#080D1A' : '#FFFFFF',
            }}
          >
            &gt;_
          </span>
          <span
            className="font-bold text-[16px] tracking-[-0.015em]"
            style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}
          >
            Study
          </span>
          <span
            className="font-mono font-medium text-[10px] tracking-[0.06em] px-1.5 py-[1px] rounded border leading-tight"
            style={{
              borderColor: isDark ? '#2F456A' : '#CBD5E1',
              color: isDark ? '#94A3B8' : '#475569',
              backgroundColor: 'transparent',
            }}
          >
            PRO
          </span>
        </button>

        {/* Actions: Lịch sử + Theme toggle */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenHistory}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{
              color:
                activeView === 'history'
                  ? isDark
                    ? '#F1F5F9'
                    : '#0F172A'
                  : isDark
                    ? '#94A3B8'
                    : '#475569',
              backgroundColor:
                activeView === 'history'
                  ? isDark
                    ? '#131E33'
                    : '#F1F5F9'
                  : 'transparent',
            }}
          >
            <History className="w-4 h-4" strokeWidth={1.75} />
            <span>Lịch sử</span>
            {historyCount > 0 && (
              <span
                className="font-mono tabular-nums text-[11px] px-1.5 py-[1px] rounded border"
                style={{
                  borderColor: isDark ? '#243656' : '#CBD5E1',
                  color: isDark ? '#94A3B8' : '#475569',
                }}
              >
                {historyCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            className="p-2 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
            style={{ color: isDark ? '#94A3B8' : '#475569' }}
            aria-label={isDark ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={isDark ? 'Giao diện sáng' : 'Giao diện tối'}
          >
            {isDark ? (
              <Sun className="w-[18px] h-[18px]" strokeWidth={1.75} />
            ) : (
              <Moon className="w-[18px] h-[18px]" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

// =============================================================================
// 4. COMPONENT: SUBJECT CARD
// =============================================================================
function SubjectCard({ subject, theme, onSelect }) {
  const isDark = theme === 'dark';
  const Icon = subject.icon;
  const isAvailable = subject.available;

  const innerContent = (
    <>
      {/* Icon container đồng nhất */}
      <div
        className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
          isAvailable && isDark ? 'group-hover:text-[#CBD5E1]' : ''
        }`}
        style={{
          backgroundColor: isDark ? '#152136' : '#F1F5F9',
          borderColor: isDark ? '#243656' : '#E2E8F0',
          color: isAvailable
            ? isDark
              ? '#94A3B8'
              : '#475569'
            : isDark
              ? '#64748B'
              : '#94A3B8',
        }}
      >
        <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
      </div>

      {/* Category micro-label */}
      <span
        className="mt-4 text-[11px] font-medium tracking-[0.08em] uppercase"
        style={{ color: '#64748B' }}
      >
        {subject.category}
      </span>

      {/* Title */}
      <h2
        className="mt-1 text-[17px] font-semibold tracking-[-0.01em]"
        style={{
          color: isAvailable
            ? isDark
              ? '#F1F5F9'
              : '#0F172A'
            : isDark
              ? '#CBD5E1'
              : '#475569',
        }}
      >
        {subject.title}
      </h2>

      {/* Description */}
      <p
        className="mt-1.5 text-[14px] leading-relaxed"
        style={{
          color: isAvailable
            ? isDark
              ? '#94A3B8'
              : '#475569'
            : '#64748B',
        }}
      >
        {subject.description}
      </p>

      {/* Footer thẳng đáy */}
      <div
        className="mt-auto pt-4 mt-6 border-t flex items-center justify-between gap-2 text-[13px]"
        style={{ borderColor: isDark ? '#1A2740' : '#F1F5F9' }}
      >
        {isAvailable ? (
          <>
            <span style={{ color: isDark ? '#94A3B8' : '#475569' }}>
              <span className="font-mono tabular-nums font-medium">
                {subject.topicCount}
              </span>{' '}
              chủ đề ·{' '}
              <span className="font-mono tabular-nums font-medium">
                {subject.questionCount}
              </span>{' '}
              câu hỏi
            </span>
            <span
              className="inline-flex items-center gap-0.5 font-medium shrink-0 transition-colors"
              style={{ color: isDark ? '#3B82F6' : '#2563EB' }}
            >
              <span className={isDark ? 'group-hover:text-[#60A5FA]' : ''}>
                Vào ôn
              </span>
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </>
        ) : (
          <>
            <span style={{ color: '#64748B' }}>Chưa có đề</span>
            <span style={{ color: '#64748B' }}>Sắp mở</span>
          </>
        )}
      </div>
    </>
  );

  if (!isAvailable) {
    return (
      <article
        aria-disabled="true"
        className="flex flex-col h-full p-5 rounded-xl border opacity-60 cursor-default"
        style={{
          backgroundColor: isDark ? '#10192A' : '#FFFFFF',
          borderColor: isDark ? '#1E2C45' : '#E2E8F0',
        }}
      >
        {innerContent}
      </article>
    );
  }

  return (
    <article className="h-full">
      <button
        type="button"
        onClick={() => onSelect(subject)}
        className={`group flex flex-col w-full h-full p-5 rounded-xl border text-left transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
          isDark
            ? 'bg-[#10192A] border-[#1E2C45] hover:bg-[#131E33] hover:border-[#2F456A]'
            : 'bg-[#FFFFFF] border-[#E2E8F0] hover:border-[#CBD5E1]'
        }`}
      >
        {innerContent}
      </button>
    </article>
  );
}

// =============================================================================
// 5. COMPONENT: SUBJECT PREVIEW
// =============================================================================
function SubjectPreview({ subject, theme, onBack, onRecordAttempt }) {
  const isDark = theme === 'dark';
  const Icon = subject.icon;
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState({});

  const currentQuestion = PYTHON_SAMPLE_QUESTIONS[questionIdx];
  const chosenIdx = selectedOptions[currentQuestion.id];
  const isAnswered = chosenIdx !== undefined;
  const isCorrect = chosenIdx === currentQuestion.correctIndex;
  const letters = ['a', 'b', 'c', 'd'];

  const handleChooseOption = (idx) => {
    if (isAnswered) return;
    setSelectedOptions((prev) => ({ ...prev, [currentQuestion.id]: idx }));
    onRecordAttempt({
      id: `${currentQuestion.id}-${Date.now()}`,
      questionId: currentQuestion.id,
      subjectTitle: subject.title,
      topicCode: currentQuestion.topicCode,
      isCorrect: idx === currentQuestion.correctIndex,
      timestamp: formatTimestamp(new Date()),
    });
  };

  const getDifficultyStyle = (level) => {
    if (level === 'Dễ') {
      return {
        borderColor: 'rgba(22, 163, 74, 0.5)',
        color: isDark ? '#4ADE80' : '#15803D',
        backgroundColor: 'rgba(22, 163, 74, 0.1)',
      };
    }
    return {
      borderColor: 'rgba(217, 119, 6, 0.5)',
      color: isDark ? '#FBBF24' : '#B45309',
      backgroundColor: 'rgba(217, 119, 6, 0.1)',
    };
  };

  return (
    <section className="space-y-8">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        style={{ color: isDark ? '#94A3B8' : '#475569' }}
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        Tất cả môn học
      </button>

      {/* Subject header */}
      <div className="flex items-start gap-4">
        <div
          className="w-11 h-11 rounded-lg border flex items-center justify-center shrink-0"
          style={{
            backgroundColor: isDark ? '#152136' : '#F1F5F9',
            borderColor: isDark ? '#243656' : '#E2E8F0',
            color: isDark ? '#CBD5E1' : '#475569',
          }}
        >
          <Icon className="w-5 h-5" strokeWidth={1.75} />
        </div>
        <div>
          <span
            className="text-[11px] font-medium tracking-[0.08em] uppercase"
            style={{ color: '#64748B' }}
          >
            {subject.category}
          </span>
          <h1
            className="text-[26px] sm:text-[28px] font-bold tracking-[-0.02em] leading-tight"
            style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}
          >
            {subject.title}
          </h1>
          <p
            className="mt-1 text-[14px]"
            style={{ color: isDark ? '#94A3B8' : '#475569' }}
          >
            <span className="font-mono tabular-nums font-medium">
              {subject.topicCount}
            </span>{' '}
            chủ đề ·{' '}
            <span className="font-mono tabular-nums font-medium">
              {subject.questionCount}
            </span>{' '}
            câu hỏi
          </p>
        </div>
      </div>

      {/* Nội dung riêng theo môn */}
      {subject.id === 'python' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Cột trái: 9 chủ đề Python */}
          <div
            className="lg:col-span-4 rounded-xl border overflow-hidden"
            style={{
              backgroundColor: isDark ? '#10192A' : '#FFFFFF',
              borderColor: isDark ? '#1E2C45' : '#E2E8F0',
            }}
          >
            <div
              className="px-4 py-3 border-b text-[11px] font-medium tracking-[0.08em] uppercase"
              style={{
                borderColor: isDark ? '#1A2740' : '#F1F5F9',
                color: '#64748B',
              }}
            >
              Chủ đề ({PYTHON_TOPICS.length})
            </div>
            <ul className="divide-y" style={{ borderColor: isDark ? '#1A2740' : '#F1F5F9' }}>
              {PYTHON_TOPICS.map((topic) => (
                <li
                  key={topic.code}
                  className="px-4 py-2.5 flex items-center justify-between text-[14px]"
                  style={{
                    borderColor: isDark ? '#1A2740' : '#F1F5F9',
                    color: isDark ? '#E2E8F0' : '#1E293B',
                  }}
                >
                  <span>{topic.name}</span>
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: '#64748B' }}
                  >
                    {topic.code}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Cột phải: Câu hỏi mẫu tương tác */}
          <div
            className="lg:col-span-8 rounded-xl border p-5 sm:p-6 space-y-5"
            style={{
              backgroundColor: isDark ? '#10192A' : '#FFFFFF',
              borderColor: isDark ? '#1E2C45' : '#E2E8F0',
            }}
          >
            {/* Bộ chuyển 4 câu mẫu */}
            <div
              className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b"
              style={{ borderColor: isDark ? '#1A2740' : '#F1F5F9' }}
            >
              <span
                className="text-[11px] font-medium tracking-[0.08em] uppercase"
                style={{ color: '#64748B' }}
              >
                Câu hỏi mẫu
              </span>
              <div className="flex items-center gap-1.5 flex-wrap">
                {PYTHON_SAMPLE_QUESTIONS.map((q, idx) => {
                  const isActive = idx === questionIdx;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setQuestionIdx(idx)}
                      className="px-2.5 py-1 rounded-md border font-mono tabular-nums text-[12px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                      style={{
                        borderColor: isActive
                          ? isDark
                            ? '#3B82F6'
                            : '#2563EB'
                          : isDark
                            ? '#1E2C45'
                            : '#E2E8F0',
                        backgroundColor: isActive
                          ? isDark
                            ? 'rgba(59, 130, 246, 0.14)'
                            : 'rgba(37, 99, 235, 0.08)'
                          : 'transparent',
                        color: isActive
                          ? isDark
                            ? '#60A5FA'
                            : '#2563EB'
                          : isDark
                            ? '#94A3B8'
                            : '#475569',
                      }}
                    >
                      {q.id.replace('python-', '#')}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nội dung câu hỏi */}
            <div className="space-y-3">
              <div className="text-[15px] sm:text-[16px] leading-relaxed">
                <span
                  className="font-mono font-semibold mr-2 tabular-nums"
                  style={{ color: isDark ? '#60A5FA' : '#2563EB' }}
                >
                  {currentQuestion.id}.
                </span>
                <span
                  className="inline-block align-middle mr-2 px-2 py-0.5 rounded-full border text-[11px] font-medium"
                  style={getDifficultyStyle(currentQuestion.difficulty)}
                >
                  {currentQuestion.difficulty}
                </span>
                <span style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}>
                  {currentQuestion.prompt}
                </span>
              </div>

              {currentQuestion.code && (
                <CodeBlock code={currentQuestion.code} theme={theme} />
              )}
            </div>

            {/* 4 đáp án */}
            <div className="space-y-2.5">
              {currentQuestion.options.map((opt, idx) => {
                const isThisCorrect = idx === currentQuestion.correctIndex;
                const isThisChosen = idx === chosenIdx;

                let style = {
                  backgroundColor: isDark ? '#0D1524' : '#FFFFFF',
                  borderColor: isDark ? '#1E2C45' : '#E2E8F0',
                  color: isDark ? '#E2E8F0' : '#0F172A',
                };

                if (isAnswered) {
                  if (isThisCorrect) {
                    style = {
                      backgroundColor: 'rgba(22, 163, 74, 0.14)',
                      borderColor: '#16A34A',
                      color: isDark ? '#4ADE80' : '#15803D',
                    };
                  } else if (isThisChosen) {
                    style = {
                      backgroundColor: 'rgba(220, 38, 38, 0.12)',
                      borderColor: '#DC2626',
                      color: isDark ? '#F87171' : '#B91C1C',
                    };
                  } else {
                    style = {
                      backgroundColor: isDark ? '#0D1524' : '#F8FAFC',
                      borderColor: isDark ? '#1A2740' : '#E2E8F0',
                      color: isDark ? '#64748B' : '#94A3B8',
                    };
                  }
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleChooseOption(idx)}
                    disabled={isAnswered}
                    className={`w-full text-left px-4 py-3 rounded-lg border text-[14px] flex items-center justify-between gap-3 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      !isAnswered
                        ? isDark
                          ? 'hover:border-[#2F456A] hover:bg-[#131E33] cursor-pointer'
                          : 'hover:border-[#CBD5E1] hover:bg-[#F8FAFC] cursor-pointer'
                        : 'cursor-default'
                    }`}
                    style={style}
                  >
                    <span className="font-mono text-[13px] leading-snug">
                      <span className="mr-2">{letters[idx]}.</span>
                      {opt}
                    </span>
                    {isAnswered && isThisCorrect && (
                      <Check className="w-4 h-4 shrink-0" strokeWidth={2} />
                    )}
                    {isAnswered && isThisChosen && !isThisCorrect && (
                      <X className="w-4 h-4 shrink-0" strokeWidth={2} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Giải thích (luôn hiện sau khi chọn, dù đúng hay sai) */}
            {isAnswered && (
              <div className="space-y-2 pt-1">
                <div
                  className="text-[14px] font-semibold"
                  style={{
                    color: isCorrect
                      ? isDark
                        ? '#4ADE80'
                        : '#15803D'
                      : isDark
                        ? '#F87171'
                        : '#B91C1C',
                  }}
                >
                  {isCorrect ? 'Đúng ✓' : 'Sai ✗'}
                </div>
                <div
                  className="p-4 rounded-r-lg border border-l-[3px] text-[13px] leading-relaxed whitespace-pre-line font-mono"
                  style={{
                    backgroundColor: isDark ? '#0D1524' : '#F8FAFC',
                    borderColor: isDark ? '#1E2C45' : '#E2E8F0',
                    borderLeftColor: '#3B82F6',
                    color: isDark ? '#CBD5E1' : '#334155',
                  }}
                >
                  {currentQuestion.explanation}
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          className="rounded-xl border p-6 sm:p-8 max-w-2xl"
          style={{
            backgroundColor: isDark ? '#10192A' : '#FFFFFF',
            borderColor: isDark ? '#1E2C45' : '#E2E8F0',
          }}
        >
          <p
            className="text-[14px] leading-relaxed"
            style={{ color: isDark ? '#94A3B8' : '#475569' }}
          >
            Môn <strong style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}>{subject.title}</strong> hiện có{' '}
            <span className="font-mono tabular-nums font-medium">{subject.topicCount}</span> chủ đề và{' '}
            <span className="font-mono tabular-nums font-medium">{subject.questionCount}</span> câu hỏi.
            Bản xem trước này chỉ nhúng sẵn câu hỏi mẫu cho môn Python.
          </p>
        </div>
      )}
    </section>
  );
}

// =============================================================================
// 6. COMPONENT: HISTORY VIEW
// =============================================================================
function HistoryView({ theme, history, onBack }) {
  const isDark = theme === 'dark';

  return (
    <section className="max-w-3xl space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
        style={{ color: isDark ? '#94A3B8' : '#475569' }}
      >
        <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
        Ôn tập
      </button>

      <h1
        className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em]"
        style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}
      >
        Lịch sử làm bài
      </h1>

      {history.length === 0 ? (
        <div
          className="py-14 px-6 rounded-xl border text-center"
          style={{
            backgroundColor: isDark ? '#10192A' : '#FFFFFF',
            borderColor: isDark ? '#1E2C45' : '#E2E8F0',
          }}
        >
          <p
            className="text-[15px]"
            style={{ color: isDark ? '#94A3B8' : '#475569' }}
          >
            Chưa có lượt làm bài nào
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded-md"
            style={{ color: isDark ? '#3B82F6' : '#2563EB' }}
          >
            Quay lại ôn tập
            <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>
      ) : (
        <div
          className="rounded-xl border overflow-hidden divide-y"
          style={{
            backgroundColor: isDark ? '#10192A' : '#FFFFFF',
            borderColor: isDark ? '#1E2C45' : '#E2E8F0',
          }}
        >
          {history.map((item) => (
            <div
              key={item.id}
              className="px-5 py-3.5 flex items-center justify-between gap-4 text-[14px]"
              style={{ borderColor: isDark ? '#1A2740' : '#F1F5F9' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="font-mono text-[13px] font-medium shrink-0"
                  style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}
                >
                  {item.questionId}
                </span>
                <span
                  className="text-[13px] truncate"
                  style={{ color: isDark ? '#94A3B8' : '#475569' }}
                >
                  {item.subjectTitle} ·{' '}
                  <span className="font-mono">{item.topicCode}</span>
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span
                  className="font-mono text-[12px] font-medium px-2 py-0.5 rounded border"
                  style={
                    item.isCorrect
                      ? {
                          borderColor: 'rgba(22, 163, 74, 0.5)',
                          backgroundColor: 'rgba(22, 163, 74, 0.14)',
                          color: isDark ? '#4ADE80' : '#15803D',
                        }
                      : {
                          borderColor: 'rgba(220, 38, 38, 0.5)',
                          backgroundColor: 'rgba(220, 38, 38, 0.12)',
                          color: isDark ? '#F87171' : '#B91C1C',
                        }
                  }
                >
                  {item.isCorrect ? 'Đúng' : 'Sai'}
                </span>
                <span
                  className="font-mono tabular-nums text-[12px] hidden sm:inline"
                  style={{ color: '#64748B' }}
                >
                  {item.timestamp}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

// =============================================================================
// 7. COMPONENT CHÍNH: APP
// =============================================================================
export default function App() {
  const [theme, setTheme] = useState('dark');
  const [activeView, setActiveView] = useState('home'); // 'home' | 'subject' | 'history'
  const [selectedSubject, setSelectedSubject] = useState(null);
  const [history, setHistory] = useState([]);

  // Nạp Google Fonts: Be Vietnam Pro & JetBrains Mono
  useEffect(() => {
    const fontId = 'study-pro-google-fonts';
    if (!document.getElementById(fontId)) {
      const link = document.createElement('link');
      link.id = fontId;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&display=swap';
      document.head.appendChild(link);
    }
  }, []);

  const isDark = theme === 'dark';

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleGoHome = () => {
    setActiveView('home');
    setSelectedSubject(null);
  };

  const handleSelectSubject = (subject) => {
    if (!subject.available) return;
    setSelectedSubject(subject);
    setActiveView('subject');
  };

  const handleRecordAttempt = (entry) => {
    setHistory((prev) => [entry, ...prev]);
  };

  return (
    <div
      className="study-pro-app min-h-screen transition-colors duration-150"
      style={{
        backgroundColor: isDark ? '#0A101E' : '#F8FAFC',
        color: isDark ? '#F1F5F9' : '#0F172A',
      }}
    >
      <style>{`
        .study-pro-app {
          font-family: 'Be Vietnam Pro', system-ui, -apple-system, sans-serif;
          -webkit-font-smoothing: antialiased;
          -moz-osx-font-smoothing: grayscale;
        }
        .study-pro-app .font-mono {
          font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace;
        }
      `}</style>

      <Navbar
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onGoHome={handleGoHome}
        onOpenHistory={() => setActiveView('history')}
        activeView={activeView}
        historyCount={history.length}
      />

      <main className="max-w-5xl mx-auto px-5 sm:px-6 py-12 sm:py-16">
        {activeView === 'home' && (
          <section>
            <h1
              className="text-[28px] sm:text-[32px] font-bold tracking-[-0.025em] leading-tight"
              style={{ color: isDark ? '#F1F5F9' : '#0F172A' }}
            >
              Ôn tập
            </h1>
            <p
              className="text-[15px] mt-1.5"
              style={{ color: isDark ? '#94A3B8' : '#475569' }}
            >
              Ôn lý thuyết và luyện trắc nghiệm theo từng chủ đề.
            </p>

            {/* Lưới 3 cột thẳng đáy */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {SUBJECTS.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  theme={theme}
                  onSelect={handleSelectSubject}
                />
              ))}
            </div>
          </section>
        )}

        {activeView === 'subject' && selectedSubject && (
          <SubjectPreview
            subject={selectedSubject}
            theme={theme}
            onBack={handleGoHome}
            onRecordAttempt={handleRecordAttempt}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            theme={theme}
            history={history}
            onBack={handleGoHome}
          />
        )}
      </main>
    </div>
  );
}