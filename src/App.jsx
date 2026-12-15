import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  FileText,
  Users,
  Settings,
  Scale,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Plus,
  Trash2,
  HelpCircle,
  ArrowRight,
  Download,
  Upload,
  Printer,
  RotateCcw,
  Eye,
  EyeOff,
  Play,
  ShieldCheck,
  Clock,
  Layers,
  Calculator,
  Building2,
  Search,
  ChevronRight,
  ChevronDown,
  Award,
  Sparkles,
  CheckSquare,
  Info,
  ExternalLink,
  KeyRound,
  LogOut,
  LogIn,
  Bot,
  Send,
  Wifi,
  WifiOff,
  UserCheck
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { getFirestore, doc, setDoc, onSnapshot, collection } from 'firebase/firestore';

// ============================================================================
// 0. KHỞI TẠO FIREBASE AN TOÀN CHO ĐỒNG BỘ TÀI KHOẢN SINH VIÊN
// ============================================================================

let firebaseApp = null;
let auth = null;
let db = null;
const appId = typeof __app_id !== 'undefined' ? __app_id : 'xuong-dinh-khoan-default';

try {
  if (typeof __firebase_config !== 'undefined' && __firebase_config) {
    const firebaseConfig = JSON.parse(__firebase_config);
    firebaseApp = initializeApp(firebaseConfig);
    auth = getAuth(firebaseApp);
    db = getFirestore(firebaseApp);
  }
} catch (err) {
  console.warn('Chế độ chạy độc lập không có cấu hình Firebase:', err);
}

// ============================================================================
// 1. DANH MỤC TÀI KHOẢN & CĂN CỨ PHÁP LÝ (THÔNG TƯ 99/2025/TT-BTC & THUẾ 2026)
// ============================================================================

const ACCOUNTS_TT99 = [
  { code: '111', name: 'Tiền mặt', group: 'Tài sản ngắn hạn' },
  { code: '1111', name: 'Tiền Việt Nam', group: 'Tài sản ngắn hạn' },
  { code: '112', name: 'Tiền gửi ngân hàng', group: 'Tài sản ngắn hạn' },
  { code: '1121', name: 'Tiền Việt Nam gửi ngân hàng', group: 'Tài sản ngắn hạn' },
  { code: '131', name: 'Phải thu của khách hàng', group: 'Tài sản ngắn hạn' },
  { code: '133', name: 'Thuế GTGT được khấu trừ', group: 'Tài sản ngắn hạn' },
  { code: '1331', name: 'Thuế GTGT được khấu trừ của hàng hóa, dịch vụ', group: 'Tài sản ngắn hạn' },
  { code: '1332', name: 'Thuế GTGT được khấu trừ của TSCĐ', group: 'Tài sản ngắn hạn' },
  { code: '138', name: 'Phải thu khác', group: 'Tài sản ngắn hạn' },
  { code: '141', name: 'Tạm ứng', group: 'Tài sản ngắn hạn' },
  { code: '152', name: 'Nguyên liệu, vật liệu', group: 'Hàng tồn kho' },
  { code: '153', name: 'Công cụ, dụng cụ', group: 'Hàng tồn kho' },
  { code: '156', name: 'Hàng hóa', group: 'Hàng tồn kho' },
  { code: '1561', name: 'Giá mua hàng hóa', group: 'Hàng tồn kho' },
  { code: '1562', name: 'Chi phí thu mua hàng hóa', group: 'Hàng tồn kho' },
  { code: '211', name: 'Tài sản cố định hữu hình', group: 'Tài sản dài hạn' },
  { code: '214', name: 'Hao mòn tài sản cố định', group: 'Tài sản dài hạn' },
  { code: '242', name: 'Chi phí trả trước', group: 'Tài sản dài hạn' },
  { code: '331', name: 'Phải trả cho người bán', group: 'Nợ phải trả' },
  { code: '333', name: 'Thuế và các khoản phải nộp Nhà nước', group: 'Nợ phải trả' },
  { code: '3331', name: 'Thuế giá trị gia tăng phải nộp', group: 'Nợ phải trả' },
  { code: '33311', name: 'Thuế GTGT đầu ra', group: 'Nợ phải trả' },
  { code: '3334', name: 'Thuế thu nhập doanh nghiệp', group: 'Nợ phải trả' },
  { code: '3335', name: 'Thuế thu nhập cá nhân', group: 'Nợ phải trả' },
  { code: '334', name: 'Phải trả người lao động', group: 'Nợ phải trả' },
  { code: '338', name: 'Phải trả, phải nộp khác', group: 'Nợ phải trả' },
  { code: '411', name: 'Vốn đầu tư của chủ sở hữu', group: 'Vốn chủ sở hữu' },
  { code: '421', name: 'Lợi nhuận sau thuế chưa phân phối', group: 'Vốn chủ sở hữu' },
  { code: '511', name: 'Doanh thu bán hàng và cung cấp dịch vụ', group: 'Doanh thu' },
  { code: '5111', name: 'Doanh thu bán hàng hóa', group: 'Doanh thu' },
  { code: '515', name: 'Doanh thu hoạt động tài chính', group: 'Doanh thu' },
  { code: '521', name: 'Các khoản giảm trừ doanh thu', group: 'Doanh thu' },
  { code: '5212', name: 'Hàng bán bị trả lại', group: 'Doanh thu' },
  { code: '632', name: 'Giá vốn hàng bán', group: 'Chi phí' },
  { code: '635', name: 'Chi phí tài chính', group: 'Chi phí' },
  { code: '641', name: 'Chi phí bán hàng', group: 'Chi phí' },
  { code: '642', name: 'Chi phí quản lý doanh nghiệp', group: 'Chi phí' },
  { code: '711', name: 'Thu nhập khác', group: 'Thu nhập khác' },
  { code: '811', name: 'Chi phí khác', group: 'Chi phí khác' },
  { code: '821', name: 'Chi phí thuế thu nhập doanh nghiệp', group: 'Chi phí thuế' },
  { code: '8211', name: 'Chi phí thuế TNDN hiện hành', group: 'Chi phí thuế' },
  { code: '911', name: 'Xác định kết quả kinh doanh', group: 'Xác định KQKD' }
];

const ACCOUNT_EQUIVALENTS = {
  '111': ['1111'],
  '1111': ['111'],
  '112': ['1121'],
  '1121': ['112'],
  '133': ['1331'],
  '1331': ['133'],
  '156': ['1561'],
  '1561': ['156'],
  '3331': ['33311'],
  '33311': ['3331'],
  '511': ['5111'],
  '5111': ['511'],
  '521': ['5212'],
  '5212': ['521'],
  '821': ['8211'],
  '8211': ['821']
};

const LEGAL_SOURCES = [
  {
    id: 'TT99-2025',
    category: 'Chế độ kế toán',
    code: 'Thông tư 99/2025/TT-BTC',
    effective: 'Áp dụng từ năm tài chính 01/01/2026',
    status: 'verified',
    summary: 'Thay thế Thông tư 200/2014/TT-BTC về Chế độ kế toán doanh nghiệp. Quy định hệ thống tài khoản, nguyên tắc ghi nhận doanh thu, chi phí, hàng tồn kho, thuế TNDN hiện hành (TK 8211, 3334) và lập BCTC.',
    url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep',
    note: 'Cần đối chiếu phụ lục danh mục tài khoản chi tiết của doanh nghiệp khi giảng viên cấu hình bài tập chuyên sâu.'
  },
  {
    id: 'VAT-2024-2026',
    category: 'Thuế GTGT',
    code: 'Luật Thuế GTGT 48/2024/QH15, sửa đổi bởi Luật 149/2025/QH15 & Luật 09/2026/QH16; NĐ 181/2025/NĐ-CP; VBHN 67/2026/VBHN-NĐ-BTC',
    effective: 'Hiệu lực từ 01/07/2025 và các cập nhật năm 2026',
    status: 'needs_review',
    summary: 'Quy định đối tượng chịu thuế, thuế suất 0%, 5%, 10% và điều kiện khấu trừ thuế GTGT đầu vào (mở rộng yêu cầu chứng từ thanh toán không dùng tiền mặt đối với hàng hóa, dịch vụ mua vào theo ngưỡng quy định của Nghị định hướng dẫn).',
    url: 'https://vanban.chinhphu.vn/?docid=212476&pageid=27160',
    note: 'Giảng viên cần xác minh mức ngưỡng giá trị bắt buộc thanh toán không dùng tiền mặt cụ thể (VD: từ 5 triệu đồng trở lên theo NĐ 181/2025/NĐ-CP) tại thời điểm phát sinh nghiệp vụ tháng 11/2026.'
  },
  {
    id: 'VAT-REDUCE-2025',
    category: 'Giảm thuế GTGT 8%',
    code: 'Nghị quyết 204/2025/QH15 & Nghị định 174/2025/NĐ-CP',
    effective: 'Áp dụng trong giai đoạn giảm thuế GTGT 2% (còn 8%) năm 2025–2026',
    status: 'needs_review',
    summary: 'Giảm 2% thuế suất thuế GTGT đối với các nhóm hàng hóa, dịch vụ đang áp dụng mức thuế suất 10% (còn 8%), trừ một số nhóm hàng hóa, dịch vụ viễn thông, tài chính, ngân hàng, chứng khoán, bảo hiểm, bất động sản, kim loại, khai khoáng, hàng chịu thuế TTĐB và CNTT theo Phụ lục loại trừ.',
    url: 'https://vanban.chinhphu.vn/?docid=214310&pageid=27160',
    note: 'Cần đối chiếu thời hạn hiệu lực cụ thể của chính sách giảm thuế đến tháng 11/2026 và Phụ lục danh mục loại trừ theo mã ngành sản phẩm.'
  },
  {
    id: 'CIT-2025-2026',
    category: 'Thuế TNDN',
    code: 'Luật Thuế TNDN 67/2025/QH15; VBHN 113/VBHN-VPQH; NĐ 320/2025/NĐ-CP; NĐ 141/2026/NĐ-CP; TT 20/2026/TT-BTC',
    effective: 'Áp dụng cho kỳ tính thuế TNDN năm 2026',
    status: 'needs_review',
    summary: 'Xác định thu nhập chịu thuế, thu nhập tính thuế, các khoản chi được trừ và không được trừ (khoản phạt vi phạm hành chính, chi không có hóa đơn/chứng từ thanh toán không dùng tiền mặt hợp lệ), và thuế suất phổ thông 20% (hoặc thuế suất ưu đãi/quy mô nhỏ nếu doanh nghiệp đáp ứng điều kiện).',
    url: 'https://vanban.chinhphu.vn/?docid=216219&pageid=27160',
    note: 'Không mặc định 20% cho mọi doanh nghiệp; phải căn cứ dữ kiện quy mô doanh thu/lĩnh vực ưu đãi của doanh nghiệp trong đề bài.'
  },
  {
    id: 'MISA-AMIS',
    category: 'Phần mềm kế toán',
    code: 'Tài liệu hướng dẫn MISA AMIS Kế toán (Phiên bản Doanh nghiệp 2026)',
    effective: 'Cập nhật chế độ kế toán TT 99/2025/TT-BTC',
    status: 'verified',
    summary: 'Quy trình hạch toán trên các phân hệ Mua hàng, Bán hàng, Kho, Quỹ, Ngân hàng, Tổng hợp, Thuế. Cơ chế tự động sinh chứng từ kho/thuế khi lập chứng từ mua/bán kèm hóa đơn.',
    url: 'https://amis.misa.vn/amis-ke-toan/',
    note: 'Sinh viên cần kiểm tra checkbox "Kiêm phiếu xuất kho" hoặc "Lập kèm hóa đơn" để tránh hạch toán trùng 2 lần.'
  }
];

// ============================================================================
// 2. DỮ LIỆU KHỞI TẠO: 12 TÌNH HUỐNG ĐỘC LẬP
// ============================================================================

const INITIAL_CASES = [
  {
    id: 'CASE-01',
    code: 'TH-01',
    title: 'Bài mẫu 01: Mua hàng hóa nhập kho chưa thanh toán (GTGT 8%)',
    topic: 'Mua hàng & Nhập kho',
    level: 'Cơ bản',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '10/11/2026',
    recognitionDate: '10/11/2026',
    assumptions: [
      'Đơn vị: Công ty TNHH Thương mại Minh Phát (MST: 0312345678), kỳ kế toán tháng 11/2026, áp dụng Thông tư 99/2025/TT-BTC.',
      'Kê khai thuế GTGT theo phương pháp khấu trừ, kế toán hàng tồn kho theo phương pháp kê khai thường xuyên, đơn vị tính: VND.',
      'Tồn kho đầu kỳ mặt hàng HH-01 (Bộ ấm trà gốm sứ cao cấp) bằng 0. Không phát sinh chi phí thu mua bổ sung.',
      'Giả định đề bài: Mặt hàng HH-01 và thời điểm 10/11/2026 đủ điều kiện áp dụng thuế suất GTGT giảm còn 8% theo NQ 204/2025/QH15 & NĐ 174/2025/NĐ-CP; hóa đơn hợp lệ, giao dịch trả chậm sẽ có chứng từ chuyển khoản đúng hạn.'
    ],
    narrative: 'Ngày 10/11/2026, Công ty Minh Phát mua 100 bộ ấm trà gốm sứ cao cấp (Mã hàng: HH-01) của Công ty TNHH Gốm Sứ Việt về nhập kho để bán. Đơn giá chưa thuế 100.000đ/bộ, thuế GTGT 8%, chưa thanh toán cho người bán. Hàng đã kiểm nhận nhập đủ vào Kho Hàng hóa (KHO-01).',
    documents: [
      {
        type: 'invoice',
        tabLabel: 'Hóa đơn GTGT số 0000412',
        docNumber: '0000412 (Ký hiệu 1C26TGS)',
        docDate: '10/11/2026',
        seller: 'Công ty TNHH Gốm Sứ Việt (MST: 0108889991)',
        buyer: 'Công ty TNHH Thương mại Minh Phát (MST: 0312345678)',
        paymentMethod: 'Chuyển khoản (Trả chậm 15 ngày)',
        items: [
          { code: 'HH-01', name: 'Bộ ấm trà gốm sứ cao cấp', unit: 'Bộ', qty: 100, price: 100000, amount: 10000000 }
        ],
        subTotal: 10000000,
        vatRate: '8%',
        vatAmount: 800000,
        totalAmount: 10800000
      },
      {
        type: 'warehouse_in',
        tabLabel: 'Phiếu nhập kho PNK-1101',
        docNumber: 'PNK-1101',
        docDate: '10/11/2026',
        warehouse: 'Kho Hàng hóa chính (KHO-01)',
        partner: 'Công ty TNHH Gốm Sứ Việt',
        refDoc: 'Theo Hóa đơn GTGT số 0000412 ngày 10/11/2026',
        items: [
          { code: 'HH-01', name: 'Bộ ấm trà gốm sứ cao cấp', unit: 'Bộ', qtyDoc: 100, qtyActual: 100, price: 100000, amount: 10000000 }
        ],
        totalAmount: 10000000
      }
    ],
    expectedReading: {
      docDate: '10/11/2026',
      partner: 'Công ty TNHH Gốm Sứ Việt',
      subTotal: 10000000,
      vatAmount: 800000,
      totalAmount: 10800000,
      keyClue: 'Hóa đơn GTGT số 0000412 (thuế suất 8%, hình thức trả chậm) khớp với Phiếu nhập kho PNK-1101 nhập đủ 100 bộ.'
    },
    hints: [
      'Nấc 1 (Tìm dòng chứng từ): Xem dòng "Cộng tiền hàng" (10.000.000đ), "Tiền thuế GTGT 8%" (800.000đ) và "Tổng cộng tiền thanh toán" (10.800.000đ) trên Hóa đơn 0000412; đối chiếu số lượng thực nhập 100 bộ trên PNK-1101.',
      'Nấc 2 (Khoản mục tăng/giảm): Hàng hóa nhập kho làm Tài sản ngắn hạn (Hàng tồn kho) tăng 10.000.000đ; Thuế GTGT đầu vào được khấu trừ tăng 800.000đ; Nợ phải trả người bán tăng 10.800.000đ.',
      'Nấc 3 (Nhóm tài khoản TT 99/2025/TT-BTC): Ghi Nợ TK 156 (Hàng hóa), Nợ TK 1331 (Thuế GTGT được khấu trừ của HHDV) và Có TK 331 (Phải trả cho người bán).'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Mua hàng hóa nhập kho chưa thanh toán',
          lines: [
            { account: '156', side: 'Nợ', amount: 10000000, memo: 'Nhập kho 100 bộ ấm trà HH-01 theo PNK-1101' },
            { account: '1331', side: 'Nợ', amount: 800000, memo: 'Thuế GTGT đầu vào 8% HĐ 0000412' },
            { account: '331', side: 'Có', amount: 10800000, memo: 'Phải trả Công ty TNHH Gốm Sứ Việt' }
          ]
        }
      ],
      accountingExplanation:
        'Ngày 10/11/2026, hàng đã về nhập kho đủ (PNK-1101) và có đầy đủ Hóa đơn GTGT hợp lệ số 0000412. Theo Thông tư 99/2025/TT-BTC, giá gốc hàng mua nhập kho là giá mua chưa có thuế GTGT (10.000.000đ) ghi Nợ TK 156; thuế GTGT đầu vào được khấu trừ ghi Nợ TK 1331 (800.000đ); doanh nghiệp chưa thanh toán nên ghi tăng nợ phải trả người bán Có TK 331 (10.800.000đ).',
      taxExplanation:
        'Thuế GTGT: Doanh nghiệp nộp thuế theo phương pháp khấu trừ, mặt hàng và thời điểm 10/11/2026 được giả định đủ điều kiện giảm thuế còn 8% (NQ 204/2025/QH15 & NĐ 174/2025/NĐ-CP). Tiền thuế = 10.000.000 × 8% = 800.000đ. Giao dịch mua trả chậm có giá trị thanh toán 10.800.000đ được ghi nhận khấu trừ đầu vào khi có hóa đơn hợp pháp, nhưng doanh nghiệp bắt buộc phải có chứng từ thanh toán không dùng tiền mặt khi đến hạn thanh toán theo Luật 48/2024/QH15 & NĐ 181/2025/NĐ-CP để giữ quyền khấu trừ.',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Hướng dẫn hạch toán TK 156, TK 133, TK 331 (áp dụng từ 01/01/2026)', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' },
        { code: 'Nghị quyết 204/2025/QH15 & NĐ 174/2025/NĐ-CP', detail: 'Chính sách giảm 2% thuế GTGT (từ 10% xuống 8%)', url: 'https://vanban.chinhphu.vn/?docid=214310&pageid=27160' },
        { code: 'Luật 48/2024/QH15 & NĐ 181/2025/NĐ-CP', detail: 'Điều kiện khấu trừ thuế GTGT đầu vào và thanh toán không dùng tiền mặt', url: 'https://vanban.chinhphu.vn/?docid=212476&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Mua hàng',
        docType: 'Chứng từ mua hàng hóa (Chọn "Mua hàng trong nước nhập kho" & "Chưa thanh toán")',
        docDate: '10/11/2026',
        postDate: '10/11/2026',
        partner: 'Công ty TNHH Gốm Sứ Việt',
        warehouse: 'KHO-01',
        itemCode: 'HH-01 (SL: 100, ĐG: 100.000)',
        accounts: 'Nợ 156 / Có 331 (Tab Hàng tiền); Nợ 1331 / Có 331 (Tab Thuế)',
        preTax: '10.000.000 VND',
        vatRate: '8%',
        vatAmount: '800.000 VND',
        paymentMethod: 'Chưa thanh toán (Công nợ)',
        autoGenWarning: 'Khi tích chọn "Mua hàng nhập kho" và "Nhận kèm hóa đơn" trên Chứng từ mua hàng, MISA AMIS tự động sinh Phiếu nhập kho (PNK-1101) và ghi nhận công nợ 331. Sinh viên TUYỆT ĐỐI KHÔNG vào phân hệ Kho lập thêm Phiếu nhập kho lần nữa.',
        checkLedger: 'Kiểm tra Sổ chi tiết vật tư hàng hóa (tồn HH-01 = 100 bộ, giá trị 10.000.000đ), Bảng kê hóa đơn mua vào và Sổ chi tiết công nợ phải trả TK 331 (Gốm Sứ Việt: Có 10.800.000đ).'
      }
    }
  },
  {
    id: 'CASE-02',
    code: 'TH-02',
    title: 'Thanh toán tiền hàng cho nhà cung cấp qua ngân hàng',
    topic: 'Thu/Chi & Công nợ',
    level: 'Cơ bản',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '12/11/2026',
    recognitionDate: '12/11/2026',
    assumptions: [
      'Tiếp nối giao dịch ngày 10/11/2026: Số dư đầu ngày 12/11/2026 trên TK 331 (chi tiết Công ty TNHH Gốm Sứ Việt) là Dư Có 10.800.000đ.',
      'Số dư đầu ngày trên TK 1121 (Ngân hàng Vietcombank) là Dư Nợ 150.000.000đ.',
      'Chứng từ ngân hàng hợp lệ, phí chuyển khoản được miễn.'
    ],
    narrative: 'Ngày 12/11/2026, Công ty Minh Phát lập ủy nhiệm chi chuyển khoản thanh toán toàn bộ tiền mua hàng theo Hóa đơn 0000412 ngày 10/11/2026 cho Công ty TNHH Gốm Sứ Việt. Ngân hàng đã gửi Giấy báo Nợ xác nhận giao dịch hoàn tất.',
    documents: [
      {
        type: 'bank_debit',
        tabLabel: 'Giấy báo Nợ GBN-1105',
        docNumber: 'GBN-1105 / UNC-882',
        docDate: '12/11/2026',
        bankName: 'Ngân hàng TMCP Ngoại thương Việt Nam (VCB)',
        payer: 'Công ty TNHH Thương mại Minh Phát (STK: 0071000123456)',
        beneficiary: 'Công ty TNHH Gốm Sứ Việt (STK: 0011000999888)',
        content: 'Thanh toan tien hang theo HD 0000412 ngay 10/11/2026',
        amount: 10800000
      }
    ],
    expectedReading: {
      docDate: '12/11/2026',
      partner: 'Công ty TNHH Gốm Sứ Việt',
      subTotal: 10800000,
      vatAmount: 0,
      totalAmount: 10800000,
      keyClue: 'Giấy báo Nợ ngân hàng ghi giảm tiền gửi 10.800.000đ để trả nợ hóa đơn 0000412 (không phát sinh thuế GTGT mới tại bước thanh toán).'
    },
    hints: [
      'Nấc 1: Đọc số tiền thực chi trên Giấy báo Nợ là 10.800.000đ. Lưu ý thuế GTGT đầu vào đã ghi nhận ở bước mua hàng ngày 10/11/2026, không ghi lại ở bước trả nợ.',
      'Nấc 2: Nợ phải trả người bán giảm 10.800.000đ và Tiền gửi ngân hàng giảm 10.800.000đ.',
      'Nấc 3: Ghi Nợ TK 331 (Gốm Sứ Việt) / Có TK 112 (1121): 10.800.000đ.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Chuyển khoản thanh toán nợ nhà cung cấp',
          lines: [
            { account: '331', side: 'Nợ', amount: 10800000, memo: 'Trả nợ HĐ 0000412 cho Công ty TNHH Gốm Sứ Việt' },
            { account: '112', side: 'Có', amount: 10800000, memo: 'Chi tiền gửi ngân hàng theo GBN-1105' }
          ]
        }
      ],
      accountingExplanation:
        'Khi thanh toán nợ cho nhà cung cấp bằng chuyển khoản, nghĩa vụ nợ phải trả giảm (ghi Nợ TK 331: 10.800.000đ) và tiền gửi ngân hàng giảm (ghi Có TK 112: 10.800.000đ). Sau bút toán này, số dư công nợ với Gốm Sứ Việt của hóa đơn 0000412 bằng 0.',
      taxExplanation:
        'Giấy báo Nợ GBN-1105 là chứng từ thanh toán không dùng tiền mặt hợp pháp, hoàn tất điều kiện khấu trừ thuế GTGT đầu vào 800.000đ đã kê khai ngày 10/11/2026 theo Luật 48/2024/QH15 và Nghị định 181/2025/NĐ-CP. Không hạch toán lại TK 1331 ở bước thanh toán.',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Kết cấu TK 331 và TK 112', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' },
        { code: 'Nghị định 181/2025/NĐ-CP', detail: 'Chứng từ thanh toán không dùng tiền mặt qua ngân hàng', url: 'https://vanban.chinhphu.vn/?docid=212476&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Ngân hàng (hoặc Mua hàng -> Trả tiền nhà cung cấp)',
        docType: 'Chi tiền gửi (Trả tiền nhà cung cấp)',
        docDate: '12/11/2026',
        postDate: '12/11/2026',
        partner: 'Công ty TNHH Gốm Sứ Việt',
        warehouse: 'Không áp dụng',
        itemCode: 'Đối trừ chứng từ nợ HĐ 0000412',
        accounts: 'Nợ 331 / Có 1121',
        preTax: '10.800.000 VND',
        vatRate: 'Không phát sinh',
        vatAmount: '0 VND',
        paymentMethod: 'Ủy nhiệm chi / Chuyển khoản',
        autoGenWarning: 'Nên dùng chức năng "Trả tiền nhà cung cấp" trên phân hệ Ngân hàng hoặc Mua hàng để phần mềm tự động đối trừ công nợ với Hóa đơn 0000412, tránh treo công nợ vừa Dư Nợ vừa Dư Có.',
        checkLedger: 'Kiểm tra Sổ tiền gửi ngân hàng (TK 1121 giảm 10.800.000đ) và Báo cáo tổng hợp công nợ phải trả (Gốm Sứ Việt dư cuối = 0).'
      }
    }
  },
  {
    id: 'CASE-03',
    code: 'TH-03',
    title: 'Bán hàng hóa chưa thu tiền kèm xuất kho ghi nhận giá vốn',
    topic: 'Bán hàng & Giá vốn',
    level: 'Cơ bản',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '15/11/2026',
    recognitionDate: '15/11/2026',
    assumptions: [
      'Tồn kho đầu ngày 15/11/2026 của mã hàng HH-01 (Bộ ấm trà gốm sứ cao cấp): 100 bộ, đơn giá nhập kho 100.000đ/bộ (tổng giá trị 10.000.000đ).',
      'Mặt hàng HH-01 và thời điểm 15/11/2026 đủ điều kiện áp dụng thuế suất GTGT 8% theo NQ 204/2025/QH15 & NĐ 174/2025/NĐ-CP.',
      'Hàng đã bàn giao cho khách hàng tại kho người mua, đủ điều kiện ghi nhận doanh thu theo Thông tư 99/2025/TT-BTC.'
    ],
    narrative: 'Ngày 15/11/2026, Công ty Minh Phát xuất kho bán chịu 60 bộ ấm trà HH-01 cho Công ty TNHH Thương mại Nam Á với giá bán chưa thuế 200.000đ/bộ, thuế GTGT 8%. Đã lập Hóa đơn GTGT và Phiếu xuất kho giao hàng thành công.',
    documents: [
      {
        type: 'invoice',
        tabLabel: 'Hóa đơn GTGT số 0000105',
        docNumber: '0000105 (Ký hiệu 1C26TMP)',
        docDate: '15/11/2026',
        seller: 'Công ty TNHH Thương mại Minh Phát (MST: 0312345678)',
        buyer: 'Công ty TNHH Thương mại Nam Á (MST: 0309998877)',
        paymentMethod: 'Chuyển khoản (Thanh toán trong 10 ngày)',
        items: [
          { code: 'HH-01', name: 'Bộ ấm trà gốm sứ cao cấp', unit: 'Bộ', qty: 60, price: 200000, amount: 12000000 }
        ],
        subTotal: 12000000,
        vatRate: '8%',
        vatAmount: 960000,
        totalAmount: 12960000
      },
      {
        type: 'warehouse_out',
        tabLabel: 'Phiếu xuất kho PXK-1108',
        docNumber: 'PXK-1108',
        docDate: '15/11/2026',
        warehouse: 'Kho Hàng hóa chính (KHO-01)',
        partner: 'Công ty TNHH Thương mại Nam Á',
        refDoc: 'Xuất bán theo Hóa đơn GTGT số 0000105',
        items: [
          { code: 'HH-01', name: 'Bộ ấm trà gốm sứ cao cấp', unit: 'Bộ', qty: 60, costPrice: 100000, costAmount: 6000000 }
        ],
        totalAmount: 6000000
      }
    ],
    expectedReading: {
      docDate: '15/11/2026',
      partner: 'Công ty TNHH Thương mại Nam Á',
      subTotal: 12000000,
      vatAmount: 960000,
      totalAmount: 12960000,
      keyClue: 'Nghiệp vụ bán hàng theo kê khai thường xuyên gồm 2 đồng thời: Ghi nhận doanh thu & công nợ theo HĐ 0000105 (12.960.000đ) và ghi nhận giá vốn xuất kho theo PXK-1108 (60 × 100.000 = 6.000.000đ).'
    },
    hints: [
      'Nấc 1: Trên HĐ 0000105: Doanh thu chưa thuế = 12.000.000đ, Thuế GTGT 8% = 960.000đ, Tổng phải thu = 12.960.000đ. Trên PXK-1108: Giá vốn 60 bộ × 100.000đ = 6.000.000đ.',
      'Nấc 2: Phải thu khách hàng tăng 12.960.000đ, Doanh thu tăng 12.000.000đ, Thuế GTGT phải nộp tăng 960.000đ; đồng thời Giá vốn hàng bán tăng 6.000.000đ và Hàng tồn kho giảm 6.000.000đ.',
      'Nấc 3: Sự kiện 1 (Doanh thu): Nợ 131: 12.960.000 / Có 511: 12.000.000, Có 33311: 960.000. Sự kiện 2 (Giá vốn): Nợ 632: 6.000.000 / Có 156: 6.000.000.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Sự kiện 1: Ghi nhận doanh thu bán hàng chưa thu tiền',
          lines: [
            { account: '131', side: 'Nợ', amount: 12960000, memo: 'Phải thu Công ty TNHH TM Nam Á theo HĐ 0000105' },
            { account: '511', side: 'Có', amount: 12000000, memo: 'Doanh thu bán 60 bộ ấm trà HH-01' },
            { account: '33311', side: 'Có', amount: 960000, memo: 'Thuế GTGT đầu ra 8% HĐ 0000105' }
          ]
        },
        {
          id: 'ev2',
          title: 'Sự kiện 2: Ghi nhận giá vốn hàng xuất kho',
          lines: [
            { account: '632', side: 'Nợ', amount: 6000000, memo: 'Giá vốn 60 bộ HH-01 xuất bán theo PXK-1108' },
            { account: '156', side: 'Có', amount: 6000000, memo: 'Xuất kho 60 bộ HH-01 (ĐG 100.000đ)' }
          ]
        }
      ],
      accountingExplanation:
        'Theo nguyên tắc phù hợp và phương pháp kê khai thường xuyên của Thông tư 99/2025/TT-BTC, khi hàng hóa đã giao và chuyển giao quyền kiểm soát cho khách hàng, kế toán ghi nhận đồng thời: (1) Doanh thu bán hàng 12.000.000đ (Có TK 511), thuế GTGT đầu ra 960.000đ (Có TK 33311) và nợ phải thu khách hàng 12.960.000đ (Nợ TK 131); (2) Giá vốn hàng bán 60 × 100.000 = 6.000.000đ (Nợ TK 632 / Có TK 156). Tồn kho HH-01 còn lại 40 bộ trị giá 4.000.000đ.',
      taxExplanation:
        'Thuế GTGT đầu ra phát sinh tại thời điểm chuyển giao quyền sở hữu/sử dụng hàng hóa cho người mua (15/11/2026), không phân biệt đã thu tiền hay chưa. Số thuế GTGT đầu ra phải kê khai kỳ tháng 11/2026 là 12.000.000 × 8% = 960.000đ. Doanh thu tính thuế TNDN ghi nhận là 12.000.000đ (không bao gồm thuế GTGT).',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Nguyên tắc ghi nhận doanh thu TK 511, giá vốn TK 632, thuế GTGT đầu ra TK 33311', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' },
        { code: 'Luật 48/2024/QH15 & NĐ 174/2025/NĐ-CP', detail: 'Thời điểm xác định thuế GTGT đầu ra và thuế suất 8%', url: 'https://vanban.chinhphu.vn/?docid=214310&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Bán hàng',
        docType: 'Chứng từ bán hàng (Tích chọn "Kiêm phiếu xuất kho", "Lập kèm hóa đơn" và "Chưa thu tiền")',
        docDate: '15/11/2026',
        postDate: '15/11/2026',
        partner: 'Công ty TNHH Thương mại Nam Á',
        warehouse: 'KHO-01',
        itemCode: 'HH-01 (SL: 60, ĐG bán: 200.000)',
        accounts: 'Tab Hàng tiền: Nợ 131 / Có 5111; Tab Thuế: Nợ 131 / Có 33311; Tab Giá vốn: Nợ 632 / Có 156',
        preTax: '12.000.000 VND',
        vatRate: '8%',
        vatAmount: '960.000 VND',
        paymentMethod: 'Chưa thu tiền',
        autoGenWarning: 'Vì đã tích "Kiêm phiếu xuất kho", MISA AMIS tự động sinh PXK-1108 và hạch toán Nợ 632 / Có 156. Sinh viên KHÔNG vào phân hệ Kho lập thêm phiếu xuất kho nữa.',
        checkLedger: 'Kiểm tra Sổ chi tiết vật tư hàng hóa HH-01 (xuất 60, tồn cuối 40 bộ = 4.000.000đ) và Sổ chi tiết phải thu TK 131 (Nam Á: Nợ 12.960.000đ).'
      }
    }
  },
  {
    id: 'CASE-04',
    code: 'TH-04',
    title: 'Thu tiền khách hàng thanh toán công nợ qua ngân hàng',
    topic: 'Thu/Chi & Công nợ',
    level: 'Cơ bản',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '18/11/2026',
    recognitionDate: '18/11/2026',
    assumptions: [
      'Tiếp nối giao dịch bán hàng ngày 15/11/2026: Số dư Nợ đầu ngày 18/11/2026 trên TK 131 (chi tiết Công ty TNHH Thương mại Nam Á) là 12.960.000đ.',
      'Ngân hàng gửi Giấy báo Có xác nhận tiền đã vào tài khoản thanh toán của Công ty Minh Phát.'
    ],
    narrative: 'Ngày 18/11/2026, Công ty TNHH Thương mại Nam Á chuyển khoản thanh toán toàn bộ tiền hàng theo Hóa đơn 0000105 ngày 15/11/2026. Ngân hàng VCB gửi Giấy báo Có số tiền 12.960.000đ.',
    documents: [
      {
        type: 'bank_credit',
        tabLabel: 'Giấy báo Có GBC-1112',
        docNumber: 'GBC-1112',
        docDate: '18/11/2026',
        bankName: 'Ngân hàng TMCP Ngoại thương Việt Nam (VCB)',
        payer: 'Công ty TNHH Thương mại Nam Á (STK: 0331000555666)',
        beneficiary: 'Công ty TNHH Thương mại Minh Phát (STK: 0071000123456)',
        content: 'Cty Nam A thanh toan HD 0000105 ngay 15/11/2026',
        amount: 12960000
      }
    ],
    expectedReading: {
      docDate: '18/11/2026',
      partner: 'Công ty TNHH Thương mại Nam Á',
      subTotal: 12960000,
      vatAmount: 0,
      totalAmount: 12960000,
      keyClue: 'Giấy báo Có GBC-1112 xác nhận thu đủ công nợ 12.960.000đ; không ghi nhận lại doanh thu hay thuế GTGT đầu ra.'
    },
    hints: [
      'Nấc 1: Số tiền nhận trên Giấy báo Có là 12.960.000đ.',
      'Nấc 2: Tiền gửi ngân hàng tăng 12.960.000đ, Phải thu khách hàng giảm 12.960.000đ.',
      'Nấc 3: Ghi Nợ TK 112 (1121) / Có TK 131 (Nam Á): 12.960.000đ.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Thu tiền gửi ngân hàng từ khách hàng trả nợ',
          lines: [
            { account: '112', side: 'Nợ', amount: 12960000, memo: 'Nhận tiền khách hàng Nam Á theo GBC-1112' },
            { account: '131', side: 'Có', amount: 12960000, memo: 'Thu hồi công nợ HĐ 0000105 của Công ty TM Nam Á' }
          ]
        }
      ],
      accountingExplanation:
        'Khi khách hàng thanh toán công nợ qua ngân hàng, tiền gửi ngân hàng tăng (ghi Nợ TK 112: 12.960.000đ) và khoản phải thu khách hàng giảm (ghi Có TK 131: 12.960.000đ). Sau nghiệp vụ này, công nợ của Công ty Nam Á cho Hóa đơn 0000105 bằng 0.',
      taxExplanation:
        'Doanh thu và thuế GTGT đầu ra đã được ghi nhận đầy đủ tại thời điểm xuất hóa đơn và giao hàng ngày 15/11/2026. Bước thu tiền công nợ không làm phát sinh nghĩa vụ thuế mới.',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Kết cấu TK 112 và TK 131', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' }
      ],
      misaGuide: {
        module: 'Phân hệ Ngân hàng (hoặc Bán hàng -> Thu tiền khách hàng)',
        docType: 'Thu tiền gửi (Thu tiền khách hàng)',
        docDate: '18/11/2026',
        postDate: '18/11/2026',
        partner: 'Công ty TNHH Thương mại Nam Á',
        warehouse: 'Không áp dụng',
        itemCode: 'Đối trừ chứng từ nợ HĐ 0000105',
        accounts: 'Nợ 1121 / Có 131',
        preTax: '12.960.000 VND',
        vatRate: 'Không phát sinh',
        vatAmount: '0 VND',
        paymentMethod: 'Chuyển khoản',
        autoGenWarning: 'Sử dụng tiện ích "Thu tiền khách hàng" để chọn đúng hóa đơn 0000105 cần đối trừ, giúp sổ theo dõi công nợ theo hóa đơn tự động tất toán.',
        checkLedger: 'Kiểm tra Sổ tiền gửi ngân hàng (TK 1121 tăng 12.960.000đ) và Sổ chi tiết TK 131 (Nam Á dư cuối = 0).'
      }
    }
  },
  {
    id: 'CASE-05',
    code: 'TH-05',
    title: 'Mua dịch vụ vận chuyển hàng bán thanh toán ngay qua ngân hàng',
    topic: 'Mua dịch vụ & Chi phí',
    level: 'Cơ bản',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '19/11/2026',
    recognitionDate: '19/11/2026',
    assumptions: [
      'Dịch vụ vận chuyển hàng hóa đi giao cho khách hàng phục vụ trực tiếp hoạt động bán hàng trong kỳ.',
      'Dịch vụ vận tải hàng hóa thuộc nhóm được áp dụng thuế suất GTGT 8% theo NQ 204/2025/QH15 & NĐ 174/2025/NĐ-CP.',
      'Thanh toán ngay bằng chuyển khoản ngân hàng có Giấy báo Nợ kèm theo.'
    ],
    narrative: 'Ngày 19/11/2026, Công ty Minh Phát nhận hóa đơn dịch vụ vận chuyển hàng đi bán của Công ty CP Vận tải Nhanh Toàn Cầu với giá chưa thuế 4.000.000đ, thuế GTGT 8% là 320.000đ, tổng thanh toán 4.320.000đ. Công ty đã chuyển khoản thanh toán ngay trong ngày.',
    documents: [
      {
        type: 'invoice',
        tabLabel: 'Hóa đơn GTGT số 0001920',
        docNumber: '0001920 (Ký hiệu 1C26TVT)',
        docDate: '19/11/2026',
        seller: 'Công ty CP Vận tải Nhanh Toàn Cầu (MST: 0315556667)',
        buyer: 'Công ty TNHH Thương mại Minh Phát (MST: 0312345678)',
        paymentMethod: 'Chuyển khoản',
        items: [
          { code: 'DV-VC', name: 'Cước vận chuyển hàng hóa giao khách tháng 11/2026', unit: 'Chuyến', qty: 1, price: 4000000, amount: 4000000 }
        ],
        subTotal: 4000000,
        vatRate: '8%',
        vatAmount: 320000,
        totalAmount: 4320000
      },
      {
        type: 'bank_debit',
        tabLabel: 'Giấy báo Nợ GBN-1120',
        docNumber: 'GBN-1120',
        docDate: '19/11/2026',
        bankName: 'Ngân hàng TMCP Ngoại thương Việt Nam (VCB)',
        payer: 'Công ty TNHH Thương mại Minh Phát',
        beneficiary: 'Công ty CP Vận tải Nhanh Toàn Cầu',
        content: 'Thanh toan cuoc van chuyen HD 0001920',
        amount: 4320000
      }
    ],
    expectedReading: {
      docDate: '19/11/2026',
      partner: 'Công ty CP Vận tải Nhanh Toàn Cầu',
      subTotal: 4000000,
      vatAmount: 320000,
      totalAmount: 4320000,
      keyClue: 'Chi phí vận chuyển hàng đi bán hạch toán vào Chi phí bán hàng (TK 641), thanh toán ngay qua ngân hàng (Có TK 112).'
    },
    hints: [
      'Nấc 1: Tiền dịch vụ chưa thuế = 4.000.000đ, thuế GTGT 8% = 320.000đ, tổng chi chuyển khoản = 4.320.000đ.',
      'Nấc 2: Chi phí bán hàng tăng 4.000.000đ, Thuế GTGT đầu vào được khấu trừ tăng 320.000đ, Tiền gửi ngân hàng giảm 4.320.000đ.',
      'Nấc 3: Nợ TK 641: 4.000.000, Nợ TK 1331: 320.000 / Có TK 112: 4.320.000.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Ghi nhận chi phí dịch vụ vận chuyển bán hàng thanh toán qua ngân hàng',
          lines: [
            { account: '641', side: 'Nợ', amount: 4000000, memo: 'Chi phí vận chuyển hàng bán theo HĐ 0001920' },
            { account: '1331', side: 'Nợ', amount: 320000, memo: 'Thuế GTGT đầu vào 8% dịch vụ vận chuyển' },
            { account: '112', side: 'Có', amount: 4320000, memo: 'Chuyển khoản thanh toán theo GBN-1120' }
          ]
        }
      ],
      accountingExplanation:
        'Dịch vụ vận chuyển hàng hóa đi giao cho khách hàng phát sinh trong khâu tiêu thụ nên được ghi nhận trực tiếp vào Chi phí bán hàng (Nợ TK 641: 4.000.000đ). Thuế GTGT đầu vào được khấu trừ ghi Nợ TK 1331 (320.000đ). Do thanh toán ngay bằng chuyển khoản nên ghi Có TK 112 (4.320.000đ) (hoặc hạch toán qua TK 331 rồi tất toán ngay đều tương đương).',
      taxExplanation:
        'Thuế GTGT đầu vào 320.000đ đủ điều kiện khấu trừ do phục vụ hoạt động SXKD chịu thuế, có hóa đơn GTGT hợp pháp và chứng từ thanh toán qua ngân hàng (GBN-1120). Chi phí 4.000.000đ là chi phí được trừ khi xác định thu nhập chịu thuế TNDN.',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Hướng dẫn hạch toán TK 641 (Chi phí bán hàng)', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' },
        { code: 'Luật 67/2025/QH15 & NĐ 320/2025/NĐ-CP', detail: 'Điều kiện khoản chi được trừ khi tính thuế TNDN', url: 'https://vanban.chinhphu.vn/?docid=216219&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Mua hàng (hoặc Ngân hàng -> Chi tiền gửi)',
        docType: 'Chứng từ mua dịch vụ (Tích "Thanh toán ngay" -> "Ủy nhiệm chi")',
        docDate: '19/11/2026',
        postDate: '19/11/2026',
        partner: 'Công ty CP Vận tải Nhanh Toàn Cầu',
        warehouse: 'Không chọn (Mã dịch vụ không qua kho)',
        itemCode: 'DV-VC',
        accounts: 'Nợ 641 / Có 1121; Nợ 1331 / Có 1121',
        preTax: '4.000.000 VND',
        vatRate: '8%',
        vatAmount: '320.000 VND',
        paymentMethod: 'Ủy nhiệm chi',
        autoGenWarning: 'Nếu lập trên phân hệ Mua hàng với tùy chọn "Thanh toán ngay - Ủy nhiệm chi", phần mềm tự động sinh chứng từ Chi tiền gửi ngân hàng. Không nhập lại lần 2 bên phân hệ Ngân hàng.',
        checkLedger: 'Kiểm tra Sổ chi phí sản xuất kinh doanh TK 641 và Bảng kê thuế GTGT đầu vào.'
      }
    }
  },
  {
    id: 'CASE-06',
    code: 'TH-06',
    title: 'Hàng về trước, hóa đơn chưa về cuối kỳ tháng 11/2026',
    topic: 'Hàng về trước hóa đơn',
    level: 'Trung bình',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '30/11/2026',
    recognitionDate: '30/11/2026',
    assumptions: [
      'Hợp đồng kinh tế số 45/HĐKT ký với Công ty TNHH Thiết bị Bếp Á Châu quy định đơn giá mua chưa thuế 500.000đ/bộ (thuế suất GTGT dự kiến 8%).',
      'Đến hết ngày 30/11/2026 (khóa sổ kỳ tháng 11/2026), hàng đã nhập kho đủ nhưng bên bán chưa lập/gửi hóa đơn GTGT.'
    ],
    narrative: 'Ngày 28/11/2026, Công ty Minh Phát nhận bàn giao 30 bộ nồi inox cao cấp (Mã hàng: HH-02) từ Công ty TNHH Thiết bị Bếp Á Châu theo Hợp đồng số 45/HĐKT (đơn giá chưa thuế 500.000đ/bộ) và đã lập Phiếu nhập kho. Đến ngày khóa sổ 30/11/2026, hóa đơn GTGT vẫn chưa về.',
    documents: [
      {
        type: 'warehouse_in',
        tabLabel: 'Phiếu nhập kho PNK-1125',
        docNumber: 'PNK-1125',
        docDate: '28/11/2026',
        warehouse: 'Kho Hàng hóa chính (KHO-01)',
        partner: 'Công ty TNHH Thiết bị Bếp Á Châu',
        refDoc: 'Theo Hợp đồng số 45/HĐKT (Chưa có hóa đơn GTGT)',
        items: [
          { code: 'HH-02', name: 'Bộ nồi inox 3 đáy cao cấp', unit: 'Bộ', qtyDoc: 30, qtyActual: 30, price: 500000, amount: 15000000 }
        ],
        totalAmount: 15000000
      },
      {
        type: 'contract',
        tabLabel: 'Trích lục Hợp đồng 45/HĐKT',
        docNumber: '45/HĐKT-2026',
        docDate: '20/11/2026',
        partyA: 'Công ty TNHH Thương mại Minh Phát',
        partyB: 'Công ty TNHH Thiết bị Bếp Á Châu',
        terms: 'Đơn giá chưa thuế: 500.000 VND/bộ. Thuế GTGT 8% sẽ xuất hóa đơn khi đối chiếu nghiệm thu. Thanh toán chuyển khoản trong 15 ngày kể từ ngày nhận hóa đơn.'
      }
    ],
    expectedReading: {
      docDate: '30/11/2026',
      partner: 'Công ty TNHH Thiết bị Bếp Á Châu',
      subTotal: 15000000,
      vatAmount: 0,
      totalAmount: 15000000,
      keyClue: 'Hàng đã nhập kho nhưng đến 30/11/2026 chưa có hóa đơn GTGT: ghi nhận nhập kho theo giá tạm tính 15.000.000đ, CHƯA ghi nhận thuế GTGT đầu vào TK 1331.'
    },
    hints: [
      'Nấc 1: Trên PNK-1125, giá trị hàng nhập theo hợp đồng là 30 × 500.000 = 15.000.000đ. Chưa có hóa đơn GTGT.',
      'Nấc 2: Hàng hóa nhập kho tăng 15.000.000đ, Nợ phải trả người bán (tạm tính) tăng 15.000.000đ. Chưa ghi nhận TK 1331.',
      'Nấc 3: Nợ TK 156: 15.000.000 / Có TK 331: 15.000.000.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Nhập kho hàng về trước, hóa đơn chưa về cuối tháng 11/2026 (Giá tạm tính)',
          lines: [
            { account: '156', side: 'Nợ', amount: 15000000, memo: 'Nhập kho 30 bộ HH-02 giá tạm tính (chưa có HĐ)' },
            { account: '331', side: 'Có', amount: 15000000, memo: 'Phải trả tạm tính Công ty TNHH Thiết bị Bếp Á Châu' }
          ]
        }
      ],
      accountingExplanation:
        'Theo Thông tư 99/2025/TT-BTC, trường hợp hàng hóa đã về nhập kho nhưng đến cuối kỳ kế toán (30/11/2026) vẫn chưa nhận được hóa đơn, kế toán căn cứ Phiếu nhập kho và Hợp đồng để ghi nhận trị giá hàng nhập kho theo giá tạm tính: Nợ TK 156 / Có TK 331: 15.000.000đ. Sang kỳ sau khi hóa đơn về mới ghi nhận thuế GTGT đầu vào và điều chỉnh chênh lệch giá (nếu có).',
      taxExplanation:
        'Kỳ tính thuế tháng 11/2026 KHÔNG được kê khai khấu trừ thuế GTGT đầu vào 1.200.000đ vì doanh nghiệp chưa có Hóa đơn GTGT hợp pháp tại thời điểm khóa sổ. Thuế GTGT đầu vào chỉ được kê khai ở kỳ tính thuế phát sinh hóa đơn hợp pháp.',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Quy định hạch toán hàng về trước hóa đơn chưa về theo giá tạm tính', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' },
        { code: 'Luật 48/2024/QH15', detail: 'Điều kiện có hóa đơn GTGT hợp pháp mới được khấu trừ thuế đầu vào', url: 'https://vanban.chinhphu.vn/?docid=212476&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Mua hàng',
        docType: 'Chứng từ mua hàng hóa (Chọn trạng thái "Không kèm hóa đơn")',
        docDate: '28/11/2026',
        postDate: '30/11/2026',
        partner: 'Công ty TNHH Thiết bị Bếp Á Châu',
        warehouse: 'KHO-01',
        itemCode: 'HH-02 (SL: 30, ĐG tạm tính: 500.000)',
        accounts: 'Nợ 156 / Có 331 (Tab Thuế để trống)',
        preTax: '15.000.000 VND',
        vatRate: 'Chưa kê khai',
        vatAmount: '0 VND',
        paymentMethod: 'Chưa thanh toán',
        autoGenWarning: 'Chọn đúng tùy chọn "Không kèm hóa đơn" để MISA ghi nhận giá tạm tính và theo dõi danh sách hàng về chưa có hóa đơn; sang tháng sau khi nhận hóa đơn chỉ cần dùng chức năng "Nhận hóa đơn" từ chứng từ này.',
        checkLedger: 'Kiểm tra Sổ chi tiết vật tư hàng hóa HH-02 (tăng 30 bộ) và Bảng kê hóa đơn mua vào tháng 11 (không xuất hiện chứng từ này).'
      }
    }
  },
  {
    id: 'CASE-07',
    code: 'TH-07',
    title: 'Hàng bán bị trả lại nhập lại kho và giảm trừ công nợ',
    topic: 'Bán hàng & Giá vốn',
    level: 'Trung bình',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '22/11/2026',
    recognitionDate: '22/11/2026',
    assumptions: [
      'Liên quan lô hàng 60 bộ HH-01 đã bán chịu cho Công ty TNHH TM Nam Á ngày 15/11/2026 (đơn giá bán chưa thuế 200.000đ/bộ, giá vốn 100.000đ/bộ, thuế GTGT 8%).',
      'Giả định tại ngày 22/11/2026, Công ty Nam Á chưa thanh toán tiền hàng của lô hàng này (công nợ còn treo trên TK 131).',
      'Hai bên lập biên bản trả lại 10 bộ do lỗi bao bì và xuất hóa đơn trả lại hàng theo quy định.'
    ],
    narrative: 'Ngày 22/11/2026, Công ty TNHH Thương mại Nam Á trả lại 10 bộ ấm trà HH-01 (thuộc Hóa đơn 0000105 ngày 15/11/2026) do lỗi bao bì. Công ty Minh Phát đồng ý nhận lại hàng nhập kho (giá vốn 100.000đ/bộ), nhận hóa đơn trả lại hàng và ghi giảm trừ công nợ phải thu cho khách hàng.',
    documents: [
      {
        type: 'invoice',
        tabLabel: 'Hóa đơn hàng trả lại số 0000088',
        docNumber: '0000088 (Hóa đơn trả lại hàng)',
        docDate: '22/11/2026',
        seller: 'Công ty TNHH Thương mại Nam Á (Bên trả hàng)',
        buyer: 'Công ty TNHH Thương mại Minh Phát (Bên nhận lại)',
        paymentMethod: 'Giảm trừ công nợ',
        items: [
          { code: 'HH-01', name: 'Trả lại Bộ ấm trà gốm sứ cao cấp (theo HĐ 0000105)', unit: 'Bộ', qty: 10, price: 200000, amount: 2000000 }
        ],
        subTotal: 2000000,
        vatRate: '8%',
        vatAmount: 160000,
        totalAmount: 2160000
      },
      {
        type: 'warehouse_in',
        tabLabel: 'Phiếu nhập kho hàng trả lại PNK-1118',
        docNumber: 'PNK-1118',
        docDate: '22/11/2026',
        warehouse: 'Kho Hàng hóa chính (KHO-01)',
        partner: 'Công ty TNHH Thương mại Nam Á',
        refDoc: 'Nhập lại kho 10 bộ HH-01 bị trả lại',
        items: [
          { code: 'HH-01', name: 'Bộ ấm trà gốm sứ cao cấp', unit: 'Bộ', qtyDoc: 10, qtyActual: 10, price: 100000, amount: 1000000 }
        ],
        totalAmount: 1000000
      }
    ],
    expectedReading: {
      docDate: '22/11/2026',
      partner: 'Công ty TNHH Thương mại Nam Á',
      subTotal: 2000000,
      vatAmount: 160000,
      totalAmount: 2160000,
      keyClue: 'Hàng bán bị trả lại gồm 2 bút toán: (1) Ghi giảm doanh thu bán hàng (TK 5212/521: 2.000.000đ), giảm thuế GTGT đầu ra (TK 33311: 160.000đ) và giảm phải thu KH (TK 131: 2.160.000đ); (2) Nhập lại kho ghi giảm giá vốn (Nợ 156 / Có 632: 1.000.000đ).'
    },
    hints: [
      'Nấc 1: Giá bán bị trả lại = 10 × 200.000 = 2.000.000đ, thuế GTGT 8% = 160.000đ, tổng giảm công nợ = 2.160.000đ. Giá vốn nhập lại kho = 10 × 100.000 = 1.000.000đ.',
      'Nấc 2: Các khoản giảm trừ doanh thu tăng 2.000.000đ, Thuế GTGT đầu ra giảm 160.000đ, Phải thu KH giảm 2.160.000đ; đồng thời Hàng hóa tăng 1.000.000đ, Giá vốn hàng bán giảm 1.000.000đ.',
      'Nấc 3: SK1: Nợ 5212 (521): 2.000.000, Nợ 33311: 160.000 / Có 131: 2.160.000. SK2: Nợ 156: 1.000.000 / Có 632: 1.000.000.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Sự kiện 1: Ghi nhận hàng bán bị trả lại và giảm trừ công nợ',
          lines: [
            { account: '5212', side: 'Nợ', amount: 2000000, memo: 'Hàng bán bị trả lại 10 bộ HH-01' },
            { account: '33311', side: 'Nợ', amount: 160000, memo: 'Giảm thuế GTGT đầu ra hàng bán bị trả lại' },
            { account: '131', side: 'Có', amount: 2160000, memo: 'Giảm nợ phải thu Công ty TNHH TM Nam Á' }
          ]
        },
        {
          id: 'ev2',
          title: 'Sự kiện 2: Nhập lại kho hàng bị trả lại và điều chỉnh giảm giá vốn',
          lines: [
            { account: '156', side: 'Nợ', amount: 1000000, memo: 'Nhập lại kho 10 bộ HH-01 bị trả lại' },
            { account: '632', side: 'Có', amount: 1000000, memo: 'Ghi giảm giá vốn hàng bán tương ứng' }
          ]
        }
      ],
      accountingExplanation:
        'Theo Thông tư 99/2025/TT-BTC, hàng bán bị trả lại được phản ánh vào bên Nợ TK 521 (chi tiết TK 5212 - Hàng bán bị trả lại) theo giá bán chưa thuế 2.000.000đ (không ghi giảm trực tiếp vào Nợ TK 511 trong kỳ), đồng thời điều chỉnh giảm thuế GTGT đầu ra Nợ TK 33311 (160.000đ) và giảm phải thu khách hàng Có TK 131 (2.160.000đ). Khi hàng nhập lại kho, ghi Nợ TK 156 / Có TK 632 theo đúng giá vốn xuất bán ban đầu là 1.000.000đ.',
      taxExplanation:
        'Doanh nghiệp căn cứ hóa đơn hàng bán bị trả lại hợp lệ để kê khai điều chỉnh giảm doanh thu chịu thuế GTGT (2.000.000đ) và thuế GTGT đầu ra (160.000đ) trên tờ khai thuế GTGT kỳ tháng 11/2026. Khi quyết toán thuế TNDN, khoản giảm trừ doanh thu 2.000.000đ làm giảm doanh thu thuần và giá vốn giảm 1.000.000đ.',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Hướng dẫn hạch toán TK 521 (Hàng bán bị trả lại) và điều chỉnh TK 632', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' }
      ],
      misaGuide: {
        module: 'Phân hệ Bán hàng',
        docType: 'Hàng bán trả lại (Tích chọn "Kiêm phiếu nhập kho" và "Giảm trừ công nợ")',
        docDate: '22/11/2026',
        postDate: '22/11/2026',
        partner: 'Công ty TNHH Thương mại Nam Á',
        warehouse: 'KHO-01',
        itemCode: 'HH-01 (SL: 10)',
        accounts: 'Nợ 5212 / Có 131; Nợ 33311 / Có 131; Nợ 156 / Có 632',
        preTax: '2.000.000 VND',
        vatRate: '8%',
        vatAmount: '160.000 VND',
        paymentMethod: 'Giảm trừ công nợ',
        autoGenWarning: 'Chứng từ "Hàng bán trả lại" trên MISA tự động sinh Phiếu nhập kho (Nợ 156 / Có 632) khi tích "Kiêm phiếu nhập kho". Không lập thêm phiếu nhập ở phân hệ Kho.',
        checkLedger: 'Kiểm tra Sổ chi tiết TK 5212, Sổ chi tiết HH-01 (tồn kho tăng thêm 10 bộ) và Sổ chi tiết TK 131.'
      }
    }
  },
  {
    id: 'CASE-08',
    code: 'TH-08',
    title: 'Mua Công cụ dụng cụ đưa vào sử dụng phân bổ 12 tháng',
    topic: 'CCDC & Chi phí trả trước',
    level: 'Trung bình',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '01/11/2026',
    recognitionDate: '01/11/2026',
    assumptions: [
      'Công cụ dụng cụ (máy in laser văn phòng) không đủ tiêu chuẩn nguyên giá TSCĐ (dưới 30 triệu đồng), đưa thẳng vào sử dụng tại Phòng Kế toán (Bộ phận quản lý doanh nghiệp).',
      'Thời gian phân bổ hợp lý xác định là 12 tháng, bắt đầu phân bổ từ tháng 11/2026 (tròn tháng).',
      'Máy in thuộc nhóm mặt hàng áp dụng thuế suất GTGT 8% theo giả định đề bài.'
    ],
    narrative: 'Ngày 01/11/2026, Công ty Minh Phát mua 01 máy in laser văn phòng trị giá chưa thuế 12.000.000đ, thuế GTGT 8% là 960.000đ, chưa thanh toán cho Công ty TNHH Máy tính Tân Tiến. Máy in được bàn giao sử dụng ngay cho bộ phận quản lý doanh nghiệp, dự kiến phân bổ đều trong 12 tháng kể từ tháng 11/2026.',
    documents: [
      {
        type: 'invoice',
        tabLabel: 'Hóa đơn GTGT số 0003310',
        docNumber: '0003310 (Ký hiệu 1C26TTT)',
        docDate: '01/11/2026',
        seller: 'Công ty TNHH Máy tính Tân Tiến (MST: 0314445556)',
        buyer: 'Công ty TNHH Thương mại Minh Phát (MST: 0312345678)',
        paymentMethod: 'Chuyển khoản (Trả chậm 10 ngày)',
        items: [
          { code: 'CCDC-IN01', name: 'Máy in Laser đa năng văn phòng', unit: 'Chiếc', qty: 1, price: 12000000, amount: 12000000 }
        ],
        subTotal: 12000000,
        vatRate: '8%',
        vatAmount: 960000,
        totalAmount: 12960000
      }
    ],
    expectedReading: {
      docDate: '01/11/2026',
      partner: 'Công ty TNHH Máy tính Tân Tiến',
      subTotal: 12000000,
      vatAmount: 960000,
      totalAmount: 12960000,
      keyClue: 'CCDC xuất dùng ngay cho nhiều kỳ (12 tháng): SK1 ghi nhận vào Chi phí trả trước TK 242 (12.000.000đ), TK 1331 (960.000đ) / Có TK 331 (12.960.000đ); SK2 phân bổ kỳ tháng 11/2026 (12.000.000 / 12 = 1.000.000đ) vào Nợ TK 642 / Có TK 242.'
    },
    hints: [
      'Nấc 1: Giá mua chưa thuế = 12.000.000đ, thuế GTGT 8% = 960.000đ, tổng phải trả = 12.960.000đ. Mức phân bổ 1 tháng = 12.000.000 / 12 = 1.000.000đ.',
      'Nấc 2: Chi phí trả trước (TK 242) tăng 12.000.000đ, Thuế GTGT khấu trừ tăng 960.000đ, Phải trả người bán tăng 12.960.000đ; sau đó Chi phí QLDN tăng 1.000.000đ, Chi phí trả trước giảm 1.000.000đ.',
      'Nấc 3: SK1: Nợ 242: 12.000.000, Nợ 1331: 960.000 / Có 331: 12.960.000. SK2: Nợ 642: 1.000.000 / Có 242: 1.000.000.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Sự kiện 1: Mua CCDC đưa thẳng vào sử dụng nhiều kỳ (ghi nhận TK 242)',
          lines: [
            { account: '242', side: 'Nợ', amount: 12000000, memo: 'Ghi nhận giá trị máy in phân bổ 12 tháng' },
            { account: '1331', side: 'Nợ', amount: 960000, memo: 'Thuế GTGT đầu vào 8% HĐ 0003310' },
            { account: '331', side: 'Có', amount: 12960000, memo: 'Phải trả Công ty TNHH Máy tính Tân Tiến' }
          ]
        },
        {
          id: 'ev2',
          title: 'Sự kiện 2: Phân bổ chi phí CCDC kỳ tháng 11/2026',
          lines: [
            { account: '642', side: 'Nợ', amount: 1000000, memo: 'Phân bổ chi phí máy in tháng 11/2026 (1/12)' },
            { account: '242', side: 'Có', amount: 1000000, memo: 'Giảm chi phí trả trước tháng 11/2026' }
          ]
        }
      ],
      accountingExplanation:
        'Theo Thông tư 99/2025/TT-BTC, CCDC mua về đưa thẳng vào sử dụng cho nhiều kỳ kế toán (không qua nhập kho) được tập hợp trực tiếp vào TK 242 (Chi phí trả trước) theo giá chưa thuế 12.000.000đ. Cuối tháng 11/2026, phân bổ 1/12 giá trị (= 1.000.000đ) vào Chi phí quản lý doanh nghiệp (Nợ TK 642 / Có TK 242).',
      taxExplanation:
        'Thuế GTGT đầu vào 960.000đ được khấu trừ toàn bộ trong kỳ tháng 11/2026 (lưu ý thanh toán qua ngân hàng đúng hạn vì giá trị thanh toán trên ngưỡng quy định). Về thuế TNDN, chi phí phân bổ CCDC tối đa không quá 3 năm (36 tháng) theo quy định hiện hành; mức phân bổ 12 tháng (1.000.000đ/tháng) được tính vào chi phí được trừ.',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Hướng dẫn hạch toán TK 242 và phân bổ CCDC', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' },
        { code: 'Nghị định 320/2025/NĐ-CP', detail: 'Quy định phân bổ chi phí CCDC khi xác định thu nhập chịu thuế TNDN', url: 'https://vanban.chinhphu.vn/?docid=216219&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Mua hàng -> Phân hệ Công cụ dụng cụ',
        docType: 'Chứng từ mua dịch vụ/hàng hóa không qua kho (hạch toán Nợ 242) + Ghi tăng CCDC & Phân bổ CCDC cuối tháng',
        docDate: '01/11/2026',
        postDate: '01/11/2026',
        partner: 'Công ty TNHH Máy tính Tân Tiến',
        warehouse: 'Không qua kho',
        itemCode: 'CCDC-IN01',
        accounts: 'Nợ 242, Nợ 1331 / Có 331; cuối tháng Nợ 642 / Có 242',
        preTax: '12.000.000 VND',
        vatRate: '8%',
        vatAmount: '960.000 VND',
        paymentMethod: 'Chưa thanh toán',
        autoGenWarning: 'Sau khi lập chứng từ mua Nợ 242, cần vào phân hệ CCDC chọn "Ghi tăng CCDC" tham chiếu từ chứng từ mua hàng để cuối tháng MISA tự động tính khấu hao/phân bổ Nợ 642 / Có 242.',
        checkLedger: 'Kiểm tra Sổ theo dõi CCDC và Sổ chi tiết TK 242 (dư cuối tháng 11 còn 11.000.000đ).'
      }
    }
  },
  {
    id: 'CASE-09',
    code: 'TH-09',
    title: 'Thuế GTGT đầu vào không đủ điều kiện khấu trừ do thanh toán tiền mặt',
    topic: 'Thuế GTGT & Điều kiện khấu trừ',
    level: 'Nâng cao',
    verifiedStatus: 'needs_review',
    isIncompleteCase: false,
    date: '20/11/2026',
    recognitionDate: '20/11/2026',
    assumptions: [
      'Theo Luật Thuế GTGT 48/2024/QH15 và Nghị định 181/2025/NĐ-CP, hàng hóa/dịch vụ mua vào có giá trị thanh toán từ 5 triệu đồng trở lên (hoặc theo mức ngưỡng điều chỉnh của Chính phủ năm 2026) phải có chứng từ thanh toán không dùng tiền mặt mới được khấu trừ thuế GTGT đầu vào.',
      'Trong nghiệp vụ này, nhân viên công ty đã chi trực tiếp tiền mặt tại quỹ (Phiếu chi PC-1115) thanh toán toàn bộ 8.640.000đ cho bên bán.'
    ],
    narrative: 'Ngày 20/11/2026, Công ty Minh Phát mua lô văn phòng phẩm & vật tư tiêu hao dùng ngay cho phòng hành chính của Công ty TNHH Văn phòng phẩm Sao Mai với giá chưa thuế 8.000.000đ, thuế GTGT 8% là 640.000đ, tổng thanh toán 8.640.000đ. Công ty đã xuất quỹ tiền mặt thanh toán toàn bộ ngay khi nhận hóa đơn.',
    documents: [
      {
        type: 'invoice',
        tabLabel: 'Hóa đơn GTGT số 0007721',
        docNumber: '0007721 (Ký hiệu 1C26TVP)',
        docDate: '20/11/2026',
        seller: 'Công ty TNHH Văn phòng phẩm Sao Mai (MST: 0317778889)',
        buyer: 'Công ty TNHH Thương mại Minh Phát (MST: 0312345678)',
        paymentMethod: 'Tiền mặt',
        items: [
          { code: 'VPP-TH', name: 'Trọn gói giấy in, mực in và vật tư văn phòng tháng 11', unit: 'Gói', qty: 1, price: 8000000, amount: 8000000 }
        ],
        subTotal: 8000000,
        vatRate: '8%',
        vatAmount: 640000,
        totalAmount: 8640000
      },
      {
        type: 'cash_out',
        tabLabel: 'Phiếu chi tiền mặt PC-1115',
        docNumber: 'PC-1115',
        docDate: '20/11/2026',
        receiver: 'Nhân viên giao hàng - Công ty TNHH VPP Sao Mai',
        reason: 'Chi tiền mặt thanh toán HĐ 0007721 ngày 20/11/2026',
        amount: 8640000
      }
    ],
    expectedReading: {
      docDate: '20/11/2026',
      partner: 'Công ty TNHH Văn phòng phẩm Sao Mai',
      subTotal: 8000000,
      vatAmount: 640000,
      totalAmount: 8640000,
      keyClue: 'Hóa đơn 8.640.000đ thanh toán bằng TIỀN MẶT (PC-1115) -> Vi phạm điều kiện thanh toán không dùng tiền mặt theo Luật 48/2024/QH15 & NĐ 181/2025/NĐ-CP -> Thuế GTGT 640.000đ KHÔNG được khấu trừ (tính vào chi phí TK 642: 8.640.000đ).'
    },
    hints: [
      'Nấc 1: Chú ý dòng "Hình thức thanh toán: Tiền mặt" trên HĐ 0007721 và Phiếu chi PC-1115 số tiền 8.640.000đ.',
      'Nấc 2: Vì không đủ điều kiện khấu trừ thuế GTGT đầu vào, toàn bộ 640.000đ tiền thuế GTGT được tính cộng vào nguyên giá/chi phí mua dịch vụ (8.000.000 + 640.000 = 8.640.000đ), không hạch toán Nợ TK 1331.',
      'Nấc 3: Nợ TK 642: 8.640.000 / Có TK 111: 8.640.000.'
    ],
    rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Ghi nhận chi phí VPP không đủ điều kiện khấu trừ thuế GTGT đầu vào',
          lines: [
            { account: '642', side: 'Nợ', amount: 8640000, memo: 'Chi phí VPP HĐ 0007721 (bao gồm thuế GTGT không được khấu trừ)' },
            { account: '111', side: 'Có', amount: 8640000, memo: 'Chi tiền mặt thanh toán theo PC-1115' }
          ]
        }
      ],
      accountingExplanation:
        'Theo Thông tư 99/2025/TT-BTC, thuế GTGT đầu vào không được khấu trừ được tính vào chi phí sản xuất kinh doanh trong kỳ (hoặc giá trị tài sản mua vào). Do thanh toán bằng tiền mặt vượt ngưỡng bắt buộc chuyển khoản nên toàn bộ 8.640.000đ ghi Nợ TK 642 / Có TK 111.',
      taxExplanation:
        '1) Thuế GTGT: Theo Luật Thuế GTGT 48/2024/QH15 và Nghị định 181/2025/NĐ-CP, giao dịch mua hàng hóa, dịch vụ từ 5 triệu đồng trở lên thanh toán bằng tiền mặt không đáp ứng điều kiện thanh toán không dùng tiền mặt nên không được khấu trừ thuế GTGT 640.000đ.\n2) Thuế TNDN: Cần lưu ý kiểm tra thêm điều kiện chi phí được trừ theo Luật Thuế TNDN 67/2025/QH15 & NĐ 320/2025/NĐ-CP (khoản chi mua hàng hóa, dịch vụ từng lần có giá trị từ 5 triệu đồng trở lên thanh toán tiền mặt có thể bị loại khỏi chi phí được trừ khi quyết toán thuế TNDN - giảng viên xác minh quy định chuyển tiếp 2026).',
      sources: [
        { code: 'Luật 48/2024/QH15 & NĐ 181/2025/NĐ-CP', detail: 'Điều kiện chứng từ thanh toán không dùng tiền mặt để khấu trừ thuế GTGT', url: 'https://vanban.chinhphu.vn/?docid=212476&pageid=27160' },
        { code: 'Luật 67/2025/QH15 & NĐ 320/2025/NĐ-CP', detail: 'Điều kiện thanh toán không dùng tiền mặt đối với chi phí được trừ thuế TNDN', url: 'https://vanban.chinhphu.vn/?docid=216219&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Quỹ (hoặc Mua hàng -> Thanh toán ngay bằng tiền mặt)',
        docType: 'Phiếu chi (Chọn nhóm HHDV mua vào "Không đủ điều kiện khấu trừ")',
        docDate: '20/11/2026',
        postDate: '20/11/2026',
        partner: 'Công ty TNHH Văn phòng phẩm Sao Mai',
        warehouse: 'Không qua kho',
        itemCode: 'VPP-TH',
        accounts: 'Nợ 642 / Có 1111 (Số tiền 8.640.000đ)',
        preTax: '8.640.000 VND (Đã cộng gộp thuế không khấu trừ)',
        vatRate: 'Không khấu trừ',
        vatAmount: '0 VND (Không lên bảng kê khấu trừ)',
        paymentMethod: 'Tiền mặt',
        autoGenWarning: 'Tuyệt đối không hạch toán vào TK 1331 để tránh lên sai chỉ tiêu [25] Thuế GTGT được khấu trừ trên Tờ khai 01/GTGT.',
        checkLedger: 'Kiểm tra Sổ quỹ tiền mặt (TK 1111 giảm 8.640.000đ) và Bảng kê hóa đơn mua vào (không kê khai khấu trừ hóa đơn 0007721).'
      }
    }
  },
  {
    id: 'CASE-10',
    code: 'TH-10',
    title: '[Thiếu dữ kiện 01] Kiểm tra điều kiện giảm thuế GTGT 8% theo NĐ 174/2025/NĐ-CP',
    topic: 'Tình huống thiếu dữ kiện',
    level: 'Nâng cao',
    verifiedStatus: 'needs_review',
    isIncompleteCase: true,
    date: '24/11/2026',
    recognitionDate: '24/11/2026',
    assumptions: [
      'Theo Nghị quyết 204/2025/QH15 và Nghị định 174/2025/NĐ-CP, chính sách giảm thuế GTGT từ 10% xuống 8% KHÔNG áp dụng đối với các nhóm hàng hóa, dịch vụ thuộc Phụ lục loại trừ (ví dụ: sản phẩm công nghệ thông tin theo pháp luật về CNTT, thiết bị viễn thông, sản phẩm từ kim loại đúc sẵn...).',
      'Hóa đơn đầu vào dưới đây ghi tên hàng chung chung là "Thiết bị điện tử, viễn thông và phần mềm điều khiển" với thuế suất 8%, chưa ghi rõ chi tiết từng mặt hàng và mã ngành sản phẩm.'
    ],
    narrative: 'Ngày 24/11/2026, Công ty Minh Phát nhận Hóa đơn GTGT số 0005112 của Công ty CP Công nghệ Kỷ Nguyên Số với nội dung: "Cung cấp thiết bị điện tử, viễn thông và phần mềm điều khiển", giá chưa thuế 20.000.000đ, thuế suất ghi trên hóa đơn 8% (1.600.000đ), tổng cộng 21.600.000đ. Kế toán chuẩn bị hạch toán khấu trừ thuế GTGT đầu vào 1.600.000đ.',
    documents: [
      {
        type: 'invoice',
        tabLabel: 'Hóa đơn GTGT số 0005112 (Thiếu chi tiết)',
        docNumber: '0005112 (Ký hiệu 1C26TCN)',
        docDate: '24/11/2026',
        seller: 'Công ty CP Công nghệ Kỷ Nguyên Số (MST: 0319001122)',
        buyer: 'Công ty TNHH Thương mại Minh Phát (MST: 0312345678)',
        paymentMethod: 'Chuyển khoản',
        items: [
          { code: 'N/A', name: 'Thiết bị điện tử, viễn thông và phần mềm điều khiển (Ghi gộp)', unit: 'Bộ', qty: 1, price: 20000000, amount: 20000000 }
        ],
        subTotal: 20000000,
        vatRate: '8% (Cần kiểm tra)',
        vatAmount: 1600000,
        totalAmount: 21600000
      }
    ],
    expectedReading: {
      docDate: '24/11/2026',
      partner: 'Công ty CP Công nghệ Kỷ Nguyên Số',
      subTotal: 20000000,
      vatAmount: 1600000,
      totalAmount: 21600000,
      keyClue: 'CHƯA ĐỦ DỮ KIỆN: Hóa đơn ghi gộp "Thiết bị điện tử, viễn thông và phần mềm điều khiển" — đây là các nhóm có khả năng cao thuộc Phụ lục loại trừ giảm thuế GTGT (chịu 10% hoặc không chịu thuế đối với phần mềm) theo NĐ 174/2025/NĐ-CP, đồng thời chưa rõ mục đích sử dụng (nhập kho bán hay TSCĐ/CCDC) và chứng từ chuyển khoản.'
    },
    missingInfoKeywords: ['mã ngành', 'chi tiết', 'phụ lục', 'loại trừ', 'phần mềm', 'viễn thông', 'công nghệ thông tin', '10%', 'mục đích', 'thanh toán', 'chuyển khoản'],
    hints: [
      'Nấc 1: Đọc kỹ tên hàng hóa trên hóa đơn: "Thiết bị điện tử, viễn thông và phần mềm điều khiển" — ghi gộp nhiều nhóm hàng có chính sách thuế GTGT khác nhau (phần mềm thuộc đối tượng không chịu thuế, thiết bị viễn thông/CNTT có thể thuộc Phụ lục loại trừ giảm thuế 8% phải chịu 10%).',
      'Nấc 2: Không tự ý suy đoán thuế suất hay định khoản khi chưa có bảng kê chi tiết từng mặt hàng, mã ngành sản phẩm Việt Nam (VSIC) và mục đích mua về (bán lại hay dùng nội bộ).',
      'Nấc 3: Tích chọn "Chứng từ / Đề bài chưa đủ dữ kiện để kết luận toàn bộ" và liệt kê đầy đủ các thông tin cần bổ sung.'
    ],
    rubric: { reading: 40, entries: 20, tax: 30, misa: 10 },
    solution: {
      events: [],
      accountingExplanation:
        'CHƯA ĐỦ DỮ KIỆN ĐỂ ĐỊNH KHOẢN CHÍNH THỨC: Thứ nhất, hóa đơn ghi gộp nhiều loại hàng hóa/phần mềm mà không tách riêng giá trị từng loại nên không xác định được tài khoản ghi Nợ (TK 156 nếu mua để bán, TK 242 nếu là CCDC, TK 211 nếu là TSCĐ, hoặc TK 642). Thứ hai, hóa đơn có dấu hiệu lập sai thuế suất GTGT nên doanh nghiệp cần yêu cầu bên bán lập hóa đơn điều chỉnh/thay thế đúng quy định trước khi hạch toán khấu trừ.',
      taxExplanation:
        'Theo Nghị quyết 204/2025/QH15 và Nghị định 174/2025/NĐ-CP:\n- Phần mềm (sản phẩm phần mềm và dịch vụ phần mềm) thuộc đối tượng KHÔNG CHỊU THUẾ GTGT theo Luật 48/2024/QH15.\n- Thiết bị điện tử, viễn thông, công nghệ thông tin thường nằm trong Phụ lục danh mục hàng hóa, dịch vụ không được giảm thuế GTGT (áp dụng mức 10%).\nThông tin bắt buộc phải bổ sung: (1) Bảng kê chi tiết từng mặt hàng, mã ngành sản phẩm/mã HS để đối chiếu Phụ lục NĐ 174/2025/NĐ-CP; (2) Mục đích sử dụng hàng mua; (3) Chứng từ thanh toán không dùng tiền mặt.',
      sources: [
        { code: 'Nghị quyết 204/2025/QH15 & NĐ 174/2025/NĐ-CP', detail: 'Danh mục hàng hóa, dịch vụ loại trừ không được giảm thuế GTGT 8%', url: 'https://vanban.chinhphu.vn/?docid=214310&pageid=27160' },
        { code: 'Luật 48/2024/QH15', detail: 'Đối tượng không chịu thuế GTGT đối với phần mềm và quy định hóa đơn hợp pháp', url: 'https://vanban.chinhphu.vn/?docid=212476&pageid=27160' }
      ],
      misaGuide: {
        module: 'Tạm dừng nhập liệu trên MISA AMIS Kế toán',
        docType: 'Yêu cầu nhà cung cấp xuất hóa đơn điều chỉnh/thay thế tách riêng dòng hàng và thuế suất',
        docDate: '24/11/2026',
        postDate: 'Chờ bổ sung chứng từ',
        partner: 'Công ty CP Công nghệ Kỷ Nguyên Số',
        warehouse: 'Chờ xác định mục đích sử dụng',
        itemCode: 'Chờ tách mã hàng chi tiết',
        accounts: 'Chưa hạch toán khấu trừ TK 1331 cho hóa đơn sai thuế suất',
        preTax: '20.000.000 VND',
        vatRate: 'Chưa đủ căn cứ',
        vatAmount: 'Chưa đủ căn cứ',
        paymentMethod: 'Chờ kiểm tra chứng từ ngân hàng',
        autoGenWarning: 'Nếu bên bán xuất sai thuế suất 8% thay vì 10%, cơ quan thuế có thể xuất toán phần thuế GTGT đầu vào kê khai sai quy định.',
        checkLedger: 'Ghi chú vào sổ theo dõi chứng từ chờ xử lý/đối chiếu với nhà cung cấp.'
      }
    }
  },
  {
    id: 'CASE-11',
    code: 'TH-11',
    title: '[Thiếu dữ kiện 02] Chi phí tổ chức hội nghị khách hàng thiếu thông tin thanh toán & hóa đơn',
    topic: 'Tình huống thiếu dữ kiện',
    level: 'Nâng cao',
    verifiedStatus: 'needs_review',
    isIncompleteCase: true,
    date: '26/11/2026',
    recognitionDate: '26/11/2026',
    assumptions: [
      'Để được khấu trừ thuế GTGT đầu vào và tính vào chi phí được trừ khi tính thuế TNDN (theo Luật 48/2024/QH15, NĐ 181/2025/NĐ-CP và Luật 67/2025/QH15, NĐ 320/2025/NĐ-CP), các khoản chi từ 5 triệu đồng trở lên phải có hóa đơn hợp pháp VÀ chứng từ thanh toán không dùng tiền mặt.',
      'Hồ sơ hiện tại chỉ có Hợp đồng dịch vụ tổ chức sự kiện và Biên bản nghiệm thu, chưa có thông tin về Hóa đơn GTGT và phương thức thanh toán thực tế.'
    ],
    narrative: 'Ngày 26/11/2026, Công ty Minh Phát ký biên bản nghiệm thu dịch vụ tổ chức hội nghị tri ân khách hàng với Công ty TNHH Sự kiện Ánh Dương, giá trị hợp đồng chưa thuế 25.000.000đ, thuế GTGT 8% là 2.000.000đ, tổng giá trị 27.000.000đ. Hồ sơ hiện tại chỉ đính kèm Hợp đồng và Biên bản nghiệm thu.',
    documents: [
      {
        type: 'contract',
        tabLabel: 'Hợp đồng & Biên bản nghiệm thu số 19/BBNT',
        docNumber: '19/BBNT-SK',
        docDate: '26/11/2026',
        partyA: 'Công ty TNHH Thương mại Minh Phát',
        partyB: 'Công ty TNHH Sự kiện Ánh Dương',
        terms: 'Tổng giá trị nghiệm thu dịch vụ hội nghị khách hàng: 25.000.000đ (chưa thuế GTGT 8%). Bên B sẽ phát hành hóa đơn điện tử sau khi đối chiếu công nợ. Hồ sơ chưa kèm hóa đơn GTGT và chưa có chứng từ thanh toán.'
      }
    ],
    expectedReading: {
      docDate: '26/11/2026',
      partner: 'Công ty TNHH Sự kiện Ánh Dương',
      subTotal: 25000000,
      vatAmount: 2000000,
      totalAmount: 27000000,
      keyClue: 'CHƯA ĐỦ DỮ KIỆN: Thiếu Hóa đơn GTGT điện tử hợp pháp (để ghi nhận khấu trừ TK 1331) và thiếu thông tin hình thức/chứng từ thanh toán không dùng tiền mặt (để kết luận điều kiện khấu trừ GTGT & chi phí được trừ TNDN cho khoản chi 27.000.000đ).'
    },
    missingInfoKeywords: ['hóa đơn', 'thanh toán', 'chuyển khoản', 'không dùng tiền mặt', 'chứng từ', 'chưa trả', 'công nợ'],
    hints: [
      'Nấc 1: Kiểm tra danh mục chứng từ hiện có: chỉ có Hợp đồng và Biên bản nghiệm thu 19/BBNT, hoàn toàn chưa có Hóa đơn GTGT và chưa rõ đã thanh toán hay chưa (tiền mặt hay chuyển khoản).',
      'Nấc 2: Với giá trị 27.000.000đ, nếu không có hóa đơn GTGT và chứng từ thanh toán không dùng tiền mặt thì không thể kết luận khấu trừ 2.000.000đ GTGT và chi phí được trừ TNDN.',
      'Nấc 3: Tích chọn "Chứng từ / Đề bài chưa đủ dữ kiện để kết luận toàn bộ" và nêu rõ các chứng từ cần bổ sung.'
    ],
    rubric: { reading: 40, entries: 20, tax: 30, misa: 10 },
    solution: {
      events: [],
      accountingExplanation:
        'CHƯA ĐỦ DỮ KIỆN ĐỂ KẾT LUẬN TOÀN BỘ: Mặc dù dịch vụ hội nghị khách hàng đã nghiệm thu ngày 26/11/2026 (có thể trích trước chi phí bán hàng 25.000.000đ nếu khóa sổ), nhưng do chưa có Hóa đơn GTGT nên chưa đủ căn cứ ghi nhận thuế GTGT đầu vào được khấu trừ TK 1331 (2.000.000đ), và chưa rõ trạng thái thanh toán (chưa trả tiền, trả tiền mặt hay chuyển khoản).',
      taxExplanation:
        'Thông tin cần bổ sung để kết luận nghĩa vụ thuế:\n1) Hóa đơn GTGT điện tử hợp pháp do Công ty TNHH Sự kiện Ánh Dương xuất.\n2) Chứng từ thanh toán không dùng tiền mặt (Giấy báo Nợ / Ủy nhiệm chi) hoặc điều khoản trả chậm hợp lệ cho khoản chi 27.000.000đ theo Luật 48/2024/QH15, NĐ 181/2025/NĐ-CP và Luật 67/2025/QH15, NĐ 320/2025/NĐ-CP.',
      sources: [
        { code: 'Luật 48/2024/QH15 & NĐ 181/2025/NĐ-CP', detail: 'Điều kiện hóa đơn và thanh toán không dùng tiền mặt để khấu trừ thuế GTGT', url: 'https://vanban.chinhphu.vn/?docid=212476&pageid=27160' },
        { code: 'Luật 67/2025/QH15 & NĐ 320/2025/NĐ-CP', detail: 'Điều kiện chi phí được trừ khi tính thuế TNDN', url: 'https://vanban.chinhphu.vn/?docid=216219&pageid=27160' }
      ],
      misaGuide: {
        module: 'Chờ bổ sung Hóa đơn & Chứng từ thanh toán',
        docType: 'Chưa hạch toán khấu trừ thuế GTGT khi chưa nhận hóa đơn',
        docDate: '26/11/2026',
        postDate: 'Chờ bổ sung',
        partner: 'Công ty TNHH Sự kiện Ánh Dương',
        warehouse: 'Không áp dụng',
        itemCode: 'Dịch vụ sự kiện',
        accounts: 'Chờ bổ sung hóa đơn & chứng từ thanh toán',
        preTax: '25.000.000 VND',
        vatRate: 'Chưa đủ căn cứ',
        vatAmount: 'Chưa đủ căn cứ',
        paymentMethod: 'Chưa xác định',
        autoGenWarning: 'Chỉ nhập hóa đơn đầu vào vào phân hệ Mua dịch vụ trên MISA AMIS sau khi đã nhận được file XML/PDF hóa đơn điện tử hợp lệ.',
        checkLedger: 'Theo dõi trên bảng đối chiếu công nợ hợp đồng.'
      }
    }
  },
  {
    id: 'CASE-12',
    code: 'TH-12',
    title: 'Thuế TNDN: Điều chỉnh chi phí phạt hành chính & Ghi nhận thuế TNDN hiện hành',
    topic: 'Thuế TNDN & Cuối kỳ',
    level: 'Nâng cao',
    verifiedStatus: 'verified',
    isIncompleteCase: false,
    date: '30/11/2026',
    recognitionDate: '30/11/2026',
    assumptions: [
      'Kỳ kế toán tạm xác định kết quả kinh doanh và chi phí thuế TNDN hiện hành đến 30/11/2026.',
      'Tổng lợi nhuận kế toán trước thuế của Công ty Minh Phát là 100.000.000đ.',
      'Trong tổng chi phí kế toán đã hạch toán đúng trong kỳ có khoản tiền phạt vi phạm hành chính về thuế/giao thông là 5.000.000đ (đã ghi Nợ TK 811).',
      'Giả định đề bài: Doanh nghiệp áp dụng thuế suất thuế TNDN phổ thông 20% theo Luật Thuế TNDN 67/2025/QH15 & NĐ 320/2025/NĐ-CP; không có thu nhập miễn thuế, không có lỗ kết chuyển, không có ưu đãi thuế hoặc khoản điều chỉnh nào khác. Chưa tạm nộp thuế TNDN trong kỳ.'
    ],
    narrative: 'Cuối kỳ kế toán ngày 30/11/2026, số liệu tổng hợp của Công ty Minh Phát cho thấy Lợi nhuận kế toán trước thuế đạt 100.000.000đ. Rà soát sổ sách phát hiện trong kỳ kế toán đã ghi nhận đúng một khoản phạt vi phạm hành chính số tiền 5.000.000đ vào chi phí khác (TK 811). Áp dụng thuế suất thuế TNDN 20% theo dữ kiện đề bài, hãy xác định thu nhập tính thuế, số thuế TNDN hiện hành phải nộp và lập bút toán ghi nhận chi phí thuế TNDN hiện hành.',
    documents: [
      {
        type: 'tax_sheet',
        tabLabel: 'Bảng tổng hợp KQKD & Tính thuế TNDN',
        docNumber: 'BT-TNDN-112026',
        docDate: '30/11/2026',
        taxpayer: 'Công ty TNHH Thương mại Minh Phát (MST: 0312345678)',
        period: 'Kỳ tính thuế tháng 11/2026',
        rows: [
          { code: 'A1', label: 'Tổng lợi nhuận kế toán trước thuế TNDN', value: 100000000 },
          { code: 'B1', label: 'Các khoản điều chỉnh tăng lợi nhuận trước thuế (Phạt VPHC ghi TK 811)', value: 5000000 },
          { code: 'B8', label: 'Các khoản điều chỉnh giảm lợi nhuận trước thuế', value: 0 },
          { code: 'C1', label: 'Thu nhập chịu thuế (= A1 + B1 - B8)', value: 105000000 },
          { code: 'C2', label: 'Thu nhập miễn thuế & Lỗ được kết chuyển', value: 0 },
          { code: 'C4', label: 'Thu nhập tính thuế TNDN', value: 105000000 },
          { code: 'C6', label: 'Thuế suất thuế TNDN áp dụng (theo dữ kiện đề)', value: '20%' },
          { code: 'C7', label: 'Thuế TNDN hiện hành phải nộp (= 105.000.000 × 20%)', value: 21000000 }
        ]
      }
    ],
    expectedReading: {
      docDate: '30/11/2026',
      partner: 'Ngân sách Nhà nước (Cơ quan Thuế)',
      subTotal: 105000000,
      vatAmount: 0,
      totalAmount: 21000000,
      keyClue: 'Khoản phạt vi phạm hành chính 5.000.000đ là chi phí kế toán hợp lệ (TK 811) nhưng KHÔNG được trừ khi tính thuế TNDN -> Điều chỉnh tăng TNTT lên 105.000.000đ -> Thuế TNDN hiện hành = 21.000.000đ (Nợ 8211 / Có 3334).'
    },
    hints: [
      'Nấc 1: Trên Bảng tính thuế BT-TNDN-112026: Lợi nhuận kế toán = 100.000.000đ, Điều chỉnh tăng phạt VPHC = 5.000.000đ -> Thu nhập tính thuế = 105.000.000đ -> Thuế TNDN hiện hành (20%) = 21.000.000đ.',
      'Nấc 2: Không sửa lại bút toán Nợ TK 811 đã ghi đúng về mặt kế toán. Chỉ điều chỉnh ngoài sổ kế toán trên tờ khai thuế để tính thuế TNDN hiện hành, làm tăng Chi phí thuế TNDN hiện hành (TK 8211) và tăng Thuế TNDN phải nộp (TK 3334) thêm 21.000.000đ.',
      'Nấc 3: Ghi Nợ TK 8211 (821): 21.000.000 / Có TK 3334: 21.000.000.'
    ],
    rubric: { reading: 20, entries: 35, tax: 35, misa: 10 },
    solution: {
      events: [
        {
          id: 'ev1',
          title: 'Ghi nhận chi phí thuế TNDN hiện hành phải nộp cuối kỳ',
          lines: [
            { account: '8211', side: 'Nợ', amount: 21000000, memo: 'Chi phí thuế TNDN hiện hành kỳ 11/2026 (105tr × 20%)' },
            { account: '3334', side: 'Có', amount: 21000000, memo: 'Thuế TNDN phải nộp Nhà nước kỳ 11/2026' }
          ]
        }
      ],
      accountingExplanation:
        '1) Phân biệt Kế toán và Thuế: Khoản phạt vi phạm hành chính 5.000.000đ là khoản chi thực tế phát sinh làm giảm lợi ích kinh tế của doanh nghiệp nên kế toán đã ghi nhận đúng vào Nợ TK 811 (Chi phí khác). Kế toán KHÔNG xóa hay điều chỉnh giảm TK 811 trên sổ sách.\n2) Khi xác định chi phí thuế TNDN hiện hành cuối kỳ theo Thông tư 99/2025/TT-BTC, kế toán ghi nhận số thuế TNDN phải nộp tính trên thu nhập tính thuế: Nợ TK 8211: 21.000.000đ / Có TK 3334: 21.000.000đ.\n3) Tách bạch thời điểm: Bút toán Nợ 8211 / Có 3334 ghi nhận nghĩa vụ chi phí thuế cuối kỳ; khi doanh nghiệp thực hiện tạm nộp/nộp tiền thuế vào NSNN mới ghi Nợ TK 3334 / Có TK 112.',
      taxExplanation:
        'Theo Luật Thuế TNDN 67/2025/QH15, Nghị định 320/2025/NĐ-CP, Nghị định 141/2026/NĐ-CP và Thông tư 20/2026/TT-BTC:\n- Các khoản tiền phạt do vi phạm hành chính (vi phạm luật giao thông, vi phạm chế độ đăng ký kinh doanh, vi phạm chế độ kế toán thống kê, vi phạm pháp luật thuế...) thuộc nhóm chi phí KHÔNG được trừ khi xác định thu nhập chịu thuế.\n- Do đó, trên Tờ khai quyết toán thuế TNDN (chỉ tiêu B4 - Các khoản chi không được trừ), doanh nghiệp điều chỉnh tăng 5.000.000đ.\n- Thu nhập tính thuế = 100.000.000 + 5.000.000 = 105.000.000đ.\n- Với mức thuế suất 20% theo dữ kiện doanh nghiệp, Thuế TNDN hiện hành = 105.000.000 × 20% = 21.000.000đ (chênh lệch vĩnh viễn làm thuế thực nộp cao hơn 20% lợi nhuận kế toán là 1.000.000đ).',
      sources: [
        { code: 'Thông tư 99/2025/TT-BTC', detail: 'Hướng dẫn hạch toán TK 8211 (Chi phí thuế TNDN hiện hành) và TK 3334', url: 'https://www.mof.gov.vn/tin-tuc-tai-chinh/tin-chinh-sach-tai-chinh/quy-dinh-moi-ve-che-do-ke-toan-doanh-nghiep' },
        { code: 'Luật 67/2025/QH15 & NĐ 320/2025/NĐ-CP & NĐ 141/2026/NĐ-CP', detail: 'Các khoản chi không được trừ (tiền phạt vi phạm hành chính) và thuế suất TNDN', url: 'https://vanban.chinhphu.vn/?docid=216219&pageid=27160' },
        { code: 'Thông tư 20/2026/TT-BTC', detail: 'Hướng dẫn thi hành một số điều về thuế TNDN', url: 'https://vanban.chinhphu.vn/?docid=217191&pageid=27160' }
      ],
      misaGuide: {
        module: 'Phân hệ Tổng hợp -> Chứng từ nghiệp vụ khác (và Phân hệ Thuế)',
        docType: 'Chứng từ nghiệp vụ khác (Hạch toán chi phí thuế TNDN hiện hành)',
        docDate: '30/11/2026',
        postDate: '30/11/2026',
        partner: 'Cơ quan Thuế quản lý',
        warehouse: 'Không áp dụng',
        itemCode: 'Thuế TNDN kỳ 11/2026',
        accounts: 'Nợ 8211 / Có 3334 (21.000.000 VND)',
        preTax: '105.000.000 VND (Thu nhập tính thuế)',
        vatRate: 'Thuế suất TNDN 20%',
        vatAmount: '21.000.000 VND',
        paymentMethod: 'Ghi nhận nghĩa vụ thuế cuối kỳ (Chưa nộp tiền)',
        autoGenWarning: 'Sau khi hạch toán Nợ 8211 / Có 3334, thực hiện bút toán kết chuyển cuối kỳ (Nợ 911 / Có 8211 và Nợ 911 / Có 421) trên phân hệ Tổng hợp để xác định Lợi nhuận sau thuế = 100.000.000 - 21.000.000 = 79.000.000đ.',
        checkLedger: 'Kiểm tra Sổ cái TK 8211 (21.000.000đ), TK 3334 (Dư Có 21.000.000đ) và Báo cáo KQHĐKD.'
      }
    }
  }
];

// ============================================================================
// 3. DỮ LIỆU HỒ SƠ NHÓM LIÊN HOÀN (6 SỰ KIỆN KHỚP SỐ LIỆU)
// ============================================================================

const GROUP_MASTER_CASE = {
  id: 'GROUP-CASE-01',
  title: 'Hồ sơ nhóm liên hoàn: Chuỗi 6 nghiệp vụ thương mại & quyết toán tháng 11/2026',
  company: {
    name: 'Công ty TNHH Thương mại An Khang',
    mst: '0318889900',
    period: 'Tháng 11/2026',
    regime: 'Thông tư 99/2025/TT-BTC | Khấu trừ GTGT | Kê khai thường xuyên | Tính giá xuất kho: Bình quân gia quyền (hoặc FIFO)',
    sharedEntities: {
      supplier: 'Công ty CP Điện máy Sao Việt (MST: 0107776655)',
      customer: 'Công ty TNHH Nội thất Hòa Bình (MST: 0306665544)',
      warehouse: 'Kho Hàng hóa tổng hợp (KHO-HH01)',
      product: 'MH-ML01 - Máy lọc không khí SmartAir A1 (Tồn đầu kỳ 01/11/2026: 0 chiếc)'
    },
    taxAssumptions: [
      'Mặt hàng MH-ML01 và dịch vụ vận chuyển đáp ứng đầy đủ điều kiện giảm thuế GTGT 8% trong tháng 11/2026 theo NQ 204/2025/QH15 & NĐ 174/2025/NĐ-CP.',
      'Số dư thuế GTGT đầu vào chưa khấu trừ đầu kỳ 01/11/2026 bằng 0.',
      'Doanh nghiệp áp dụng thuế suất thuế TNDN 20% theo Luật 67/2025/QH15 & NĐ 320/2025/NĐ-CP, không có thu nhập miễn thuế, lỗ kết chuyển hay ưu đãi thuế.'
    ]
  },
  steps: [
    {
      stepIndex: 1,
      code: 'NV-01',
      date: '05/11/2026',
      title: 'Mua chịu 50 máy lọc không khí MH-ML01 nhập kho',
      narrative: 'Ngày 05/11/2026, Công ty An Khang mua 50 chiếc Máy lọc không khí SmartAir A1 (MH-ML01) của Công ty CP Điện máy Sao Việt nhập vào KHO-HH01. Đơn giá chưa thuế 3.000.000đ/chiếc, thuế GTGT 8%, chưa thanh toán.',
      documents: [
        {
          type: 'invoice',
          tabLabel: 'Hóa đơn GTGT số 0000901',
          docNumber: '0000901',
          docDate: '05/11/2026',
          seller: 'Công ty CP Điện máy Sao Việt',
          buyer: 'Công ty TNHH Thương mại An Khang',
          paymentMethod: 'Chuyển khoản (Trả chậm)',
          items: [{ code: 'MH-ML01', name: 'Máy lọc không khí SmartAir A1', unit: 'Chiếc', qty: 50, price: 3000000, amount: 150000000 }],
          subTotal: 150000000,
          vatRate: '8%',
          vatAmount: 12000000,
          totalAmount: 162000000
        },
        {
          type: 'warehouse_in',
          tabLabel: 'Phiếu nhập kho PNK-01',
          docNumber: 'PNK-01',
          docDate: '05/11/2026',
          warehouse: 'KHO-HH01',
          partner: 'Công ty CP Điện máy Sao Việt',
          refDoc: 'Theo HĐ 0000901',
          items: [{ code: 'MH-ML01', name: 'Máy lọc không khí SmartAir A1', unit: 'Chiếc', qtyDoc: 50, qtyActual: 50, price: 3000000, amount: 150000000 }],
          totalAmount: 150000000
        }
      ],
      rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
      solution: {
        events: [
          {
            id: 'g1',
            title: 'Mua hàng nhập kho chưa thanh toán',
            lines: [
              { account: '156', side: 'Nợ', amount: 150000000, memo: 'Nhập kho 50 chiếc MH-ML01' },
              { account: '1331', side: 'Nợ', amount: 12000000, memo: 'Thuế GTGT đầu vào 8% HĐ 0000901' },
              { account: '331', side: 'Có', amount: 162000000, memo: 'Phải trả Công ty CP Điện máy Sao Việt' }
            ]
          }
        ],
        accountingExplanation: 'Ghi tăng hàng hóa Nợ TK 156: 150.000.000đ, thuế GTGT được khấu trừ Nợ TK 1331: 12.000.000đ, phải trả NCC Có TK 331: 162.000.000đ.',
        taxExplanation: 'Thuế GTGT đầu vào 12.000.000đ (8%). Cần chứng từ thanh toán không dùng tiền mặt khi trả nợ để đủ điều kiện khấu trừ.',
        misaGuide: { module: 'Mua hàng', docType: 'Chứng từ mua hàng nhập kho (Chưa thanh toán)', accounts: 'Nợ 156, Nợ 1331 / Có 331' }
      }
    },
    {
      stepIndex: 2,
      code: 'NV-02',
      date: '10/11/2026',
      title: 'Chuyển khoản thanh toán một phần nợ cho Điện máy Sao Việt',
      narrative: 'Ngày 10/11/2026, Công ty An Khang chuyển khoản thanh toán 100.000.000đ cho Công ty CP Điện máy Sao Việt theo Giấy báo Nợ GBN-02 (số nợ còn lại 62.000.000đ sẽ thanh toán trong hạn hợp đồng).',
      documents: [
        {
          type: 'bank_debit',
          tabLabel: 'Giấy báo Nợ GBN-02',
          docNumber: 'GBN-02',
          docDate: '10/11/2026',
          bankName: 'Ngân hàng BIDV',
          payer: 'Công ty TNHH Thương mại An Khang',
          beneficiary: 'Công ty CP Điện máy Sao Việt',
          content: 'Thanh toan dot 1 HD 0000901',
          amount: 100000000
        }
      ],
      rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
      solution: {
        events: [
          {
            id: 'g2',
            title: 'Chuyển khoản trả nợ nhà cung cấp',
            lines: [
              { account: '331', side: 'Nợ', amount: 100000000, memo: 'Trả nợ đợt 1 Công ty CP Điện máy Sao Việt' },
              { account: '112', side: 'Có', amount: 100000000, memo: 'Chi tiền gửi ngân hàng theo GBN-02' }
            ]
          }
        ],
        accountingExplanation: 'Giảm công nợ phải trả Nợ TK 331: 100.000.000đ, giảm tiền gửi ngân hàng Có TK 112: 100.000.000đ. Công nợ Sao Việt còn Dư Có 62.000.000đ.',
        taxExplanation: 'Chứng từ thanh toán không dùng tiền mặt hợp lệ cho phần thanh toán 100.000.000đ.',
        misaGuide: { module: 'Ngân hàng', docType: 'Chi tiền gửi (Trả tiền nhà cung cấp)', accounts: 'Nợ 331 / Có 1121' }
      }
    },
    {
      stepIndex: 3,
      code: 'NV-03',
      date: '14/11/2026',
      title: 'Bán chịu 30 máy lọc không khí MH-ML01 kèm xuất kho',
      narrative: 'Ngày 14/11/2026, Công ty An Khang xuất kho bán chịu 30 chiếc MH-ML01 cho Công ty TNHH Nội thất Hòa Bình, giá bán chưa thuế 4.500.000đ/chiếc, thuế GTGT 8%. Giá vốn xuất kho 3.000.000đ/chiếc. Tồn kho sau giao dịch còn 20 chiếc (60.000.000đ).',
      documents: [
        {
          type: 'invoice',
          tabLabel: 'Hóa đơn GTGT số 0000051',
          docNumber: '0000051',
          docDate: '14/11/2026',
          seller: 'Công ty TNHH Thương mại An Khang',
          buyer: 'Công ty TNHH Nội thất Hòa Bình',
          paymentMethod: 'Chuyển khoản',
          items: [{ code: 'MH-ML01', name: 'Máy lọc không khí SmartAir A1', unit: 'Chiếc', qty: 30, price: 4500000, amount: 135000000 }],
          subTotal: 135000000,
          vatRate: '8%',
          vatAmount: 10800000,
          totalAmount: 145800000
        },
        {
          type: 'warehouse_out',
          tabLabel: 'Phiếu xuất kho PXK-03',
          docNumber: 'PXK-03',
          docDate: '14/11/2026',
          warehouse: 'KHO-HH01',
          partner: 'Công ty TNHH Nội thất Hòa Bình',
          refDoc: 'Xuất bán theo HĐ 0000051',
          items: [{ code: 'MH-ML01', name: 'Máy lọc không khí SmartAir A1', unit: 'Chiếc', qty: 30, costPrice: 3000000, costAmount: 90000000 }],
          totalAmount: 90000000
        }
      ],
      rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
      solution: {
        events: [
          {
            id: 'g3a',
            title: 'Ghi nhận doanh thu bán hàng',
            lines: [
              { account: '131', side: 'Nợ', amount: 145800000, memo: 'Phải thu Công ty TNHH Nội thất Hòa Bình' },
              { account: '511', side: 'Có', amount: 135000000, memo: 'Doanh thu bán 30 chiếc MH-ML01' },
              { account: '33311', side: 'Có', amount: 10800000, memo: 'Thuế GTGT đầu ra 8% HĐ 0000051' }
            ]
          },
          {
            id: 'g3b',
            title: 'Ghi nhận giá vốn hàng xuất kho',
            lines: [
              { account: '632', side: 'Nợ', amount: 90000000, memo: 'Giá vốn 30 chiếc MH-ML01' },
              { account: '156', side: 'Có', amount: 90000000, memo: 'Xuất kho 30 chiếc MH-ML01' }
            ]
          }
        ],
        accountingExplanation: 'Ghi nhận doanh thu 135tr, thuế GTGT đầu ra 10,8tr, phải thu KH 145,8tr; đồng thời ghi nhận giá vốn 90tr (tồn kho còn 20 chiếc = 60tr).',
        taxExplanation: 'Thuế GTGT đầu ra kỳ tháng 11 phát sinh 10.800.000đ.',
        misaGuide: { module: 'Bán hàng', docType: 'Chứng từ bán hàng kiêm phiếu xuất kho', accounts: 'Nợ 131 / Có 511, 33311 & Nợ 632 / Có 156' }
      }
    },
    {
      stepIndex: 4,
      code: 'NV-04',
      date: '20/11/2026',
      title: 'Nhận tiền thanh toán từ Công ty Nội thất Hòa Bình',
      narrative: 'Ngày 20/11/2026, Ngân hàng báo Có số tiền 145.800.000đ do Công ty TNHH Nội thất Hòa Bình thanh toán toàn bộ Hóa đơn 0000051.',
      documents: [
        {
          type: 'bank_credit',
          tabLabel: 'Giấy báo Có GBC-04',
          docNumber: 'GBC-04',
          docDate: '20/11/2026',
          bankName: 'Ngân hàng BIDV',
          payer: 'Công ty TNHH Nội thất Hòa Bình',
          beneficiary: 'Công ty TNHH Thương mại An Khang',
          content: 'Thanh toan toan bo HD 0000051',
          amount: 145800000
        }
      ],
      rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
      solution: {
        events: [
          {
            id: 'g4',
            title: 'Thu tiền khách hàng chuyển khoản',
            lines: [
              { account: '112', side: 'Nợ', amount: 145800000, memo: 'Nhận tiền từ Nội thất Hòa Bình theo GBC-04' },
              { account: '131', side: 'Có', amount: 145800000, memo: 'Tất toán công nợ HĐ 0000051' }
            ]
          }
        ],
        accountingExplanation: 'Tăng tiền gửi ngân hàng Nợ TK 112: 145.800.000đ, giảm phải thu khách hàng Có TK 131: 145.800.000đ. Công nợ Hòa Bình bằng 0.',
        taxExplanation: 'Không phát sinh thuế mới tại bước thu nợ.',
        misaGuide: { module: 'Ngân hàng', docType: 'Thu tiền gửi (Thu tiền khách hàng)', accounts: 'Nợ 1121 / Có 131' }
      }
    },
    {
      stepIndex: 5,
      code: 'NV-05',
      date: '25/11/2026',
      title: 'Chi phí vận chuyển bán hàng và khoản phạt vi phạm hành chính',
      narrative: 'Ngày 25/11/2026, Công ty An Khang nhận hóa đơn dịch vụ vận chuyển hàng đi bán chưa thuế 5.000.000đ, thuế GTGT 8% (400.000đ), tổng 5.400.000đ đã chuyển khoản thanh toán; đồng thời nhận Quyết định xử phạt vi phạm hành chính 2.000.000đ đã nộp bằng tiền gửi ngân hàng.',
      documents: [
        {
          type: 'invoice',
          tabLabel: 'Hóa đơn GTGT vận chuyển số 0002105',
          docNumber: '0002105',
          docDate: '25/11/2026',
          seller: 'Công ty Vận tải Logistics Xanh',
          buyer: 'Công ty TNHH Thương mại An Khang',
          paymentMethod: 'Chuyển khoản',
          items: [{ code: 'DV-VC', name: 'Cước vận chuyển giao hàng bán tháng 11', unit: 'Chuyến', qty: 1, price: 5000000, amount: 5000000 }],
          subTotal: 5000000,
          vatRate: '8%',
          vatAmount: 400000,
          totalAmount: 5400000
        },
        {
          type: 'bank_debit',
          tabLabel: 'Giấy báo Nợ nộp phạt GBN-05',
          docNumber: 'GBN-05',
          docDate: '25/11/2026',
          bankName: 'Ngân hàng BIDV',
          payer: 'Công ty TNHH Thương mại An Khang',
          beneficiary: 'Kho bạc Nhà nước',
          content: 'Nop tien phat vi pham hanh chinh theo QD 12/QD-XPVPHC',
          amount: 2000000
        }
      ],
      rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
      solution: {
        events: [
          {
            id: 'g5a',
            title: 'Ghi nhận chi phí vận chuyển bán hàng',
            lines: [
              { account: '641', side: 'Nợ', amount: 5000000, memo: 'Chi phí vận chuyển hàng bán' },
              { account: '1331', side: 'Nợ', amount: 400000, memo: 'Thuế GTGT đầu vào 8% dịch vụ vận chuyển' },
              { account: '112', side: 'Có', amount: 5400000, memo: 'Chuyển khoản thanh toán cước vận chuyển' }
            ]
          },
          {
            id: 'g5b',
            title: 'Ghi nhận khoản phạt vi phạm hành chính',
            lines: [
              { account: '811', side: 'Nợ', amount: 2000000, memo: 'Tiền phạt vi phạm hành chính' },
              { account: '112', side: 'Có', amount: 2000000, memo: 'Nộp phạt qua ngân hàng theo GBN-05' }
            ]
          }
        ],
        accountingExplanation: 'Chi phí vận chuyển ghi Nợ 641 (5tr), Nợ 1331 (400k) / Có 112 (5,4tr). Tiền phạt vi phạm hành chính ghi Nợ 811 / Có 112 (2tr).',
        taxExplanation: 'Thuế GTGT đầu vào tăng thêm 400.000đ. Khoản phạt VPHC 2.000.000đ là chi phí KHÔNG được trừ khi tính thuế TNDN cuối kỳ.',
        misaGuide: { module: 'Mua hàng & Ngân hàng', docType: 'Chứng từ mua dịch vụ & Chi tiền gửi', accounts: 'Nợ 641, 1331 / Có 112 & Nợ 811 / Có 112' }
      }
    },
    {
      stepIndex: 6,
      code: 'NV-06',
      date: '30/11/2026',
      title: 'Đối chiếu thuế GTGT & Xác định thuế TNDN hiện hành tháng 11/2026',
      narrative: 'Cuối tháng 11/2026, tổng hợp toàn bộ 5 nghiệp vụ trên: Doanh thu = 135.000.000đ, Giá vốn = 90.000.000đ, Chi phí bán hàng = 5.000.000đ, Chi phí khác (phạt VPHC) = 2.000.000đ -> Lợi nhuận kế toán trước thuế = 38.000.000đ. Tổng thuế GTGT đầu vào = 12.400.000đ, Tổng thuế GTGT đầu ra = 10.800.000đ. Hãy lập bút toán khấu trừ thuế GTGT cuối kỳ và ghi nhận chi phí thuế TNDN hiện hành (thuế suất 20%).',
      documents: [
        {
          type: 'tax_sheet',
          tabLabel: 'Bảng tổng hợp Thuế GTGT & TNDN tháng 11/2026',
          docNumber: 'TH-THUE-112026',
          docDate: '30/11/2026',
          taxpayer: 'Công ty TNHH Thương mại An Khang',
          period: 'Tháng 11/2026',
          rows: [
            { code: 'GTGT-1', label: 'Tổng thuế GTGT đầu vào được khấu trừ trong kỳ (12.000.000 + 400.000)', value: 12400000 },
            { code: 'GTGT-2', label: 'Tổng thuế GTGT đầu ra phát sinh trong kỳ', value: 10800000 },
            { code: 'GTGT-3', label: 'Số thuế GTGT được khấu trừ trong kỳ (= min(12,4tr; 10,8tr))', value: 10800000 },
            { code: 'GTGT-4', label: 'Thuế GTGT còn được khấu trừ chuyển kỳ sau', value: 1600000 },
            { code: 'TNDN-1', label: 'Lợi nhuận kế toán trước thuế (135tr - 90tr - 5tr - 2tr)', value: 38000000 },
            { code: 'TNDN-2', label: 'Điều chỉnh tăng chi phí không được trừ (Phạt VPHC)', value: 2000000 },
            { code: 'TNDN-3', label: 'Thu nhập tính thuế TNDN', value: 40000000 },
            { code: 'TNDN-4', label: 'Thuế TNDN hiện hành phải nộp (40.000.000 × 20%)', value: 8000000 }
          ]
        }
      ],
      rubric: { reading: 20, entries: 40, tax: 30, misa: 10 },
      solution: {
        events: [
          {
            id: 'g6a',
            title: 'Khấu trừ thuế GTGT đầu vào với đầu ra cuối tháng 11/2026',
            lines: [
              { account: '33311', side: 'Nợ', amount: 10800000, memo: 'Khấu trừ thuế GTGT đầu ra tháng 11/2026' },
              { account: '1331', side: 'Có', amount: 10800000, memo: 'Kết chuyển thuế GTGT đầu vào được khấu trừ' }
            ]
          },
          {
            id: 'g6b',
            title: 'Ghi nhận chi phí thuế TNDN hiện hành tháng 11/2026',
            lines: [
              { account: '8211', side: 'Nợ', amount: 8000000, memo: 'Chi phí thuế TNDN hiện hành (40tr × 20%)' },
              { account: '3334', side: 'Có', amount: 8000000, memo: 'Thuế TNDN phải nộp kỳ 11/2026' }
            ]
          }
        ],
        accountingExplanation: '1) Khấu trừ thuế GTGT: Nợ TK 33311 / Có TK 1331: 10.800.000đ (còn dư Nợ TK 1331: 1.600.000đ chuyển kỳ sau).\n2) Chi phí thuế TNDN hiện hành: LNKT 38.000.000đ + Phạt VPHC 2.000.000đ = TNTT 40.000.000đ -> Thuế TNDN 20% = 8.000.000đ (Nợ TK 8211 / Có TK 3334).',
        taxExplanation: 'Khớp toàn bộ chuỗi: Tồn kho cuối kỳ = 20 chiếc (60.000.000đ), Phải trả Sao Việt = 62.000.000đ, Phải thu Hòa Bình = 0, Thuế GTGT chuyển kỳ sau = 1.600.000đ, Thuế TNDN phải nộp = 8.000.000đ.',
        misaGuide: { module: 'Thuế & Tổng hợp', docType: 'Khấu trừ thuế GTGT & Chứng từ nghiệp vụ khác', accounts: 'Nợ 33311 / Có 1331 & Nợ 8211 / Có 3334' }
      }
    }
  ]
};

// ============================================================================
// 4. HÀM TIỆN ÍCH XỬ LÝ TIỀN TỆ, ĐỊNH DẠNG & BỘ CHẤM ĐIỂM THÔNG MINH
// ============================================================================

/**
 * Chuyển đổi chuỗi số tiền người dùng nhập (VD: "10.000.000" hoặc "10000000") sang số nguyên VND.
 * Trả về { valid: boolean, value: number, error: string }
 */
function parseVndAmount(raw) {
  if (raw === '' || raw === null || raw === undefined) {
    return { valid: true, value: 0, error: '' };
  }
  const str = String(raw).trim();
  // Kiểm tra chứa ký tự lạ (chữ cái, dấu âm, ký tự đặc biệt ngoài dấu chấm phân cách nghìn)
  if (/[^0-9.]/.test(str)) {
    return {
      valid: false,
      value: 0,
      error: 'Chỉ được nhập số nguyên dương VND (VD: 10000000 hoặc 10.000.000).'
    };
  }
  // Kiểm tra nếu có dấu chấm thì phải đúng quy tắc phân cách hàng nghìn hoặc loại bỏ dấu chấm
  if (str.includes('.')) {
    const parts = str.split('.');
    if (parts[0] === '' || parts.slice(1).some((p) => p.length !== 3)) {
      return {
        valid: false,
        value: 0,
        error: 'Định dạng phân cách hàng nghìn không hợp lệ (VD đúng: 10.000.000 hoặc 10000000).'
      };
    }
  }
  const digitsOnly = str.replace(/\./g, '');
  const num = Number(digitsOnly);
  if (!Number.isSafeInteger(num) || num < 0) {
    return {
      valid: false,
      value: 0,
      error: 'Số tiền vượt quá giới hạn hoặc không hợp lệ.'
    };
  }
  return { valid: true, value: num, error: '' };
}

function formatVnd(num) {
  if (typeof num !== 'number' || Number.isNaN(num)) return '0';
  return num.toLocaleString('vi-VN');
}

function normalizeAccountCode(code) {
  return String(code || '').trim();
}

function isAccountMatch(studentCode, expectedCode) {
  const s = normalizeAccountCode(studentCode);
  const e = normalizeAccountCode(expectedCode);
  if (!s || !e) return false;
  if (s === e) return true;
  const eqList = ACCOUNT_EQUIVALENTS[e] || [];
  return eqList.includes(s);
}

/**
 * Chuẩn hóa các dòng trong 1 sự kiện bằng cách gộp các dòng cùng Tài khoản & cùng Bên (Nợ/Có)
 * để hỗ trợ sinh viên tách hoặc gộp dòng tương đương.
 */
function aggregateEventLines(lines) {
  const map = new Map();
  for (const line of lines) {
    const acc = normalizeAccountCode(line.account);
    const side = line.side;
    const parsed = parseVndAmount(line.amountRaw ?? line.amount);
    const amt = parsed.valid ? parsed.value : 0;
    if (!acc && amt === 0) continue;
    const key = `${acc}__${side}`;
    map.set(key, (map.get(key) || 0) + amt);
  }
  const res = [];
  for (const [key, amount] of map.entries()) {
    const [account, side] = key.split('__');
    res.push({ account, side, amount });
  }
  return res;
}

/**
 * Bộ chấm điểm thông minh (Auto-Grader Engine)
 */
function evaluateSubmission(caseData, studentWork) {
  const rubric = caseData.rubric || { reading: 25, entries: 45, tax: 20, misa: 10 };
  const errors = [];
  const highlights = [];
  const errorTags = [];

  // 1. Kiểm tra tính hợp lệ dữ liệu tiền tệ
  let hasInvalidAmount = false;
  for (const ev of studentWork.events || []) {
    for (const line of ev.lines || []) {
      const check = parseVndAmount(line.amountRaw ?? line.amount);
      if (!check.valid) {
        hasInvalidAmount = true;
        errors.push(`Lỗi định dạng số tiền tại sự kiện "${ev.title}": ${check.error}`);
        errorTags.push('Sai định dạng tiền');
      }
    }
  }

  // 2. Trường hợp đề cố ý thiếu dữ kiện
  if (caseData.isIncompleteCase) {
    let readingScore = 0;
    let entriesScore = 0;
    let taxScore = 0;
    let misaScore = 0;

    if (studentWork.isIncompleteChecked) {
      readingScore += Math.round(rubric.reading * 0.6);
      highlights.push('Đã nhận diện chính xác hồ sơ/chứng từ chưa đủ dữ kiện để kết luận.');
    } else {
      errors.push('Đề bài cố ý thiếu dữ kiện quan trọng để kết luận thuế/kế toán. Bạn cần tích chọn "Chứng từ / Đề bài chưa đủ dữ kiện để kết luận toàn bộ".');
      errorTags.push('Chưa phát hiện thiếu dữ kiện');
    }

    const missingText = `${studentWork.missingInfoText || ''} ${studentWork.analysisExplanation || ''} ${studentWork.taxExplanation || ''}`.toLowerCase();
    const keywords = caseData.missingInfoKeywords || [];
    const matchedKw = keywords.filter((kw) => missingText.includes(kw.toLowerCase()));
    if (matchedKw.length >= 2) {
      readingScore += Math.round(rubric.reading * 0.4);
      taxScore += rubric.tax;
      highlights.push(`Đã chỉ ra đúng các thông tin pháp lý/chứng từ còn thiếu (${matchedKw.slice(0, 3).join(', ')}).`);
    } else if (missingText.trim().length > 15) {
      readingScore += Math.round(rubric.reading * 0.2);
      taxScore += Math.round(rubric.tax * 0.5);
      errors.push('Phần giải trình thông tin còn thiếu chưa nêu đủ căn cứ hóa đơn/chi tiết hàng hóa hoặc chứng từ thanh toán không dùng tiền mặt.');
    } else {
      errors.push('Bạn chưa ghi rõ thông tin nào còn thiếu trên chứng từ để yêu cầu bổ sung.');
    }

    // Kiểm tra xem sinh viên có cố tình hạch toán phần chưa đủ căn cứ không
    const nonEmptyLines = (studentWork.events || []).flatMap((e) => e.lines || []).filter((l) => l.account || (parseVndAmount(l.amountRaw ?? l.amount).value > 0));
    if (nonEmptyLines.length === 0 && studentWork.isIncompleteChecked) {
      entriesScore = rubric.entries;
      misaScore = rubric.misa;
      highlights.push('Tuân thủ nguyên tắc thận trọng: Không suy đoán bút toán hoặc khấu trừ thuế khi chưa đủ chứng từ.');
    } else if (nonEmptyLines.length > 0) {
      entriesScore = Math.round(rubric.entries * 0.3);
      misaScore = Math.round(rubric.misa * 0.5);
      errors.push('Cảnh báo: Không nên hạch toán chính thức vào tài khoản thuế khấu trừ/chi phí khi chứng từ chưa đủ căn cứ xác minh.');
      errorTags.push('Hạch toán khi thiếu căn cứ');
    }

    const totalScore = Math.min(100, readingScore + entriesScore + taxScore + misaScore);
    return {
      totalScore,
      breakdown: { reading: readingScore, entries: entriesScore, tax: taxScore, misa: misaScore },
      errors,
      highlights,
      errorTags: [...new Set(errorTags)],
      statusLabel: caseData.verifiedStatus === 'needs_review' ? 'Đã chấm phần có căn cứ — Chờ giảng viên xác minh rubric' : 'Hoàn thành tự động'
    };
  }

  // 3. Chấm Bước A: Đọc chứng từ
  let readingScore = 0;
  const expRead = caseData.expectedReading;
  if (expRead) {
    const rSub = parseVndAmount(studentWork.readSubTotal).value;
    const rVat = parseVndAmount(studentWork.readVatAmount).value;
    const rTot = parseVndAmount(studentWork.readTotalAmount).value;
    let rChecks = 0;
    if (rSub === expRead.subTotal) rChecks++;
    else errors.push(`Đọc sai số tiền chưa thuế / giá trị gốc (Bạn nhập: ${formatVnd(rSub)}, Chứng từ: ${formatVnd(expRead.subTotal)}).`);

    if (rVat === expRead.vatAmount) rChecks++;
    else errors.push(`Đọc sai tiền thuế GTGT trên chứng từ (Bạn nhập: ${formatVnd(rVat)}, Chứng từ: ${formatVnd(expRead.vatAmount)}).`);

    if (rTot === expRead.totalAmount) rChecks++;
    else errors.push(`Đọc sai tổng thanh toán / giá trị nghiệp vụ (Bạn nhập: ${formatVnd(rTot)}, Chứng từ: ${formatVnd(expRead.totalAmount)}).`);

    if ((studentWork.readDocDate || '').trim() === expRead.docDate) rChecks++;
    else errors.push(`Ngày chứng từ chưa khớp (Chứng từ ghi ngày ${expRead.docDate}).`);

    readingScore = Math.round((rChecks / 4) * rubric.reading);
    if (rChecks === 4) highlights.push('Đọc chính xác toàn bộ chỉ tiêu số học và ngày tháng trên chứng từ.');
  } else {
    readingScore = rubric.reading;
  }

  // 4. Chấm Bước C: Lập bút toán theo từng sự kiện
  const expectedEvents = caseData.solution?.events || [];
  const studentEvents = studentWork.events || [];
  let entriesScore = 0;

  if (expectedEvents.length > 0 && !hasInvalidAmount) {
    // Kiểm tra cân đối Nợ = Có trong từng sự kiện của sinh viên
    studentEvents.forEach((ev, idx) => {
      let sumDebit = 0;
      let sumCredit = 0;
      for (const l of ev.lines || []) {
        const val = parseVndAmount(l.amountRaw ?? l.amount).value;
        if (l.side === 'Nợ') sumDebit += val;
        if (l.side === 'Có') sumCredit += val;
      }
      if (sumDebit !== sumCredit) {
        errors.push(`Sự kiện ${idx + 1} ("${ev.title || 'Chưa đặt tên'}") bị mất cân đối: Tổng Nợ (${formatVnd(sumDebit)}) ≠ Tổng Có (${formatVnd(sumCredit)}).`);
        errorTags.push('Mất cân đối Nợ/Có');
      }
    });

    // Kiểm tra thiếu sự kiện (VD: Bán hàng bỏ sót giá vốn)
    if (studentEvents.length < expectedEvents.length) {
      const has632 = studentEvents.some((ev) => (ev.lines || []).some((l) => normalizeAccountCode(l.account).startsWith('632')));
      const expHas632 = expectedEvents.some((ev) => (ev.lines || []).some((l) => normalizeAccountCode(l.account).startsWith('632')));
      if (expHas632 && !has632) {
        errors.push('Bỏ sót bút toán ghi nhận giá vốn hàng bán (Nợ TK 632 / Có TK 156) khi xuất kho bán hàng.');
        errorTags.push('Bỏ sót giá vốn');
      } else {
        errors.push(`Thiếu nhóm bút toán sự kiện: Nghiệp vụ này gồm ${expectedEvents.length} sự kiện hạch toán độc lập, bạn mới lập ${studentEvents.length} sự kiện.`);
        errorTags.push('Thiếu sự kiện hạch toán');
      }
    }

    // So khớp từng sự kiện chuẩn với các sự kiện sinh viên lập (không phụ thuộc thứ tự sự kiện hay thứ tự dòng)
    const usedStudentIdx = new Set();
    let totalMatchedLines = 0;
    const totalExpectedLines = expectedEvents.reduce((acc, ev) => acc + aggregateEventLines(ev.lines).length, 0);

    expectedEvents.forEach((expEv) => {
      const expAgg = aggregateEventLines(expEv.lines);
      let bestMatchIdx = -1;
      let bestMatchScore = -1;
      let bestDiagnostics = [];

      studentEvents.forEach((stEv, sIdx) => {
        if (usedStudentIdx.has(sIdx)) return;
        const stAgg = aggregateEventLines(stEv.lines);
        let localMatched = 0;
        const localDiags = [];

        expAgg.forEach((eLine) => {
          // Tìm dòng khớp hoàn toàn (Tài khoản + Bên + Số tiền)
          const exact = stAgg.find(
            (sLine) => isAccountMatch(sLine.account, eLine.account) && sLine.side === eLine.side && sLine.amount === eLine.amount
          );
          if (exact) {
            localMatched += 1;
            return;
          }

          // Chẩn đoán lỗi cụ thể
          const reversedSide = stAgg.find(
            (sLine) => isAccountMatch(sLine.account, eLine.account) && sLine.side !== eLine.side && sLine.amount === eLine.amount
          );
          if (reversedSide) {
            localDiags.push(`Đảo ngược bên Nợ/Có của TK ${eLine.account}: Đúng phải là ghi ${eLine.side} ${formatVnd(eLine.amount)}.`);
            errorTags.push('Đảo Nợ/Có');
            return;
          }

          const wrongAmount = stAgg.find(
            (sLine) => isAccountMatch(sLine.account, eLine.account) && sLine.side === eLine.side && sLine.amount !== eLine.amount
          );
          if (wrongAmount) {
            localDiags.push(`Sai số tiền tại TK ${eLine.account} (Bên ${eLine.side}): Bạn nhập ${formatVnd(wrongAmount.amount)}, đúng là ${formatVnd(eLine.amount)}.`);
            errorTags.push('Sai số tiền');
            return;
          }

          const wrongAccount = stAgg.find(
            (sLine) => !isAccountMatch(sLine.account, eLine.account) && sLine.side === eLine.side && sLine.amount === eLine.amount
          );
          if (wrongAccount) {
            // Kiểm tra lỗi kinh điển: ghi nhận lại công nợ khi thanh toán
            if ((eLine.account === '331' || eLine.account === '131') && ['156', '641', '511'].includes(wrongAccount.account)) {
              localDiags.push(`Ghi nhận lại công nợ/doanh thu khi thanh toán (Dùng TK ${wrongAccount.account} thay vì tất toán công nợ TK ${eLine.account}).`);
              errorTags.push('Ghi nhận lại công nợ');
            } else {
              localDiags.push(`Chọn sai tài khoản ở bên ${eLine.side} cho số tiền ${formatVnd(eLine.amount)}: Bạn chọn TK ${wrongAccount.account || '(trống)'}, đúng là TK ${eLine.account}.`);
              errorTags.push('Chọn sai tài khoản');
            }
            return;
          }

          localDiags.push(`Thiếu hoặc sai định khoản: ${eLine.side} TK ${eLine.account} số tiền ${formatVnd(eLine.amount)}.`);
          errorTags.push('Chọn sai tài khoản');
        });

        // Kiểm tra dòng thừa bên phía sinh viên (VD: tổng cân nhưng thêm dòng thừa)
        if (stAgg.length > expAgg.length && localMatched === expAgg.length) {
          localDiags.push(`Sự kiện "${stEv.title}" có dư dòng định khoản không cần thiết dù tổng Nợ = Có.`);
          errorTags.push('Dư dòng định khoản');
        }

        if (localMatched > bestMatchScore) {
          bestMatchScore = localMatched;
          bestMatchIdx = sIdx;
          bestDiagnostics = localDiags;
        }
      });

      if (bestMatchIdx !== -1) {
        usedStudentIdx.add(bestMatchIdx);
        totalMatchedLines += bestMatchScore;
        errors.push(...bestDiagnostics);
      }
    });

    if (totalExpectedLines > 0) {
      entriesScore = Math.round((totalMatchedLines / totalExpectedLines) * rubric.entries);
    }
    if (totalMatchedLines === totalExpectedLines && errors.filter((e) => !e.startsWith('Đọc sai') && !e.startsWith('Ngày')).length === 0) {
      highlights.push('Định khoản chính xác 100% tài khoản, bên Nợ/Có và số tiền theo Thông tư 99/2025/TT-BTC.');
    }
  }

  // 5. Chấm Bước B & D: Giải thích kế toán, xử lý thuế & đối chiếu MISA
  const analysisLen = (studentWork.analysisExplanation || '').trim().length;
  const taxLen = (studentWork.taxExplanation || '').trim().length;
  const taxScore = taxLen >= 20 ? rubric.tax : taxLen > 0 ? Math.round(rubric.tax * 0.5) : 0;
  if (taxScore < rubric.tax) {
    errors.push('Phần giải trình xử lý thuế GTGT/TNDN còn sơ sài hoặc bỏ trống (cần giải thích rõ thuế suất, căn cứ khấu trừ/chi phí được trừ).');
  }
  const misaScore = analysisLen >= 15 ? rubric.misa : analysisLen > 0 ? Math.round(rubric.misa * 0.5) : 0;
  if (misaScore < rubric.misa) {
    errors.push('Cần bổ sung giải thích ngắn tại Bước B ("Chứng từ cho biết điều gì, vì sao ghi Nợ/Có TK này?").');
  }

  const totalScore = Math.min(100, readingScore + entriesScore + taxScore + misaScore);
  return {
    totalScore,
    breakdown: { reading: readingScore, entries: entriesScore, tax: taxScore, misa: misaScore },
    errors: [...new Set(errors)],
    highlights: [...new Set(highlights)],
    errorTags: [...new Set(errorTags)],
    statusLabel:
      caseData.verifiedStatus === 'needs_review'
        ? 'Chờ giảng viên xác minh (Căn cứ thuế 2026 cần đối chiếu thêm)'
        : 'Đã đối chiếu chuẩn Thông tư 99/2025/TT-BTC'
  };
}

// ============================================================================
// 4B. CỔNG XÁC THỰC SINH VIÊN & KẾT NỐI GEMINI API CÁ NHÂN (BYOK GATE)
// ============================================================================

async function testStudentGeminiKey(apiKey) {
  const cleanKey = String(apiKey || '').trim();
  if (!cleanKey) {
    return { ok: false, message: 'Vui lòng nhập khóa Gemini API Key cá nhân.' };
  }
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(cleanKey)}`;
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: 'Trả lời ngắn gọn 1 từ: OK' }] }],
        generationConfig: { maxOutputTokens: 10 }
      })
    });
    const data = await res.json();
    if (!res.ok) {
      const errMsg = data?.error?.message || `Lỗi HTTP ${res.status}`;
      return { ok: false, message: `API Key không hợp lệ hoặc hết hạn mức: ${errMsg}` };
    }
    return { ok: true, message: 'Kết nối thành công! Đã xác thực khóa Gemini API cá nhân của sinh viên.' };
  } catch (err) {
    return { ok: false, message: `Không thể kết nối tới máy chủ Google Gemini: ${err.message}` };
  }
}

function StudentAuthGate({
  firebaseUser,
  onGoogleLogin,
  studentProfile,
  onCompleteGate
}) {
  const [fullName, setFullName] = useState(studentProfile?.fullName || firebaseUser?.displayName || '');
  const [studentId, setStudentId] = useState(studentProfile?.studentId || '');
  const [className, setClassName] = useState(studentProfile?.className || '');
  const [apiKey, setApiKey] = useState(studentProfile?.apiKey || '');
  const [storageMode, setStorageMode] = useState('session'); // 'session' | 'local'
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (firebaseUser?.displayName && !fullName) {
      setFullName(firebaseUser.displayName);
    }
  }, [firebaseUser, fullName]);

  const handleVerifyKey = async () => {
    setTesting(true);
    setTestResult(null);
    const res = await testStudentGeminiKey(apiKey);
    setTestResult(res);
    setTesting(false);
  };

  const handleEnterWithKey = (e) => {
    e.preventDefault();
    if (!fullName.trim() || !studentId.trim()) {
      setFormError('Vui lòng nhập đầy đủ Họ tên và Mã sinh viên để định danh bài làm.');
      return;
    }
    if (!apiKey.trim()) {
      setFormError('Vui lòng dán Gemini API Key cá nhân hoặc chọn "Chế độ thực hành ngoại tuyến" bên dưới.');
      return;
    }
    setFormError('');
    onCompleteGate({
      fullName: fullName.trim(),
      studentId: studentId.trim(),
      className: className.trim(),
      email: firebaseUser?.email || '',
      apiKey: apiKey.trim(),
      aiEnabled: true,
      storageMode
    });
  };

  const handleEnterOffline = () => {
    if (!fullName.trim() || !studentId.trim()) {
      setFormError('Vui lòng nhập Họ tên và Mã sinh viên trước khi vào phòng thực hành.');
      return;
    }
    setFormError('');
    onCompleteGate({
      fullName: fullName.trim(),
      studentId: studentId.trim(),
      className: className.trim(),
      email: firebaseUser?.email || '',
      apiKey: '',
      aiEnabled: false,
      storageMode
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-900 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-800">
        {/* Cột trái: Hướng dẫn 3 bước lấy Gemini API Key cá nhân */}
        <div className="lg:col-span-5 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white p-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-400 text-slate-950 font-black flex items-center justify-center text-lg">
                ĐK
              </div>
              <div>
                <h1 className="text-lg font-extrabold tracking-tight">Xưởng định khoản</h1>
                <p className="text-[11px] text-emerald-300 font-semibold">Thông tư 99/2025/TT-BTC • MISA AMIS</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-white/10 border border-white/15 text-xs space-y-1.5">
              <div className="font-bold text-amber-300 flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" /> Cơ chế BYOK (Bring Your Own Key)
              </div>
              <p className="text-slate-200 leading-relaxed">
                Để không ảnh hưởng tới hạn mức token chung của giảng viên khi cả lớp cùng thực hành, mỗi sinh viên sử dụng <strong>tài khoản Google/Gemini cá nhân</strong> của mình. Khóa API chỉ lưu trên trình duyệt của bạn và gọi trực tiếp tới Google Gemini.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="font-bold text-emerald-300 uppercase tracking-wider text-[11px]">
                Hướng dẫn 3 bước lấy API Key miễn phí:
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center shrink-0 mt-0.5">1</span>
                <p className="text-slate-200">
                  Đăng nhập tài khoản Google của bạn và truy cập{' '}
                  <a
                    href="https://aistudio.google.com/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-300 underline font-semibold inline-flex items-center gap-0.5"
                  >
                    aistudio.google.com/apikey <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center shrink-0 mt-0.5">2</span>
                <p className="text-slate-200">
                  Nhấn nút <strong>"Create API key"</strong> (Tạo khóa API mới) và sao chép chuỗi ký tự bắt đầu bằng <code className="bg-black/40 px-1.5 py-0.5 rounded text-emerald-300">AIza...</code>
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500 text-slate-950 font-bold flex items-center justify-center shrink-0 mt-0.5">3</span>
                <p className="text-slate-200">
                  Dán vào ô bên phải, bấm <strong>"Kiểm tra kết nối"</strong> và vào làm bài. Khi dùng máy phòng thực hành, nhớ bấm <strong>"Xóa Key / Đăng xuất"</strong> sau buổi học.
                </p>
              </div>
            </div>
          </div>

          <div className="text-[11px] text-slate-400 border-t border-white/10 pt-3">
            Chưa tạo được API Key? Bạn vẫn có thể chọn <strong>Chế độ thực hành ngoại tuyến</strong> để làm toàn bộ 12 tình huống & hồ sơ nhóm.
          </div>
        </div>

        {/* Cột phải: Form đăng nhập Google & nhập Gemini API Key cá nhân */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-xl font-extrabold text-slate-900">Cổng xác thực Sinh viên & Kết nối Gemini</h2>
            <p className="text-xs text-slate-500 mt-1">
              Đăng nhập tài khoản Google (để đồng bộ tiến độ) và kết nối khóa Gemini API cá nhân.
            </p>
          </div>

          {/* Nút đăng nhập Google qua Firebase */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
            {firebaseUser && !firebaseUser.isAnonymous ? (
              <div className="flex items-center gap-2 text-xs">
                <UserCheck className="w-4 h-4 text-emerald-600" />
                <span>
                  Đã đăng nhập Google: <strong className="text-slate-900">{firebaseUser.email || firebaseUser.displayName}</strong>
                </span>
              </div>
            ) : (
              <div className="text-xs text-slate-600">
                Đăng nhập Google để đồng bộ bài làm giữa các thiết bị:
              </div>
            )}

            <button
              type="button"
              onClick={onGoogleLogin}
              className="px-3.5 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-bold shadow-sm flex items-center gap-2"
            >
              <LogIn className="w-3.5 h-3.5 text-indigo-600" />
              {firebaseUser && !firebaseUser.isAnonymous ? 'Đổi tài khoản Google' : 'Đăng nhập với Google'}
            </button>
          </div>

          <form onSubmit={handleEnterWithKey} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Họ và tên sinh viên: *</label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="VD: Nguyễn Thị Minh Thư"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Mã số sinh viên (MSSV): *</label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="VD: 2354030125"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Lớp học phần / Nhóm thực hành:</label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="VD: KTDN-02 (Sáng thứ 4)"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="font-bold text-slate-700">Gemini API Key cá nhân của sinh viên:</label>
                <a
                  href="https://aistudio.google.com/apikey"
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 hover:underline font-semibold flex items-center gap-1"
                >
                  Lấy Key miễn phí <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="flex gap-2">
                <input
                  type="password"
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setTestResult(null);
                  }}
                  placeholder="Dán khóa AIzaSy... từ Google AI Studio"
                  className="flex-1 border border-slate-300 rounded-lg px-3 py-2 font-mono focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  disabled={testing || !apiKey.trim()}
                  onClick={handleVerifyKey}
                  className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white font-semibold shrink-0"
                >
                  {testing ? 'Đang kiểm tra...' : 'Kiểm tra kết nối'}
                </button>
              </div>
              {testResult && (
                <p className={`mt-1.5 font-semibold ${testResult.ok ? 'text-emerald-700' : 'text-red-600'}`}>
                  {testResult.ok ? '✓ ' : '✕ '}
                  {testResult.message}
                </p>
              )}
            </div>

            {/* Tùy chọn bảo mật lưu Key */}
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
              <span className="font-bold text-slate-700 block">Tùy chọn lưu khóa API trên trình duyệt này:</span>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="keyStorage"
                    checked={storageMode === 'session'}
                    onChange={() => setStorageMode('session')}
                  />
                  <span>Chỉ trong phiên (sessionStorage — Khuyên dùng ở phòng máy trường)</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="keyStorage"
                    checked={storageMode === 'local'}
                    onChange={() => setStorageMode('local')}
                  />
                  <span>Ghi nhớ trên máy cá nhân (localStorage)</span>
                </label>
              </div>
            </div>

            {formError && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-red-700 font-semibold">
                {formError}
              </div>
            )}

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              <button
                type="submit"
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm shadow-md flex items-center justify-center gap-2 transition"
              >
                <Sparkles className="w-4 h-4" /> Kết nối Gemini cá nhân & Vào Xưởng
              </button>
              <button
                type="button"
                onClick={handleEnterOffline}
                className="py-3 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs border border-slate-300 flex items-center justify-center gap-1.5 transition"
              >
                <WifiOff className="w-4 h-4 text-slate-500" /> Thực hành ngoại tuyến (Không AI)
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 4C. TRỢ GIẢNG AI "SOCRATIC KẾ TOÁN" CHẠY BẰNG API KEY CỦA SINH VIÊN
// ============================================================================

function SocraticAiTutor({
  caseData,
  studentWork,
  studentProfile,
  onAddTokensUsed,
  isGroupMode = false,
  isTeacherUnlocked = false
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const canRevealFullSolution = Boolean(studentWork?.submitted && (!isGroupMode || isTeacherUnlocked));

  const askGeminiSocratic = async (customPrompt) => {
    const qText = (customPrompt || question).trim();
    if (!qText) return;

    if (!studentProfile?.apiKey) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: 'Bạn đang ở chế độ thực hành ngoại tuyến (chưa nhập Gemini API Key cá nhân). Hãy bấm "Đổi Key / Cấu hình" ở thanh tiêu đề trên cùng để nhập khóa Gemini của bạn.'
        }
      ]);
      return;
    }

    const nextMessages = [...messages, { role: 'user', text: qText }];
    setMessages(nextMessages);
    setQuestion('');
    setLoading(true);

    try {
      const currentEntriesSummary = (studentWork?.events || [])
        .map(
          (ev) =>
            `${ev.title}: ` +
            (ev.lines || [])
              .filter((l) => l.account || l.amountRaw)
              .map((l) => `${l.side} TK ${l.account || '?'} (${l.amountRaw || 0})`)
              .join(', ')
        )
        .join(' | ');

      const systemInstruction = `Bạn là Trợ giảng AI "Socratic Kế toán" hỗ trợ sinh viên Việt Nam thực hành đọc chứng từ, định khoản theo Thông tư 99/2025/TT-BTC (áp dụng từ 01/01/2026), Luật Thuế GTGT 48/2024/QH15, Nghị định 174/2025/NĐ-CP (giảm thuế GTGT 8%), Luật Thuế TNDN 67/2025/QH15, Nghị định 320/2025/NĐ-CP và quy trình nhập liệu MISA AMIS Kế toán.

QUY TẮC SƯ PHẠM BẮT BUỘC:
1. Trạng thái bài làm hiện tại: ${canRevealFullSolution ? 'SINH VIÊN ĐÃ NỘP BÀI — Được phép phân tích chuyên sâu, đối chiếu đáp án và chỉ rõ bước nhập trên MISA AMIS.' : 'SINH VIÊN CHƯA NỘP BÀI — TUYỆT ĐỐI KHÔNG đọc thẳng đáp án Nợ/Có hoặc con số kết quả cuối cùng. Chỉ dùng phương pháp đặt câu hỏi gợi mở Socratic: hỏi sinh viên nhìn vào dòng nào trên chứng từ, xác định khoản mục Tài sản/Nợ phải trả/Doanh thu/Chi phí tăng hay giảm, điều kiện thanh toán không dùng tiền mặt hoặc dấu hiệu thiếu dữ kiện.'}
2. Ngắn gọn, súc tích, rõ ràng bằng tiếng Việt chuẩn chuyên ngành kế toán Việt Nam.`;

      const contextPrompt = `TÌNH HUỐNG: ${caseData.code} - ${caseData.title}
ĐỀ BÀI: ${caseData.narrative}
GIẢ ĐỊNH: ${(caseData.assumptions || []).join('; ')}
BÀI LÀM HIỆN TẠI CỦA SINH VIÊN:
- Tích chưa đủ dữ kiện: ${studentWork?.isIncompleteChecked ? 'Có' : 'Không'}
- Bút toán sinh viên đang nhập: ${currentEntriesSummary || 'Chưa nhập'}
- Giải trình thuế của sinh viên: ${studentWork?.taxExplanation || 'Chưa nhập'}

CÂU HỎI CỦA SINH VIÊN: ${qText}`;

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(studentProfile.apiKey)}`;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemInstruction }] },
          contents: [{ parts: [{ text: contextPrompt }] }],
          generationConfig: { temperature: 0.4, maxOutputTokens: 700 }
        })
      });

      const data = await response.json();
      if (!response.ok) {
        const errDetail = data?.error?.message || `HTTP ${response.status}`;
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: `Lỗi từ khóa Gemini cá nhân của bạn: ${errDetail}` }
        ]);
      } else {
        const replyText =
          data?.candidates?.[0]?.content?.parts?.[0]?.text ||
          'Trợ giảng AI chưa nhận được nội dung phản hồi.';
        const tokensUsed =
          data?.usageMetadata?.totalTokenCount ||
          Math.ceil((contextPrompt.length + replyText.length) / 3);
        if (onAddTokensUsed) onAddTokensUsed(tokensUsed);
        setMessages((prev) => [...prev, { role: 'assistant', text: replyText, tokens: tokensUsed }]);
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: `Lỗi kết nối mạng tới Gemini API: ${err.message}` }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-indigo-50/90 border border-indigo-200 rounded-xl p-3.5 space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-indigo-950">
          <Bot className="w-4 h-4 text-indigo-600" />
          <span>Trợ giảng AI "Socratic Kế toán" (Chạy 100% bằng quota Gemini của bạn)</span>
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          {isOpen ? 'Thu gọn Trợ giảng AI' : 'Hỏi Trợ giảng AI (Dùng quota cá nhân)'}
        </button>
      </div>

      {isOpen && (
        <div className="bg-white border border-indigo-200 rounded-xl p-3 space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {[
              'Chứng từ này cần chú ý điều kiện gì trước khi định khoản?',
              'Vì sao nghiệp vụ này ghi Nợ/Có nhóm tài khoản đó theo TT 99/2025?',
              'Kiểm tra giúp tôi điều kiện khấu trừ thuế GTGT và chi phí được trừ TNDN.'
            ].map((sampleQ, idx) => (
              <button
                key={idx}
                type="button"
                disabled={loading}
                onClick={() => askGeminiSocratic(sampleQ)}
                className="px-2.5 py-1 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-[11px] font-medium text-left"
              >
                + {sampleQ}
              </button>
            ))}
          </div>

          {messages.length > 0 && (
            <div className="max-h-60 overflow-y-auto space-y-2 p-2 bg-slate-50 rounded-lg border border-slate-200">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`p-2.5 rounded-lg leading-relaxed whitespace-pre-line ${
                    m.role === 'user'
                      ? 'bg-slate-900 text-white ml-8'
                      : 'bg-white border border-indigo-200 text-slate-800 mr-4'
                  }`}
                >
                  <div className="font-bold text-[10px] uppercase opacity-70 mb-0.5">
                    {m.role === 'user' ? 'Sinh viên hỏi' : `Trợ giảng AI Socratic ${m.tokens ? `(~${m.tokens} tokens cá nhân)` : ''}`}
                  </div>
                  {m.text}
                </div>
              ))}
              {loading && <div className="text-indigo-600 font-semibold italic">Trợ giảng AI đang phân tích chứng từ...</div>}
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  askGeminiSocratic();
                }
              }}
              placeholder="Nhập câu hỏi của bạn (VD: Có cần tách bút toán giá vốn không?)..."
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="button"
              disabled={loading || !question.trim()}
              onClick={() => askGeminiSocratic()}
              className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold flex items-center gap-1"
            >
              <Send className="w-3.5 h-3.5" /> Gửi
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. COMPONENT HIỂN THỊ CHỨNG TỪ MÔ PHỎNG (TRÁI)
// ============================================================================

function DocumentViewer({ documents, activeDocIdx, setActiveDocIdx }) {
  const doc = documents[activeDocIdx] || documents[0];
  if (!doc) {
    return (
      <div className="p-6 text-center text-slate-500 bg-slate-50 rounded-xl border border-dashed border-slate-300">
        Tình huống này chỉ cung cấp mô tả nghiệp vụ bằng lời văn, không đính kèm chứng từ mẫu.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Thanh chuyển tab giữa các chứng từ */}
      <div className="flex flex-wrap gap-1.5 mb-3">
        {documents.map((d, idx) => (
          <button
            key={idx}
            onClick={() => setActiveDocIdx(idx)}
            className={`px-3 py-2 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeDocIdx === idx
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            {d.tabLabel}
          </button>
        ))}
      </div>

      {/* Khung giấy chứng từ đóng dấu DỮ LIỆU MÔ PHỎNG */}
      <div className="relative bg-white border-2 border-slate-300 rounded-xl p-5 shadow-sm overflow-hidden flex-1">
        {/* Watermark đỏ chéo */}
        <div
          className="pointer-events-none select-none absolute inset-0 flex items-center justify-center opacity-10"
          aria-hidden="true"
        >
          <div className="border-4 border-red-600 text-red-600 font-black text-3xl sm:text-4xl tracking-widest uppercase px-6 py-2 -rotate-12">
            DỮ LIỆU MÔ PHỎNG
          </div>
        </div>

        {/* Badge góc trên phải */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-red-50 text-red-700 border border-red-200 text-xs font-bold uppercase tracking-wider">
            Dữ liệu mô phỏng thực hành
          </span>
          <span className="text-xs font-mono text-slate-500">Số: {doc.docNumber}</span>
        </div>

        {/* Nội dung theo từng loại chứng từ */}
        {doc.type === 'invoice' && (
          <div className="space-y-4 text-sm relative z-10">
            <div className="text-center">
              <h4 className="text-base font-bold uppercase text-slate-900 tracking-wide">HÓA ĐƠN GIÁ TRỊ GIA TĂNG</h4>
              <p className="text-xs text-slate-500">Ngày {doc.docDate} | Số hiệu: {doc.docNumber}</p>
            </div>
            <div className="grid grid-cols-1 gap-2 bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs">
              <div><span className="font-semibold text-slate-700">Đơn vị bán hàng:</span> {doc.seller}</div>
              <div><span className="font-semibold text-slate-700">Đơn vị mua hàng:</span> {doc.buyer}</div>
              <div><span className="font-semibold text-slate-700">Hình thức thanh toán:</span> <span className="font-bold text-indigo-700">{doc.paymentMethod}</span></div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100 text-slate-800">
                    <th className="border border-slate-300 p-2 text-left">Mã</th>
                    <th className="border border-slate-300 p-2 text-left">Tên hàng hóa, dịch vụ</th>
                    <th className="border border-slate-300 p-2 text-center">ĐVT</th>
                    <th className="border border-slate-300 p-2 text-right">SL</th>
                    <th className="border border-slate-300 p-2 text-right">Đơn giá</th>
                    <th className="border border-slate-300 p-2 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {(doc.items || []).map((item, i) => (
                    <tr key={i}>
                      <td className="border border-slate-300 p-2 font-mono">{item.code}</td>
                      <td className="border border-slate-300 p-2 font-medium">{item.name}</td>
                      <td className="border border-slate-300 p-2 text-center">{item.unit}</td>
                      <td className="border border-slate-300 p-2 text-right tabular-nums">{formatVnd(item.qty)}</td>
                      <td className="border border-slate-300 p-2 text-right tabular-nums">{formatVnd(item.price)}</td>
                      <td className="border border-slate-300 p-2 text-right font-semibold tabular-nums">{formatVnd(item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Cộng tiền hàng hóa, dịch vụ (Chưa thuế):</span>
                <span className="font-bold text-slate-900 tabular-nums">{formatVnd(doc.subTotal)} VND</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Thuế suất GTGT: <strong className="text-indigo-700">{doc.vatRate}</strong> | Tiền thuế GTGT:</span>
                <span className="font-bold text-slate-900 tabular-nums">{formatVnd(doc.vatAmount)} VND</span>
              </div>
              <div className="flex justify-between pt-1.5 border-t border-slate-300 text-sm">
                <span className="font-bold text-slate-900">Tổng cộng tiền thanh toán:</span>
                <span className="font-extrabold text-emerald-700 tabular-nums">{formatVnd(doc.totalAmount)} VND</span>
              </div>
            </div>
          </div>
        )}

        {(doc.type === 'warehouse_in' || doc.type === 'warehouse_out') && (
          <div className="space-y-4 text-sm relative z-10">
            <div className="text-center">
              <h4 className="text-base font-bold uppercase text-slate-900">
                {doc.type === 'warehouse_in' ? 'PHIẾU NHẬP KHO' : 'PHIẾU XUẤT KHO'}
              </h4>
              <p className="text-xs text-slate-500">Ngày {doc.docDate} | Số phiếu: {doc.docNumber}</p>
            </div>
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs space-y-1">
              <div><span className="font-semibold">Đối tác giao/nhận:</span> {doc.partner}</div>
              <div><span className="font-semibold">Kho hàng:</span> {doc.warehouse}</div>
              <div><span className="font-semibold">Căn cứ chứng từ:</span> {doc.refDoc}</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100">
                    <th className="border border-slate-300 p-2 text-left">Mã hàng</th>
                    <th className="border border-slate-300 p-2 text-left">Tên vật tư, hàng hóa</th>
                    <th className="border border-slate-300 p-2 text-center">ĐVT</th>
                    <th className="border border-slate-300 p-2 text-right">Số lượng</th>
                    <th className="border border-slate-300 p-2 text-right">Đơn giá vốn</th>
                    <th className="border border-slate-300 p-2 text-right">Thành tiền</th>
                  </tr>
                </thead>
                <tbody>
                  {(doc.items || []).map((item, i) => (
                    <tr key={i}>
                      <td className="border border-slate-300 p-2 font-mono">{item.code}</td>
                      <td className="border border-slate-300 p-2 font-medium">{item.name}</td>
                      <td className="border border-slate-300 p-2 text-center">{item.unit}</td>
                      <td className="border border-slate-300 p-2 text-right tabular-nums">{formatVnd(item.qtyActual ?? item.qty)}</td>
                      <td className="border border-slate-300 p-2 text-right tabular-nums">{formatVnd(item.costPrice ?? item.price)}</td>
                      <td className="border border-slate-300 p-2 text-right font-semibold tabular-nums">{formatVnd(item.costAmount ?? item.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex justify-between bg-slate-50 p-3 rounded-lg border border-slate-200 text-xs font-bold">
              <span>Tổng giá trị nhập/xuất kho:</span>
              <span className="text-slate-900 tabular-nums">{formatVnd(doc.totalAmount)} VND</span>
            </div>
          </div>
        )}

        {(doc.type === 'bank_debit' || doc.type === 'bank_credit') && (
          <div className="space-y-4 text-sm relative z-10">
            <div className="text-center">
              <h4 className="text-base font-bold uppercase text-slate-900">
                {doc.type === 'bank_debit' ? 'GIẤY BÁO NỢ NGÂN HÀNG' : 'GIẤY BÁO CÓ NGÂN HÀNG'}
              </h4>
              <p className="text-xs text-slate-500">{doc.bankName} | Ngày {doc.docDate}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-2">
              <div><span className="font-semibold text-slate-700">Đơn vị trả tiền:</span> {doc.payer}</div>
              <div><span className="font-semibold text-slate-700">Đơn vị thụ hưởng:</span> {doc.beneficiary}</div>
              <div><span className="font-semibold text-slate-700">Nội dung giao dịch:</span> <span className="font-mono text-slate-800">{doc.content}</span></div>
              <div className="pt-2 border-t border-slate-300 flex justify-between items-center text-sm">
                <span className="font-bold">Số tiền ghi {doc.type === 'bank_debit' ? 'Nợ (Giảm TK)' : 'Có (Tăng TK)'}:</span>
                <span className="font-extrabold text-indigo-700 tabular-nums">{formatVnd(doc.amount)} VND</span>
              </div>
            </div>
          </div>
        )}

        {doc.type === 'cash_out' && (
          <div className="space-y-4 text-sm relative z-10">
            <div className="text-center">
              <h4 className="text-base font-bold uppercase text-slate-900">PHIẾU CHI TIỀN MẶT</h4>
              <p className="text-xs text-slate-500">Ngày {doc.docDate} | Số phiếu: {doc.docNumber}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-2">
              <div><span className="font-semibold">Người nhận tiền:</span> {doc.receiver}</div>
              <div><span className="font-semibold">Lý do chi:</span> {doc.reason}</div>
              <div className="pt-2 border-t border-slate-300 flex justify-between items-center text-sm">
                <span className="font-bold">Số tiền chi quỹ:</span>
                <span className="font-extrabold text-amber-700 tabular-nums">{formatVnd(doc.amount)} VND</span>
              </div>
            </div>
          </div>
        )}

        {doc.type === 'contract' && (
          <div className="space-y-4 text-sm relative z-10">
            <div className="text-center">
              <h4 className="text-base font-bold uppercase text-slate-900">HỢP ĐỒNG / BIÊN BẢN GIAO NHẬN</h4>
              <p className="text-xs text-slate-500">Ngày {doc.docDate} | Số hiệu: {doc.docNumber}</p>
            </div>
            <div className="bg-slate-50 p-4 rounded-lg border border-slate-200 text-xs space-y-2 leading-relaxed">
              <div><span className="font-semibold">Bên A:</span> {doc.partyA}</div>
              <div><span className="font-semibold">Bên B:</span> {doc.partyB}</div>
              <div className="pt-2 border-t border-slate-200">
                <span className="font-semibold block mb-1">Nội dung thỏa thuận & điều khoản:</span>
                <p className="text-slate-800">{doc.terms}</p>
              </div>
            </div>
          </div>
        )}

        {doc.type === 'tax_sheet' && (
          <div className="space-y-4 text-sm relative z-10">
            <div className="text-center">
              <h4 className="text-base font-bold uppercase text-slate-900">BẢNG TỔNG HỢP SỐ LIỆU & TÍNH THUẾ</h4>
              <p className="text-xs text-slate-500">{doc.taxpayer} | {doc.period}</p>
            </div>
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead>
                <tr className="bg-slate-100">
                  <th className="border border-slate-300 p-2 text-left">Mã</th>
                  <th className="border border-slate-300 p-2 text-left">Chỉ tiêu</th>
                  <th className="border border-slate-300 p-2 text-right">Số liệu (VND)</th>
                </tr>
              </thead>
              <tbody>
                {(doc.rows || []).map((r, i) => (
                  <tr key={i} className={i === doc.rows.length - 1 ? 'bg-emerald-50 font-bold' : ''}>
                    <td className="border border-slate-300 p-2 font-mono">{r.code}</td>
                    <td className="border border-slate-300 p-2">{r.label}</td>
                    <td className="border border-slate-300 p-2 text-right tabular-nums">
                      {typeof r.value === 'number' ? formatVnd(r.value) : r.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// 6. COMPONENT BẢNG NHẬP BÚT TOÁN NỢ / CÓ TỐI ƯU BÀN PHÍM (BƯỚC C)
// ============================================================================

function JournalEntryBuilder({ events, onChangeEvents, disabled = false }) {
  const [accountQueryMap, setAccountQueryMap] = useState({});
  const [openDropdownKey, setOpenDropdownKey] = useState(null);

  const addEventGroup = () => {
    const nextIdx = events.length + 1;
    onChangeEvents([
      ...events,
      {
        id: `ev_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        title: `Sự kiện ${nextIdx}: Bổ sung bút toán`,
        lines: [
          { id: `ln_${Date.now()}_1`, account: '', side: 'Nợ', amountRaw: '', memo: '' },
          { id: `ln_${Date.now()}_2`, account: '', side: 'Có', amountRaw: '', memo: '' }
        ]
      }
    ]);
  };

  const removeEventGroup = (evIdx) => {
    if (events.length <= 1) return;
    onChangeEvents(events.filter((_, i) => i !== evIdx));
  };

  const updateEventTitle = (evIdx, title) => {
    const copy = [...events];
    copy[evIdx] = { ...copy[evIdx], title };
    onChangeEvents(copy);
  };

  const addLine = (evIdx, defaultSide = 'Nợ') => {
    const copy = [...events];
    copy[evIdx] = {
      ...copy[evIdx],
      lines: [
        ...copy[evIdx].lines,
        { id: `ln_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, account: '', side: defaultSide, amountRaw: '', memo: '' }
      ]
    };
    onChangeEvents(copy);
  };

  const removeLine = (evIdx, lineIdx) => {
    const copy = [...events];
    if (copy[evIdx].lines.length <= 1) return;
    copy[evIdx] = {
      ...copy[evIdx],
      lines: copy[evIdx].lines.filter((_, i) => i !== lineIdx)
    };
    onChangeEvents(copy);
  };

  const updateLine = (evIdx, lineIdx, field, val) => {
    const copy = [...events];
    const lines = [...copy[evIdx].lines];
    lines[lineIdx] = { ...lines[lineIdx], [field]: val };
    copy[evIdx] = { ...copy[evIdx], lines };
    onChangeEvents(copy);
  };

  const formatLineAmountOnBlur = (evIdx, lineIdx) => {
    const line = events[evIdx]?.lines[lineIdx];
    if (!line) return;
    const parsed = parseVndAmount(line.amountRaw);
    if (parsed.valid && parsed.value > 0) {
      updateLine(evIdx, lineIdx, 'amountRaw', formatVnd(parsed.value));
    }
  };

  // Tính tổng Nợ, tổng Có toàn bài
  const grandTotals = useMemo(() => {
    let debit = 0;
    let credit = 0;
    for (const ev of events) {
      for (const l of ev.lines) {
        const p = parseVndAmount(l.amountRaw);
        if (p.valid) {
          if (l.side === 'Nợ') debit += p.value;
          else credit += p.value;
        }
      }
    }
    return { debit, credit, diff: Math.abs(debit - credit) };
  }, [events]);

  return (
    <div className="space-y-4">
      {events.map((ev, evIdx) => {
        let evDebit = 0;
        let evCredit = 0;
        ev.lines.forEach((l) => {
          const p = parseVndAmount(l.amountRaw);
          if (p.valid) {
            if (l.side === 'Nợ') evDebit += p.value;
            else evCredit += p.value;
          }
        });
        const evDiff = Math.abs(evDebit - evCredit);

        return (
          <div key={ev.id || evIdx} className="border border-slate-300 rounded-xl bg-white shadow-sm overflow-visible">
            {/* Header sự kiện */}
            <div className="bg-slate-100 px-4 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 rounded-t-xl">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <span className="px-2 py-0.5 rounded bg-indigo-600 text-white text-xs font-bold">
                  Nhóm {evIdx + 1}
                </span>
                <input
                  type="text"
                  disabled={disabled}
                  value={ev.title}
                  onChange={(e) => updateEventTitle(evIdx, e.target.value)}
                  className="bg-white border border-slate-300 rounded px-2.5 py-1 text-xs font-semibold text-slate-800 w-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  placeholder="Tên sự kiện (VD: Ghi nhận doanh thu / Ghi nhận giá vốn)..."
                />
              </div>
              {!disabled && events.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeEventGroup(evIdx)}
                  className="text-xs text-red-600 hover:bg-red-50 px-2 py-1 rounded flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Xóa nhóm
                </button>
              )}
            </div>

            {/* Bảng nhập dòng định khoản */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                    <th className="p-2.5 text-left w-[34%]">Tài khoản (TT 99/2025)</th>
                    <th className="p-2.5 text-center w-[14%]">Nợ / Có</th>
                    <th className="p-2.5 text-right w-[24%]">Số tiền (VND)</th>
                    <th className="p-2.5 text-left w-[22%]">Diễn giải</th>
                    <th className="p-2.5 text-center w-[6%]"></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {ev.lines.map((line, lineIdx) => {
                    const rowKey = `${evIdx}_${lineIdx}`;
                    const query = accountQueryMap[rowKey] !== undefined ? accountQueryMap[rowKey] : line.account;
                    const amountValidation = parseVndAmount(line.amountRaw);
                    const matchedAccObj = ACCOUNTS_TT99.find((a) => a.code === line.account);
                    const filteredAccounts = ACCOUNTS_TT99.filter(
                      (a) =>
                        a.code.includes(String(query).trim()) ||
                        a.name.toLowerCase().includes(String(query).trim().toLowerCase())
                    ).slice(0, 8);

                    return (
                      <tr key={line.id || lineIdx} className="hover:bg-slate-50/70 align-top">
                        {/* Cột tìm kiếm Tài khoản */}
                        <td className="p-2 relative">
                          <input
                            type="text"
                            disabled={disabled}
                            value={
                              openDropdownKey === rowKey
                                ? query
                                : matchedAccObj
                                ? `${matchedAccObj.code} - ${matchedAccObj.name}`
                                : line.account
                            }
                            onFocus={() => {
                              setOpenDropdownKey(rowKey);
                              setAccountQueryMap((prev) => ({ ...prev, [rowKey]: line.account }));
                            }}
                            onChange={(e) => {
                              const val = e.target.value;
                              setAccountQueryMap((prev) => ({ ...prev, [rowKey]: val }));
                              updateLine(evIdx, lineIdx, 'account', val.split(' ')[0]);
                              setOpenDropdownKey(rowKey);
                            }}
                            onBlur={() => {
                              setTimeout(() => setOpenDropdownKey(null), 180);
                            }}
                            placeholder="Gõ mã (156, 331...) hoặc tên TK"
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                          {openDropdownKey === rowKey && !disabled && (
                            <div className="absolute left-2 right-2 top-full mt-1 bg-white border border-slate-300 rounded-lg shadow-xl z-30 max-h-48 overflow-y-auto">
                              {filteredAccounts.length === 0 ? (
                                <div className="p-2.5 text-xs text-slate-500">Không tìm thấy TK phù hợp</div>
                              ) : (
                                filteredAccounts.map((acc) => (
                                  <button
                                    key={acc.code}
                                    type="button"
                                    onMouseDown={() => {
                                      updateLine(evIdx, lineIdx, 'account', acc.code);
                                      setAccountQueryMap((prev) => ({ ...prev, [rowKey]: acc.code }));
                                      setOpenDropdownKey(null);
                                    }}
                                    className="w-full text-left px-3 py-2 text-xs hover:bg-indigo-50 flex items-center justify-between border-b border-slate-100 last:border-0"
                                  >
                                    <span>
                                      <strong className="font-mono text-indigo-700">{acc.code}</strong> — {acc.name}
                                    </span>
                                    <span className="text-[10px] text-slate-400">{acc.group}</span>
                                  </button>
                                ))
                              )}
                            </div>
                          )}
                        </td>

                        {/* Cột chọn Nợ / Có */}
                        <td className="p-2 text-center">
                          <select
                            disabled={disabled}
                            value={line.side}
                            onChange={(e) => updateLine(evIdx, lineIdx, 'side', e.target.value)}
                            className={`w-full border rounded-lg px-2 py-2 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                              line.side === 'Nợ'
                                ? 'bg-blue-50 text-blue-800 border-blue-200'
                                : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            }`}
                          >
                            <option value="Nợ">Nợ</option>
                            <option value="Có">Có</option>
                          </select>
                        </td>

                        {/* Cột nhập số tiền VND */}
                        <td className="p-2">
                          <input
                            type="text"
                            inputMode="numeric"
                            disabled={disabled}
                            value={line.amountRaw}
                            onChange={(e) => updateLine(evIdx, lineIdx, 'amountRaw', e.target.value)}
                            onBlur={() => formatLineAmountOnBlur(evIdx, lineIdx)}
                            placeholder="VD: 10.000.000"
                            className={`w-full border rounded-lg px-2.5 py-2 text-xs text-right font-mono font-semibold tabular-nums focus:outline-none focus:ring-2 ${
                              !amountValidation.valid
                                ? 'border-red-500 bg-red-50 text-red-900 focus:ring-red-500'
                                : 'border-slate-300 text-slate-900 focus:ring-indigo-500'
                            }`}
                          />
                          {!amountValidation.valid && (
                            <p className="text-[11px] text-red-600 mt-1 font-medium leading-tight">
                              {amountValidation.error}
                            </p>
                          )}
                        </td>

                        {/* Cột diễn giải */}
                        <td className="p-2">
                          <input
                            type="text"
                            disabled={disabled}
                            value={line.memo}
                            onChange={(e) => updateLine(evIdx, lineIdx, 'memo', e.target.value)}
                            placeholder="Diễn giải ngắn..."
                            className="w-full border border-slate-300 rounded-lg px-2.5 py-2 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        </td>

                        {/* Nút xóa dòng */}
                        <td className="p-2 text-center">
                          {!disabled && ev.lines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeLine(evIdx, lineIdx)}
                              title="Xóa dòng"
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Footer từng sự kiện: Thêm dòng & Cân đối nhóm */}
            <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs rounded-b-xl">
              {!disabled ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => addLine(evIdx, 'Nợ')}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 font-medium text-slate-700 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-blue-600" /> + Dòng Nợ
                  </button>
                  <button
                    type="button"
                    onClick={() => addLine(evIdx, 'Có')}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 font-medium text-slate-700 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-600" /> + Dòng Có
                  </button>
                </div>
              ) : (
                <span className="text-slate-500 italic">Chế độ xem chỉ đọc</span>
              )}

              <div className="flex flex-wrap items-center gap-3 tabular-nums">
                <span>Tổng Nợ: <strong className="text-blue-700">{formatVnd(evDebit)}</strong></span>
                <span>Tổng Có: <strong className="text-emerald-700">{formatVnd(evCredit)}</strong></span>
                <span
                  className={`px-2 py-0.5 rounded font-semibold ${
                    evDiff === 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-700'
                  }`}
                >
                  Chênh lệch: {formatVnd(evDiff)}
                </span>
              </div>
            </div>
          </div>
        );
      })}

      {/* Thanh tổng kết toàn bộ bút toán & nút thêm nhóm sự kiện */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900 text-white px-4 py-3 rounded-xl text-xs">
        {!disabled ? (
          <button
            type="button"
            onClick={addEventGroup}
            className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 font-semibold flex items-center gap-1.5 transition"
          >
            <Layers className="w-4 h-4" /> + Thêm nhóm bút toán (VD: Xuất kho giá vốn / Thanh toán)
          </button>
        ) : (
          <span className="font-semibold">Tổng hợp định khoản toàn nghiệp vụ</span>
        )}

        <div className="flex flex-wrap items-center gap-4 tabular-nums">
          <span>Toàn bài Nợ: <strong className="text-blue-300">{formatVnd(grandTotals.debit)}</strong></span>
          <span>Toàn bài Có: <strong className="text-emerald-300">{formatVnd(grandTotals.credit)}</strong></span>
          <span className={grandTotals.diff === 0 ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
            Lệch: {formatVnd(grandTotals.diff)} VND
          </span>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 7. COMPONENT KHÔNG GIAN LÀM BÀI 5 BƯỚC (LUYỆN CÁ NHÂN & HỒ SƠ NHÓM)
// ============================================================================

function CaseWorkspace({
  caseData,
  initialWork,
  onSaveWork,
  onSubmitWork,
  isGroupMode = false,
  groupMeta = null,
  onUpdateGroupMeta = null,
  isTeacherUnlocked = false,
  onBack = null,
  studentProfile = null,
  onAddTokensUsed = null
}) {
  const [mobileTab, setMobileTab] = useState('work'); // 'docs' | 'work'
  const [activeDocIdx, setActiveDocIdx] = useState(0);
  const [hintLevel, setHintLevel] = useState(0);
  const [showMisaStep, setShowMisaStep] = useState(false);

  const defaultWork = useMemo(
    () => ({
      isIncompleteChecked: false,
      missingInfoText: '',
      readDocDate: '',
      readPartner: '',
      readSubTotal: '',
      readVatAmount: '',
      readTotalAmount: '',
      readKeyClue: '',
      businessNature: '',
      recognitionTiming: '',
      analysisExplanation: '',
      events: [
        {
          id: 'ev_init_1',
          title: 'Sự kiện 1: Định khoản chính',
          lines: [
            { id: 'l1', account: '', side: 'Nợ', amountRaw: '', memo: '' },
            { id: 'l2', account: '', side: 'Có', amountRaw: '', memo: '' }
          ]
        }
      ],
      vatRateSelected: '',
      taxExplanation: '',
      submitted: false,
      attempts: 0,
      lastEvaluation: null,
      submittedAt: null
    }),
    []
  );

  const [work, setWork] = useState(() => ({ ...defaultWork, ...(initialWork || {}) }));

  useEffect(() => {
    setWork({ ...defaultWork, ...(initialWork || {}) });
    setActiveDocIdx(0);
    setHintLevel(0);
    setShowMisaStep(Boolean(initialWork?.submitted && (!isGroupMode || isTeacherUnlocked)));
  }, [caseData.id, initialWork, defaultWork, isGroupMode, isTeacherUnlocked]);

  const updateField = (field, val) => {
    const next = { ...work, [field]: val };
    setWork(next);
    if (onSaveWork) onSaveWork(next);
  };

  const handleSubmit = () => {
    const evaluation = evaluateSubmission(caseData, work);
    const nextWork = {
      ...work,
      submitted: true,
      attempts: (work.attempts || 0) + 1,
      lastEvaluation: evaluation,
      submittedAt: new Date().toLocaleString('vi-VN')
    };
    setWork(nextWork);
    if (!isGroupMode || isTeacherUnlocked) {
      setShowMisaStep(true);
    }
    if (onSaveWork) onSaveWork(nextWork);
    if (onSubmitWork) onSubmitWork(nextWork, evaluation);
  };

  const handleResetWork = () => {
    const fresh = { ...defaultWork };
    setWork(fresh);
    setShowMisaStep(false);
    if (onSaveWork) onSaveWork(fresh);
  };

  const rubric = caseData.rubric || { reading: 25, entries: 45, tax: 20, misa: 10 };
  const canRevealAnswers = !isGroupMode || isTeacherUnlocked;

  return (
    <div className="space-y-4">
      {/* Thanh tiêu đề tình huống & Rubric */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="text-xs font-semibold text-indigo-700 hover:underline mr-1"
                >
                  ← Danh sách bài
                </button>
              )}
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-900 text-white">
                {caseData.code}
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                {caseData.topic}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold flex items-center gap-1 ${
                  caseData.verifiedStatus === 'verified'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-800 border border-amber-300'
                }`}
              >
                {caseData.verifiedStatus === 'verified' ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" /> Đã xác minh căn cứ
                  </>
                ) : (
                  <>
                    <Clock className="w-3.5 h-3.5" /> Chờ giảng viên xác minh
                  </>
                )}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900">{caseData.title}</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Ngày chứng từ: <strong>{caseData.date}</strong> | Thời điểm ghi nhận: <strong>{caseData.recognitionDate}</strong>
            </p>
          </div>

          {/* Rubric thang 100 điểm */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs">
            <div className="font-bold text-slate-700 mb-1">Thang điểm Rubric (100đ):</div>
            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">Đọc CT: <strong>{rubric.reading}đ</strong></span>
              <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">Định khoản: <strong>{rubric.entries}đ</strong></span>
              <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">Thuế: <strong>{rubric.tax}đ</strong></span>
              <span className="px-2 py-0.5 bg-white border border-slate-200 rounded">MISA: <strong>{rubric.misa}đ</strong></span>
            </div>
          </div>
        </div>

        {/* Mô tả nghiệp vụ & Giả định doanh nghiệp */}
        <div className="mt-3 p-3.5 bg-blue-50/70 border border-blue-200 rounded-lg text-sm text-slate-800 leading-relaxed">
          <div className="font-bold text-blue-950 mb-1">Đề bài nghiệp vụ:</div>
          <p>{caseData.narrative}</p>
        </div>

        {caseData.assumptions && caseData.assumptions.length > 0 && (
          <details className="mt-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg p-3" open>
            <summary className="font-bold text-slate-700 cursor-pointer select-none">
              Giả định & Dữ liệu đầu kỳ áp dụng ({caseData.assumptions.length} mục)
            </summary>
            <ul className="list-disc pl-5 mt-1.5 space-y-1 text-slate-600">
              {caseData.assumptions.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </details>
        )}

        {/* Thanh phân vai nếu đang ở chế độ Hồ sơ nhóm */}
        {isGroupMode && groupMeta && onUpdateGroupMeta && (
          <div className="mt-3 p-3 bg-indigo-50/70 border border-indigo-200 rounded-lg grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div>
              <label className="block font-semibold text-indigo-950 mb-1">Người lập nghiệp vụ này:</label>
              <input
                type="text"
                value={groupMeta.preparer || ''}
                onChange={(e) => onUpdateGroupMeta({ ...groupMeta, preparer: e.target.value })}
                placeholder="VD: Nguyễn Văn A (Vai Định khoản)"
                className="w-full bg-white border border-indigo-200 rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-indigo-950 mb-1">Người soát xét chéo:</label>
              <input
                type="text"
                value={groupMeta.reviewer || ''}
                onChange={(e) => onUpdateGroupMeta({ ...groupMeta, reviewer: e.target.value })}
                placeholder="VD: Trần Thị B (Vai Kiểm tra thuế)"
                className="w-full bg-white border border-indigo-200 rounded px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-semibold text-indigo-950 mb-1">Lý do cho lựa chọn quan trọng:</label>
              <input
                type="text"
                value={groupMeta.keyDecisionReason || ''}
                onChange={(e) => onUpdateGroupMeta({ ...groupMeta, keyDecisionReason: e.target.value })}
                placeholder="VD: Tách riêng bút toán giá vốn..."
                className="w-full bg-white border border-indigo-200 rounded px-2.5 py-1.5"
              />
            </div>
          </div>
        )}
      </div>

      {/* Chuyển nhanh 2 thẻ trên màn hình di động */}
      <div className="flex lg:hidden bg-slate-200 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setMobileTab('docs')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            mobileTab === 'docs' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'
          }`}
        >
          1. Xem Chứng từ ({caseData.documents?.length || 0})
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('work')}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
            mobileTab === 'work' ? 'bg-white text-slate-900 shadow' : 'text-slate-600'
          }`}
        >
          2. Khu vực Làm bài (5 Bước)
        </button>
      </div>

      {/* Bố cục chính 2 cột: Trái = Chứng từ | Phải = 5 Bước làm bài */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* CỘT TRÁI: TRÌNH XEM CHỨNG TỪ */}
        <div className={`lg:col-span-5 lg:sticky lg:top-4 ${mobileTab === 'docs' ? 'block' : 'hidden lg:block'}`}>
          <DocumentViewer
            documents={caseData.documents || []}
            activeDocIdx={activeDocIdx}
            setActiveDocIdx={setActiveDocIdx}
          />
        </div>

        {/* CỘT PHẢI: LUỒNG LÀM BÀI 5 BƯỚC */}
        <div className={`lg:col-span-7 space-y-5 ${mobileTab === 'work' ? 'block' : 'hidden lg:block'}`}>
          {/* Trợ giảng AI Socratic chạy bằng API Key cá nhân của sinh viên */}
          <SocraticAiTutor
            caseData={caseData}
            studentWork={work}
            studentProfile={studentProfile}
            onAddTokensUsed={onAddTokensUsed}
            isGroupMode={isGroupMode}
            isTeacherUnlocked={isTeacherUnlocked}
          />

          {/* Thanh Gợi ý 3 nấc (Chỉ bật trong chế độ luyện cá nhân) */}
          {!isGroupMode && caseData.hints && caseData.hints.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-900">
                  <HelpCircle className="w-4 h-4 text-amber-600" />
                  Gợi ý sư phạm 3 nấc (Nấc hiện tại: {hintLevel}/3)
                </div>
                <div className="flex gap-1.5">
                  {[1, 2, 3].map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setHintLevel(lvl)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                        hintLevel >= lvl
                          ? 'bg-amber-600 text-white'
                          : 'bg-white text-amber-800 border border-amber-300 hover:bg-amber-100'
                      }`}
                    >
                      Nấc {lvl}
                    </button>
                  ))}
                </div>
              </div>
              {hintLevel > 0 && (
                <div className="mt-2.5 space-y-1.5 text-xs text-amber-950 bg-white/80 p-2.5 rounded-lg border border-amber-200">
                  {caseData.hints.slice(0, hintLevel).map((h, i) => (
                    <p key={i}>{h}</p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* BƯỚC A: ĐỌC CHỨNG TỪ & KIỂM TRA TÍNH ĐẦY ĐỦ */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center">A</span>
                Bước A: Đọc chứng từ & Kiểm tra tính đầy đủ dữ kiện
              </h3>
            </div>

            {/* Tùy chọn Chưa đủ dữ kiện */}
            <label className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50/70 border border-amber-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(work.isIncompleteChecked)}
                onChange={(e) => updateField('isIncompleteChecked', e.target.checked)}
                className="mt-0.5 rounded border-amber-400 text-amber-600 focus:ring-amber-500"
              />
              <div className="text-xs">
                <span className="font-bold text-amber-950">
                  Chứng từ / Đề bài chưa đủ dữ kiện để kết luận toàn bộ
                </span>
                <p className="text-amber-800 mt-0.5">
                  Tích chọn nếu chứng từ thiếu thông tin bắt buộc (VD: thiếu chi tiết mã hàng để kiểm tra giảm thuế 8%, thiếu hóa đơn GTGT hoặc thiếu chứng từ thanh toán không dùng tiền mặt).
                </p>
              </div>
            </label>

            {work.isIncompleteChecked && (
              <div className="p-3 bg-amber-50 border border-amber-300 rounded-lg">
                <label className="block text-xs font-bold text-amber-950 mb-1">
                  Nêu chính xác thông tin / chứng từ còn thiếu cần bổ sung: *
                </label>
                <textarea
                  rows={2}
                  value={work.missingInfoText}
                  onChange={(e) => updateField('missingInfoText', e.target.value)}
                  placeholder="VD: Thiếu bảng kê chi tiết tên/mã hàng để đối chiếu Phụ lục loại trừ giảm thuế GTGT 8% theo NĐ 174/2025/NĐ-CP và thiếu chứng từ chuyển khoản..."
                  className="w-full bg-white border border-amber-300 rounded-lg p-2 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ngày chứng từ (DD/MM/YYYY):</label>
                <input
                  type="text"
                  value={work.readDocDate}
                  onChange={(e) => updateField('readDocDate', e.target.value)}
                  placeholder="VD: 10/11/2026"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Đối tượng liên quan (NCC / KH / Cơ quan):</label>
                <input
                  type="text"
                  value={work.readPartner}
                  onChange={(e) => updateField('readPartner', e.target.value)}
                  placeholder="Tên công ty đối tác..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Giá trị chưa thuế / Giá gốc (VND):</label>
                <input
                  type="text"
                  value={work.readSubTotal}
                  onChange={(e) => updateField('readSubTotal', e.target.value)}
                  placeholder="VD: 10.000.000"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-right font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tiền thuế GTGT trên chứng từ (VND):</label>
                <input
                  type="text"
                  value={work.readVatAmount}
                  onChange={(e) => updateField('readVatAmount', e.target.value)}
                  placeholder="VD: 800.000 (hoặc 0)"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-right font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tổng thanh toán / Nghĩa vụ (VND):</label>
                <input
                  type="text"
                  value={work.readTotalAmount}
                  onChange={(e) => updateField('readTotalAmount', e.target.value)}
                  placeholder="VD: 10.800.000"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 text-right font-mono tabular-nums focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Dữ kiện then chốt trên chứng từ:</label>
                <input
                  type="text"
                  value={work.readKeyClue}
                  onChange={(e) => updateField('readKeyClue', e.target.value)}
                  placeholder="VD: Trả chậm, đã nhập kho đủ..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>
          </section>

          {/* BƯỚC B: PHÂN TÍCH NGHIỆP VỤ */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center">B</span>
              Bước B: Phân tích nghiệp vụ & Giải thích căn cứ ghi sổ
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nhận diện bản chất nghiệp vụ:</label>
                <select
                  value={work.businessNature}
                  onChange={(e) => updateField('businessNature', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                >
                  <option value="">-- Chọn bản chất nghiệp vụ --</option>
                  <option value="Mua hàng nhập kho">Mua hàng hóa nhập kho</option>
                  <option value="Mua dịch vụ">Mua dịch vụ sử dụng ngay</option>
                  <option value="Bán hàng & Giá vốn">Bán hàng hóa & Xuất kho giá vốn</option>
                  <option value="Thanh toán công nợ">Thu / Chi thanh toán công nợ</option>
                  <option value="Hàng về trước hóa đơn">Hàng về trước hóa đơn chưa về</option>
                  <option value="Hàng bán bị trả lại">Hàng bán bị trả lại</option>
                  <option value="CCDC phân bổ">Mua & phân bổ CCDC nhiều kỳ</option>
                  <option value="Điều chỉnh & Thuế cuối kỳ">Khấu trừ GTGT & Xác định thuế TNDN</option>
                  <option value="Chưa đủ dữ kiện">Chưa đủ dữ kiện kết luận</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phân biệt mốc thời điểm ghi nhận:</label>
                <select
                  value={work.recognitionTiming}
                  onChange={(e) => updateField('recognitionTiming', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                >
                  <option value="">-- Chọn mốc thời điểm --</option>
                  <option value="Nhận hàng + Nhận hóa đơn (Ghi tăng tài sản & công nợ)">Nhận hàng + Nhận hóa đơn (Ghi tăng TS & công nợ)</option>
                  <option value="Nhận hàng, chưa có hóa đơn (Ghi giá tạm tính)">Nhận hàng, chưa có hóa đơn (Ghi giá tạm tính)</option>
                  <option value="Giao hàng + Xuất hóa đơn (Ghi doanh thu & giá vốn)">Giao hàng + Xuất hóa đơn (Ghi DT & GV)</option>
                  <option value="Thanh toán / Thu tiền công nợ (Không ghi lại DT/CP)">Thanh toán / Thu tiền (Chỉ tất toán công nợ/tiền)</option>
                  <option value="Khóa sổ cuối kỳ (Điều chỉnh thuế & kết chuyển)">Khóa sổ cuối kỳ (Điều chỉnh thuế & kết chuyển)</option>
                </select>
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1">
                Giải thích ngắn của sinh viên ("Chứng từ cho biết điều gì, vì sao ghi Nợ/Có TK này, số tiền lấy từ đâu?"):
              </label>
              <textarea
                rows={3}
                value={work.analysisExplanation}
                onChange={(e) => updateField('analysisExplanation', e.target.value)}
                placeholder="Trình bày lập luận kế toán của bạn để giảng viên đọc và chấm rubric..."
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </section>

          {/* BƯỚC C: LẬP BÚT TOÁN */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center">C</span>
                Bước C: Lập bút toán định khoản (Thông tư 99/2025/TT-BTC)
              </h3>
              <span className="text-[11px] text-slate-500">
                Hỗ trợ nhập 10000000 hoặc 10.000.000
              </span>
            </div>

            <JournalEntryBuilder
              events={work.events}
              onChangeEvents={(newEvs) => updateField('events', newEvs)}
            />
          </section>

          {/* BƯỚC D: XỬ LÝ THUẾ & NỘP BÀI */}
          <section className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center">D</span>
              Bước D: Xử lý thuế GTGT / TNDN & Nộp bài chấm tự động
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Xác định thuế suất GTGT / Trạng thái thuế:
                </label>
                <select
                  value={work.vatRateSelected}
                  onChange={(e) => updateField('vatRateSelected', e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 bg-white"
                >
                  <option value="">-- Chọn kết luận thuế (Không ép chọn nếu thiếu dữ kiện) --</option>
                  <option value="8%">Thuế suất GTGT 8% (Đủ điều kiện NQ 204 & NĐ 174)</option>
                  <option value="10%">Thuế suất GTGT 10% (Hàng hóa thông thường / Loại trừ giảm)</option>
                  <option value="5%">Thuế suất GTGT 5%</option>
                  <option value="0%">Thuế suất GTGT 0%</option>
                  <option value="KCT">Không chịu thuế GTGT</option>
                  <option value="KhongKhauTru">Không đủ điều kiện khấu trừ GTGT đầu vào</option>
                  <option value="TNDN">Nghiệp vụ xác định / điều chỉnh Thuế TNDN</option>
                  <option value="ChuaDuCanCu">Chưa đủ căn cứ kết luận thuế</option>
                </select>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] text-slate-600 flex items-center">
                Lưu ý: Giải thích rõ đầu vào/đầu ra, chứng từ thanh toán không dùng tiền mặt (GTGT) và khoản điều chỉnh tăng/giảm chi phí không được trừ (TNDN).
              </div>
            </div>

            <div className="text-xs">
              <label className="block font-semibold text-slate-700 mb-1">
                Giải trình xử lý thuế GTGT & Thuế TNDN:
              </label>
              <textarea
                rows={3}
                value={work.taxExplanation}
                onChange={(e) => updateField('taxExplanation', e.target.value)}
                placeholder="VD: Thuế GTGT đầu vào 800.000đ đủ điều kiện khấu trừ vì có HĐ hợp pháp và trả chậm qua ngân hàng. Chi phí phạt VPHC 5tr không được trừ khi tính thuế TNDN..."
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {/* Các nút hành động nộp bài */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetWork}
                className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" /> Làm lại từ đầu
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-md flex items-center gap-2 transition"
              >
                <CheckCircle2 className="w-4 h-4" />
                {work.submitted ? `Nộp lại bài làm (Lần ${(work.attempts || 0) + 1})` : 'Nộp bài & Kiểm tra đáp án'}
              </button>
            </div>
          </section>

          {/* KẾT QUẢ CHẤM ĐIỂM & PHẢN HỒI LỖI SAU KHI NỘP */}
          {work.submitted && work.lastEvaluation && (
            <section className="bg-white border-2 border-indigo-200 rounded-xl p-5 shadow-md space-y-4">
              {/* Nếu là chế độ nhóm chưa mở khóa lời giải */}
              {!canRevealAnswers ? (
                <div className="p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-indigo-600 mx-auto" />
                  <h4 className="text-base font-bold text-indigo-950">
                    Đã ghi nhận bài nộp của nhóm lúc {work.submittedAt}
                  </h4>
                  <p className="text-xs text-indigo-800 max-w-lg mx-auto">
                    Theo cấu hình chế độ giao bài nhóm, điểm số chi tiết và lời giải chuẩn đang được ẩn trên màn hình sinh viên cho đến khi giảng viên duyệt/trả bài. Hãy xuất file JSON hoặc CSV/PDF ở thanh công cụ phía trên để nộp cho giảng viên.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                        Kết quả đối chiếu tự động (Lần nộp #{work.attempts})
                      </span>
                      <h4 className="text-xl font-extrabold text-slate-900 mt-0.5">
                        Điểm ước tính: {work.lastEvaluation.totalScore} / 100 điểm
                      </h4>
                      <p className="text-xs text-slate-500 mt-0.5">{work.lastEvaluation.statusLabel}</p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-center">
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200">
                        <div className="text-slate-500">Đọc CT</div>
                        <div className="font-bold text-slate-900">{work.lastEvaluation.breakdown.reading}/{rubric.reading}</div>
                      </div>
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200">
                        <div className="text-slate-500">Định khoản</div>
                        <div className="font-bold text-slate-900">{work.lastEvaluation.breakdown.entries}/{rubric.entries}</div>
                      </div>
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200">
                        <div className="text-slate-500">Thuế</div>
                        <div className="font-bold text-slate-900">{work.lastEvaluation.breakdown.tax}/{rubric.tax}</div>
                      </div>
                      <div className="bg-slate-50 px-2.5 py-1.5 rounded border border-slate-200">
                        <div className="text-slate-500">Giải thích</div>
                        <div className="font-bold text-slate-900">{work.lastEvaluation.breakdown.misa}/{rubric.misa}</div>
                      </div>
                    </div>
                  </div>

                  {/* Danh sách điểm làm tốt */}
                  {work.lastEvaluation.highlights.length > 0 && (
                    <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-xs space-y-1">
                      <div className="font-bold text-emerald-900 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Điểm đã thực hiện chính xác:
                      </div>
                      <ul className="list-disc pl-5 text-emerald-800 space-y-1">
                        {work.lastEvaluation.highlights.map((h, i) => (
                          <li key={i}>{h}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Danh sách lỗi cụ thể để sinh viên phân tích lại và nộp lần 2 */}
                  {work.lastEvaluation.errors.length > 0 && (
                    <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-xs space-y-1.5">
                      <div className="font-bold text-red-900 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        Các lỗi cần xem xét lại (Bạn có thể sửa ở Bước A–D phía trên và nộp lại lần 2):
                      </div>
                      <ul className="list-disc pl-5 text-red-800 space-y-1">
                        {work.lastEvaluation.errors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* LỜI GIẢI CHI TIẾT 2 PHẦN ĐỘC LẬP */}
                  {caseData.solution && (
                    <div className="space-y-3 pt-2 border-t border-slate-200">
                      <h5 className="text-sm font-bold text-slate-900">Đáp án tham chiếu & Căn cứ pháp lý</h5>

                      {/* Bút toán chuẩn */}
                      {caseData.solution.events?.length > 0 && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs space-y-2">
                          <div className="font-bold text-slate-800">Bút toán chuẩn đề xuất:</div>
                          {caseData.solution.events.map((ev, i) => (
                            <div key={i} className="bg-white border border-slate-200 rounded p-2.5">
                              <div className="font-semibold text-indigo-800 mb-1">{ev.title}</div>
                              <table className="w-full text-xs">
                                <tbody>
                                  {ev.lines.map((l, j) => (
                                    <tr key={j} className="border-t border-slate-100 first:border-0">
                                      <td className="py-1 font-bold w-12">{l.side}</td>
                                      <td className="py-1 font-mono font-bold text-slate-900 w-20">TK {l.account}</td>
                                      <td className="py-1 text-right font-mono font-bold tabular-nums w-32">{formatVnd(l.amount)}</td>
                                      <td className="py-1 pl-3 text-slate-600">{l.memo}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Hai mục độc lập: Ghi nhận kế toán & Xử lý thuế */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="bg-blue-50/60 border border-blue-200 rounded-lg p-3 space-y-1">
                          <div className="font-bold text-blue-950 uppercase">1. Ghi nhận kế toán (TT 99/2025/TT-BTC)</div>
                          <p className="text-slate-800 whitespace-pre-line leading-relaxed">
                            {caseData.solution.accountingExplanation}
                          </p>
                        </div>
                        <div className="bg-amber-50/60 border border-amber-200 rounded-lg p-3 space-y-1">
                          <div className="font-bold text-amber-950 uppercase">2. Xử lý thuế (GTGT & TNDN)</div>
                          <p className="text-slate-800 whitespace-pre-line leading-relaxed">
                            {caseData.solution.taxExplanation}
                          </p>
                        </div>
                      </div>

                      {/* Nguồn pháp lý lưu theo từng nhận định */}
                      {caseData.solution.sources && caseData.solution.sources.length > 0 && (
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 text-xs">
                          <div className="font-bold text-slate-800 mb-1">Căn cứ văn bản pháp lý đối chiếu:</div>
                          <ul className="space-y-1">
                            {caseData.solution.sources.map((src, i) => (
                              <li key={i} className="flex flex-wrap items-center gap-1.5 text-slate-700">
                                <span className="font-semibold text-indigo-800">• {src.code}:</span>
                                <span>{src.detail}</span>
                                {src.url && (
                                  <a
                                    href={src.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-indigo-600 hover:underline inline-flex items-center gap-0.5"
                                  >
                                    [Nguồn] <ExternalLink className="w-3 h-3" />
                                  </a>
                                )}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </section>
          )}

          {/* BƯỚC E: CHUYỂN SANG MISA AMIS KẾ TOÁN (Mở sau khi nộp bài hoặc khi giảng viên mở) */}
          {(showMisaStep || isTeacherUnlocked) && caseData.solution?.misaGuide && (
            <section className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-xl p-5 shadow-lg space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
                <h3 className="text-sm font-bold flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-emerald-500 text-slate-950 text-xs font-extrabold flex items-center justify-center">
                    E
                  </span>
                  Bước E: Hướng dẫn nhập liệu & đối chiếu trên MISA AMIS Kế toán
                </h3>
                <span className="text-[11px] px-2.5 py-0.5 rounded bg-white/10 text-emerald-300 font-semibold">
                  Bản đối chiếu quy trình (Không kết nối trực tiếp MISA)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="bg-white/10 rounded-lg p-2.5">
                  <span className="text-slate-300 block text-[11px]">Phân hệ thực hiện:</span>
                  <strong className="text-emerald-300 text-sm">{caseData.solution.misaGuide.module}</strong>
                </div>
                <div className="bg-white/10 rounded-lg p-2.5">
                  <span className="text-slate-300 block text-[11px]">Loại chứng từ chọn trên MISA:</span>
                  <strong className="text-white">{caseData.solution.misaGuide.docType}</strong>
                </div>
                {caseData.solution.misaGuide.docDate && (
                  <div className="bg-white/10 rounded-lg p-2.5">
                    <span className="text-slate-300 block text-[11px]">Ngày chứng từ / Ngày hạch toán:</span>
                    <strong>{caseData.solution.misaGuide.docDate} / {caseData.solution.misaGuide.postDate}</strong>
                  </div>
                )}
                {caseData.solution.misaGuide.partner && (
                  <div className="bg-white/10 rounded-lg p-2.5">
                    <span className="text-slate-300 block text-[11px]">Khách hàng / Nhà cung cấp:</span>
                    <strong>{caseData.solution.misaGuide.partner}</strong>
                  </div>
                )}
                {caseData.solution.misaGuide.warehouse && (
                  <div className="bg-white/10 rounded-lg p-2.5">
                    <span className="text-slate-300 block text-[11px]">Kho & Mã hàng:</span>
                    <strong>{caseData.solution.misaGuide.warehouse} | {caseData.solution.misaGuide.itemCode}</strong>
                  </div>
                )}
                <div className="bg-white/10 rounded-lg p-2.5">
                  <span className="text-slate-300 block text-[11px]">Tài khoản hạch toán tự động/chọn:</span>
                  <strong className="font-mono text-amber-300">{caseData.solution.misaGuide.accounts}</strong>
                </div>
                {caseData.solution.misaGuide.preTax && (
                  <div className="bg-white/10 rounded-lg p-2.5">
                    <span className="text-slate-300 block text-[11px]">Tiền chưa thuế / Thuế suất / Tiền thuế:</span>
                    <strong>
                      {caseData.solution.misaGuide.preTax} | {caseData.solution.misaGuide.vatRate} | {caseData.solution.misaGuide.vatAmount}
                    </strong>
                  </div>
                )}
                {caseData.solution.misaGuide.paymentMethod && (
                  <div className="bg-white/10 rounded-lg p-2.5">
                    <span className="text-slate-300 block text-[11px]">Phương thức thanh toán:</span>
                    <strong>{caseData.solution.misaGuide.paymentMethod}</strong>
                  </div>
                )}
              </div>

              {caseData.solution.misaGuide.autoGenWarning && (
                <div className="p-3 rounded-lg bg-amber-500/20 border border-amber-400/40 text-xs text-amber-100">
                  <strong className="text-amber-300 block mb-0.5">⚠ Tránh nhập trùng chứng từ tự động sinh trên MISA:</strong>
                  {caseData.solution.misaGuide.autoGenWarning}
                </div>
              )}

              {caseData.solution.misaGuide.checkLedger && (
                <div className="p-3 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-xs text-emerald-100">
                  <strong className="text-emerald-300 block mb-0.5">✓ Dữ liệu cần đối chiếu trên Sổ sách / Báo cáo MISA:</strong>
                  {caseData.solution.misaGuide.checkLedger}
                </div>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 8. COMPONENT CHẾ ĐỘ HỒ SƠ NHÓM LIÊN HOÀN (6 SỰ KIỆN KHỚP SỐ LIỆU)
// ============================================================================

function GroupWorkspace({
  groupState,
  setGroupState,
  isTeacherUnlocked,
  setIsTeacherUnlocked,
  notify,
  studentProfile,
  onAddTokensUsed
}) {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const currentStep = GROUP_MASTER_CASE.steps[activeStepIdx];

  const handleUpdateGroupHeader = (field, val) => {
    setGroupState((prev) => ({
      ...prev,
      [field]: val
    }));
  };

  const handleMemberChange = (idx, field, val) => {
    const members = [...(groupState.members || [])];
    members[idx] = { ...members[idx], [field]: val };
    setGroupState((prev) => ({ ...prev, members }));
  };

  const addMember = () => {
    setGroupState((prev) => ({
      ...prev,
      members: [...(prev.members || []), { name: '', roles: ['Đọc chứng từ'] }]
    }));
  };

  const toggleMemberRole = (mIdx, role) => {
    const members = [...(groupState.members || [])];
    const currentRoles = members[mIdx].roles || [];
    const nextRoles = currentRoles.includes(role)
      ? currentRoles.filter((r) => r !== role)
      : [...currentRoles, role];
    members[mIdx] = { ...members[mIdx], roles: nextRoles };
    setGroupState((prev) => ({ ...prev, members }));
  };

  const handleSaveStepWork = (stepCode, workObj) => {
    setGroupState((prev) => ({
      ...prev,
      stepWorks: {
        ...(prev.stepWorks || {}),
        [stepCode]: workObj
      }
    }));
  };

  const handleUpdateStepMeta = (stepCode, metaObj) => {
    setGroupState((prev) => ({
      ...prev,
      stepMetas: {
        ...(prev.stepMetas || {}),
        [stepCode]: metaObj
      }
    }));
  };

  // Xuất bài nộp nhóm dạng JSON (không lộ đáp án nội bộ)
  const exportGroupSubmissionJSON = () => {
    const payload = {
      exportType: 'XUONG_DINH_KHOAN_GROUP_SUBMISSION',
      exportedAt: new Date().toISOString(),
      groupCode: groupState.groupCode,
      groupName: groupState.groupName,
      members: groupState.members,
      caseId: GROUP_MASTER_CASE.id,
      stepWorks: groupState.stepWorks,
      stepMetas: groupState.stepMetas
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BaiNopNhom_${groupState.groupCode || 'NHOM01'}_T11_2026.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất file JSON bài nộp nhóm (giữ nguyên dấu tiếng Việt & số tiền).');
  };

  // Xuất CSV chuẩn Unicode UTF-8 có BOM (\uFEFF) để mở Excel không lỗi font tiếng Việt
  const exportGroupCSV = () => {
    const headers = [
      'Mã nhóm',
      'Tên nhóm',
      'Danh sách thành viên & Vai trò',
      'Mã nghiệp vụ',
      'Ngày chứng từ',
      'Người lập',
      'Người soát',
      'Lý do lựa chọn quan trọng',
      'Bút toán thực nộp',
      'Giải trình thuế',
      'Trạng thái nộp',
      'Thời điểm nộp',
      'Mục còn thiếu'
    ];

    const memberSummary = (groupState.members || [])
      .map((m) => `${m.name || 'Chưa nhập tên'} (${(m.roles || []).join(', ')})`)
      .join(' | ');

    const rows = GROUP_MASTER_CASE.steps.map((st) => {
      const w = groupState.stepWorks?.[st.code] || {};
      const m = groupState.stepMetas?.[st.code] || {};
      const entryText = (w.events || [])
        .map((ev) =>
          (ev.lines || [])
            .filter((l) => l.account || l.amountRaw)
            .map((l) => `${l.side} ${l.account}: ${l.amountRaw || 0}`)
            .join('; ')
        )
        .filter(Boolean)
        .join(' // ');

      const missingList = [];
      if (!w.submitted) missingList.push('Chưa nhấn nộp bước này');
      if (!entryText) missingList.push('Chưa nhập bút toán');
      if (!w.taxExplanation) missingList.push('Chưa giải trình thuế');
      if (!m.preparer) missingList.push('Thiếu tên người lập');

      return [
        groupState.groupCode || '',
        groupState.groupName || '',
        memberSummary,
        st.code,
        st.date,
        m.preparer || '',
        m.reviewer || '',
        m.keyDecisionReason || '',
        entryText,
        w.taxExplanation || '',
        w.submitted ? 'Đã nộp' : 'Bản nháp',
        w.submittedAt || '',
        missingList.join('; ')
      ];
    });

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvContent = '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BaoCaoNhom_${groupState.groupCode || 'NHOM01'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất báo cáo CSV Unicode UTF-8 (có BOM mở chuẩn trong Excel).');
  };

  const submittedCount = GROUP_MASTER_CASE.steps.filter((st) => groupState.stepWorks?.[st.code]?.submitted).length;

  return (
    <div className="space-y-5">
      {/* Header Hồ sơ nhóm & Phân vai */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <span className="px-2.5 py-0.5 rounded bg-indigo-100 text-indigo-800 text-xs font-bold">
              HỒ SƠ NHÓM LIÊN HOÀN (6 SỰ KIỆN KHỚP SỐ LIỆU)
            </span>
            <h2 className="text-lg font-bold text-slate-900 mt-1">{GROUP_MASTER_CASE.title}</h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Doanh nghiệp: <strong>{GROUP_MASTER_CASE.company.name}</strong> | MST: {GROUP_MASTER_CASE.company.mst} | {GROUP_MASTER_CASE.company.regime}
            </p>
          </div>

          {/* Thanh xuất bài nộp & In PDF */}
          <div className="flex flex-wrap items-center gap-2 no-print">
            <button
              type="button"
              onClick={exportGroupSubmissionJSON}
              className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Xuất bài nộp JSON
            </button>
            <button
              type="button"
              onClick={exportGroupCSV}
              className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" /> Xuất CSV (UTF-8)
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" /> In / Xuất PDF
            </button>
          </div>
        </div>

        {/* Dữ liệu dùng chung toàn chuỗi */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2.5 text-xs bg-slate-50 p-3 rounded-lg border border-slate-200">
          <div>
            <span className="text-slate-500 block">Nhà cung cấp chung:</span>
            <strong className="text-slate-900">{GROUP_MASTER_CASE.company.sharedEntities.supplier}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Khách hàng chung:</span>
            <strong className="text-slate-900">{GROUP_MASTER_CASE.company.sharedEntities.customer}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Kho & Mã hàng chung:</span>
            <strong className="text-slate-900">{GROUP_MASTER_CASE.company.sharedEntities.warehouse}</strong>
          </div>
          <div>
            <span className="text-slate-500 block">Vật tư hàng hóa (Tồn ĐK = 0):</span>
            <strong className="text-slate-900">{GROUP_MASTER_CASE.company.sharedEntities.product}</strong>
          </div>
        </div>

        {/* Quản lý Mã nhóm & Phân vai thành viên */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 space-y-2.5 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Mã nhóm thực hành:</label>
              <input
                type="text"
                value={groupState.groupCode || ''}
                onChange={(e) => handleUpdateGroupHeader('groupCode', e.target.value)}
                placeholder="VD: NHOM-01-K26"
                className="w-full border border-slate-300 rounded-lg px-3 py-2 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tên nhóm / Lớp học phần:</label>
              <input
                type="text"
                value={groupState.groupName || ''}
                onChange={(e) => handleUpdateGroupHeader('groupName', e.target.value)}
                placeholder="VD: Nhóm Kế toán Doanh nghiệp 01"
                className="w-full border border-slate-300 rounded-lg px-3 py-2"
              />
            </div>
            <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 flex items-center justify-between">
              <span>Tiến độ nộp chuỗi 6 nghiệp vụ:</span>
              <strong className="text-indigo-700">{submittedCount} / 6 sự kiện đã nộp</strong>
            </div>
            <div className="no-print">
              <button
                type="button"
                onClick={() => setIsTeacherUnlocked(!isTeacherUnlocked)}
                className={`w-full px-3 py-2 rounded-lg text-xs font-semibold border flex items-center justify-center gap-1.5 ${
                  isTeacherUnlocked
                    ? 'bg-amber-100 border-amber-300 text-amber-900'
                    : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {isTeacherUnlocked ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                {isTeacherUnlocked ? 'Giảng viên đã mở trả bài & lời giải' : 'Chế độ Sinh viên (Ẩn điểm/lời giải trước khi trả bài)'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800">Danh sách thành viên & Phân vai (Cho phép kiêm nhiều vai và luân phiên):</span>
              <button
                type="button"
                onClick={addMember}
                className="no-print px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-semibold"
              >
                + Thêm thành viên
              </button>
            </div>
            <div className="space-y-2">
              {(groupState.members || []).map((m, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2 p-2.5 bg-slate-50 border border-slate-200 rounded-lg">
                  <input
                    type="text"
                    value={m.name}
                    onChange={(e) => handleMemberChange(idx, 'name', e.target.value)}
                    placeholder={`Họ tên thành viên ${idx + 1}`}
                    className="border border-slate-300 bg-white rounded px-2.5 py-1.5 text-xs font-medium w-44"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {['Đọc chứng từ', 'Định khoản', 'Kiểm tra thuế', 'Đối chiếu MISA'].map((role) => {
                      const active = (m.roles || []).includes(role);
                      return (
                        <button
                          key={role}
                          type="button"
                          onClick={() => toggleMemberRole(idx, role)}
                          className={`px-2 py-1 rounded text-[11px] font-semibold transition ${
                            active
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                          }`}
                        >
                          {role}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Thanh chọn 6 sự kiện liên hoàn */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 no-print">
        {GROUP_MASTER_CASE.steps.map((st, idx) => {
          const isSubmitted = Boolean(groupState.stepWorks?.[st.code]?.submitted);
          const isActive = activeStepIdx === idx;
          return (
            <button
              key={st.code}
              type="button"
              onClick={() => setActiveStepIdx(idx)}
              className={`p-3 rounded-xl border text-left transition ${
                isActive
                  ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                  : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center justify-between text-[11px] font-bold mb-1">
                <span>{st.code} ({st.date})</span>
                {isSubmitted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}
              </div>
              <div className="text-xs font-semibold line-clamp-2">{st.title}</div>
            </button>
          );
        })}
      </div>

      {/* Không gian làm việc của sự kiện đang chọn */}
      <CaseWorkspace
        caseData={{
          ...currentStep,
          topic: `Hồ sơ nhóm • ${currentStep.code}`,
          verifiedStatus: 'verified',
          recognitionDate: currentStep.date,
          assumptions: GROUP_MASTER_CASE.company.taxAssumptions
        }}
        initialWork={groupState.stepWorks?.[currentStep.code]}
        onSaveWork={(w) => handleSaveStepWork(currentStep.code, w)}
        onSubmitWork={(w) => {
          handleSaveStepWork(currentStep.code, w);
          notify(`Đã nộp ${currentStep.code} vào hồ sơ nhóm ${groupState.groupCode || ''}.`);
        }}
        isGroupMode={true}
        groupMeta={groupState.stepMetas?.[currentStep.code] || {}}
        onUpdateGroupMeta={(meta) => handleUpdateStepMeta(currentStep.code, meta)}
        isTeacherUnlocked={isTeacherUnlocked}
        studentProfile={studentProfile}
        onAddTokensUsed={onAddTokensUsed}
      />
    </div>
  );
}

// ============================================================================
// 9. COMPONENT XƯỞNG SOẠN ĐỀ & DUYỆT BÀI DÀNH CHO GIẢNG VIÊN
// ============================================================================

function LecturerStudio({
  cases,
  setCases,
  notify,
  classProgressList = [],
  cloudSyncReady = false
}) {
  const [studioSubTab, setStudioSubTab] = useState('tracking'); // 'tracking' | 'authoring'
  const [selectedCaseId, setSelectedCaseId] = useState(cases[0]?.id || '');
  const [importedSubmission, setImportedSubmission] = useState(null);
  const [importedStudentReports, setImportedStudentReports] = useState([]);
  const [classFilter, setClassFilter] = useState('Tất cả');
  const [searchStudent, setSearchStudent] = useState('');
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const fileInputCasesRef = useRef(null);
  const fileInputSubRef = useRef(null);
  const fileInputProgressRef = useRef(null);

  const editingCase = cases.find((c) => c.id === selectedCaseId) || cases[0];

  // Gộp dữ liệu từ Cloud Firestore (realtime) và các file JSON tiến độ giảng viên nhập thủ công
  const mergedRoster = useMemo(() => {
    const map = new Map();
    for (const item of classProgressList) {
      const key = item.studentId || item.uid || item.id;
      if (key) map.set(key, { ...item, source: 'Cloud Realtime' });
    }
    for (const item of importedStudentReports) {
      const key = item.studentId || item.uid || item.id;
      if (key) {
        const existing = map.get(key);
        if (!existing || new Date(item.updatedAt || 0) >= new Date(existing.updatedAt || 0)) {
          map.set(key, { ...item, source: 'Nhập JSON' });
        }
      }
    }
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime()
    );
  }, [classProgressList, importedStudentReports]);

  const classNames = useMemo(
    () => ['Tất cả', ...new Set(mergedRoster.map((s) => s.className).filter(Boolean))],
    [mergedRoster]
  );

  const filteredRoster = useMemo(() => {
    return mergedRoster.filter((s) => {
      const okClass = classFilter === 'Tất cả' || s.className === classFilter;
      const q = searchStudent.trim().toLowerCase();
      const okQuery =
        !q ||
        (s.fullName || '').toLowerCase().includes(q) ||
        (s.studentId || '').toLowerCase().includes(q);
      return okClass && okQuery;
    });
  }, [mergedRoster, classFilter, searchStudent]);

  // Nhập file JSON báo cáo tiến độ cá nhân từ sinh viên (dự phòng khi chạy ngoại tuyến)
  const handleImportStudentProgressFiles = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    let loadedCount = 0;
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (evt) => {
        try {
          const parsed = JSON.parse(evt.target.result);
          if (parsed.studentId && parsed.fullName) {
            setImportedStudentReports((prev) => {
              const filtered = prev.filter((p) => p.studentId !== parsed.studentId);
              return [...filtered, parsed];
            });
            loadedCount += 1;
            if (loadedCount === files.length) {
              notify(`Đã nạp báo cáo tiến độ của ${loadedCount} sinh viên vào bảng theo dõi.`);
            }
          }
        } catch (err) {
          notify(`Lỗi đọc tệp ${file.name}`);
        }
      };
      reader.readAsText(file, 'utf-8');
    });
    e.target.value = '';
  };

  // Xuất bảng tổng hợp tiến độ & điểm toàn lớp ra CSV Unicode UTF-8 (mở chuẩn Excel)
  const exportClassProgressCSV = () => {
    const headers = [
      'MSSV',
      'Họ và tên',
      'Lớp học phần',
      'Email / Tài khoản',
      'Số bài đã mở/nháp',
      'Số bài đã nộp',
      'Điểm trung bình',
      'Chi tiết điểm từng bài',
      'Nhóm lỗi hay gặp',
      'Cập nhật gần nhất',
      'Nguồn dữ liệu'
    ];

    const rows = filteredRoster.map((st) => {
      const works = st.studentWorks || {};
      const entries = Object.entries(works);
      const submittedEntries = entries.filter(([, w]) => w?.submitted);
      const avgScore =
        submittedEntries.length > 0
          ? Math.round(
              submittedEntries.reduce((acc, [, w]) => acc + (w?.lastEvaluation?.totalScore || 0), 0) /
                submittedEntries.length
            )
          : 0;
      const detailScores = submittedEntries
        .map(([cId, w]) => {
          const cObj = cases.find((c) => c.id === cId);
          return `${cObj?.code || cId}: ${w?.lastEvaluation?.totalScore ?? 0}đ`;
        })
        .join('; ');
      const allTags = [
        ...new Set(submittedEntries.flatMap(([, w]) => w?.lastEvaluation?.errorTags || []))
      ].join('; ');

      return [
        st.studentId || '',
        st.fullName || '',
        st.className || '',
        st.email || '',
        entries.length,
        `${submittedEntries.length}/${cases.length}`,
        avgScore,
        detailScores,
        allTags,
        st.updatedAt ? new Date(st.updatedAt).toLocaleString('vi-VN') : '',
        st.source || ''
      ];
    });

    const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const csvContent =
      '\uFEFF' + [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\r\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TienDoLop_XuongDinhKhoan_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất Bảng theo dõi tiến độ & điểm toàn lớp (CSV UTF-8).');
  };

  const handleCreateNewCase = () => {
    const newId = `CASE-CUSTOM-${Date.now()}`;
    const nextNum = cases.length + 1;
    const newCase = {
      id: newId,
      code: `TH-${String(nextNum).padStart(2, '0')}`,
      title: `Tình huống mới #${nextNum} (Soạn thảo bởi giảng viên)`,
      topic: 'Tình huống tùy chỉnh',
      level: 'Trung bình',
      verifiedStatus: 'needs_review',
      isIncompleteCase: false,
      date: '25/11/2026',
      recognitionDate: '25/11/2026',
      assumptions: [
        'Doanh nghiệp thương mại áp dụng Thông tư 99/2025/TT-BTC, phương pháp khấu trừ, kê khai thường xuyên.'
      ],
      narrative: 'Nhập mô tả tình huống nghiệp vụ tại đây...',
      documents: [
        {
          type: 'invoice',
          tabLabel: 'Hóa đơn GTGT mẫu',
          docNumber: '0009999',
          docDate: '25/11/2026',
          seller: 'Công ty Cung cấp Mẫu',
          buyer: 'Công ty TNHH Thương mại Minh Phát',
          paymentMethod: 'Chuyển khoản',
          items: [{ code: 'HH-NEW', name: 'Hàng hóa mẫu', unit: 'Cái', qty: 10, price: 1000000, amount: 10000000 }],
          subTotal: 10000000,
          vatRate: '8%',
          vatAmount: 800000,
          totalAmount: 10800000
        }
      ],
      expectedReading: {
        docDate: '25/11/2026',
        partner: 'Công ty Cung cấp Mẫu',
        subTotal: 10000000,
        vatAmount: 800000,
        totalAmount: 10800000,
        keyClue: 'Kiểm tra hóa đơn và chứng từ thanh toán.'
      },
      hints: ['Gợi ý 1: Đọc kỹ số tiền trên hóa đơn.', 'Gợi ý 2: Xác định tài khoản tăng/giảm.', 'Gợi ý 3: Lập bút toán Nợ/Có.'],
      rubric: { reading: 25, entries: 45, tax: 20, misa: 10 },
      solution: {
        events: [
          {
            id: 'ev_new_1',
            title: 'Định khoản chuẩn',
            lines: [
              { account: '156', side: 'Nợ', amount: 10000000, memo: 'Nhập kho hàng hóa' },
              { account: '1331', side: 'Nợ', amount: 800000, memo: 'Thuế GTGT đầu vào 8%' },
              { account: '331', side: 'Có', amount: 10800000, memo: 'Phải trả người bán' }
            ]
          }
        ],
        accountingExplanation: 'Giải thích ghi nhận kế toán theo Thông tư 99/2025/TT-BTC.',
        taxExplanation: 'Giải thích xử lý thuế GTGT/TNDN theo quy định 2026.',
        sources: [{ code: 'Thông tư 99/2025/TT-BTC', detail: 'Chế độ kế toán doanh nghiệp', url: 'https://www.mof.gov.vn' }],
        misaGuide: {
          module: 'Phân hệ Mua hàng',
          docType: 'Chứng từ mua hàng nhập kho',
          accounts: 'Nợ 156, Nợ 1331 / Có 331'
        }
      }
    };
    setCases([...cases, newCase]);
    setSelectedCaseId(newId);
    notify('Đã tạo tình huống mới ở trạng thái "Chờ giảng viên xác minh".');
  };

  const updateEditingCase = (updater) => {
    setCases((prev) => prev.map((c) => (c.id === editingCase.id ? updater(c) : c)));
  };

  // Xuất bộ đề đầy đủ (kèm đáp án & rubric) cho giảng viên lưu trữ
  const exportFullCasesJSON = () => {
    const payload = {
      schema: 'XUONG_DINH_KHOAN_FULL_DATASET_V1',
      exportedAt: new Date().toISOString(),
      cases
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BoDeDayDu_GiangVien_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất bộ đề đầy đủ (bao gồm đáp án & rubric) cho giảng viên.');
  };

  // Xuất JSON giao đề nhóm đã LOẠI BỎ SẠCH đáp án và rubric nội bộ
  const exportSanitizedAssignmentJSON = () => {
    const sanitizedCases = cases.map(({ solution, expectedReading, missingInfoKeywords, hints, ...publicFields }) => ({
      ...publicFields,
      rubricSummary: {
        reading: publicFields.rubric?.reading || 25,
        entries: publicFields.rubric?.entries || 45,
        tax: publicFields.rubric?.tax || 20,
        misa: publicFields.rubric?.misa || 10
      }
    }));

    const sanitizedGroupSteps = GROUP_MASTER_CASE.steps.map(({ solution, ...publicStep }) => publicStep);

    const payload = {
      schema: 'XUONG_DINH_KHOAN_STUDENT_ASSIGNMENT_NO_ANSWERS',
      exportedAt: new Date().toISOString(),
      note: 'File giao bài phía học viên: Đã loại bỏ toàn bộ đáp án chuẩn (solution), từ khóa chấm và rubric nội bộ.',
      cases: sanitizedCases,
      groupCase: {
        ...GROUP_MASTER_CASE,
        steps: sanitizedGroupSteps
      }
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DeGiaoNhom_KhongDapAn_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất file giao đề nhóm (Đã loại sạch solution & đáp án nội bộ).');
  };

  // Nhập bộ đề JSON (có kiểm tra cấu trúc trường)
  const handleImportCasesFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        const list = Array.isArray(parsed) ? parsed : parsed.cases;
        if (!Array.isArray(list) || list.length === 0) {
          notify('Lỗi: File JSON không chứa danh sách tình huống (mảng cases) hợp lệ.');
          return;
        }
        for (const item of list) {
          if (!item.id || !item.title || !item.narrative) {
            notify('Lỗi kiểm tra dữ liệu: Thiếu trường bắt buộc (id, title hoặc narrative) trong bộ đề.');
            return;
          }
        }
        setCases(list);
        setSelectedCaseId(list[0].id);
        notify(`Đã nhập thành công ${list.length} tình huống từ file JSON.`);
      } catch (err) {
        notify('Lỗi đọc file JSON: Định dạng tệp không hợp lệ.');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  // Nhập bài nộp JSON của sinh viên/nhóm để giảng viên chấm đối chiếu
  const handleImportSubmissionFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      try {
        const parsed = JSON.parse(evt.target.result);
        if (!parsed.stepWorks && !parsed.events) {
          notify('File JSON không đúng định dạng bài nộp của Xưởng định khoản.');
          return;
        }
        setImportedSubmission(parsed);
        notify(`Đã nạp bài nộp của nhóm "${parsed.groupCode || 'Sinh viên'}" để đối chiếu.`);
      } catch (err) {
        notify('Lỗi đọc file bài nộp JSON.');
      }
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  return (
    <div className="space-y-5">
      {/* Thanh chuyển 2 phân khu của Giảng viên */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Không gian Quản lý Lớp học & Soạn đề (Giảng viên)</h2>
          <p className="text-xs text-slate-600">
            Theo dõi sinh viên vào làm bài theo thời gian thực, thống kê điểm/lỗi sai cả lớp và biên tập bộ đề.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setStudioSubTab('tracking')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
              studioSubTab === 'tracking'
                ? 'bg-indigo-600 text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Users className="w-4 h-4" /> Theo dõi tiến độ sinh viên ({mergedRoster.length})
          </button>
          <button
            type="button"
            onClick={() => setStudioSubTab('authoring')}
            className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition ${
              studioSubTab === 'authoring'
                ? 'bg-slate-900 text-white shadow'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Settings className="w-4 h-4" /> Biên tập đề & Kiểm duyệt ({cases.length})
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* PHÂN KHU 1: BẢNG THEO DÕI TIẾN ĐỘ SINH VIÊN TOÀN LỚP                */}
      {/* =================================================================== */}
      {studioSubTab === 'tracking' && (
        <div className="space-y-4">
          {/* Thẻ chỉ số tổng quan & Thanh công cụ lọc/xuất */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span
                  className={`px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 ${
                    cloudSyncReady
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {cloudSyncReady ? (
                    <>
                      <Wifi className="w-3.5 h-3.5" /> Đang lắng nghe Cloud Realtime
                    </>
                  ) : (
                    <>
                      <WifiOff className="w-3.5 h-3.5" /> Chế độ thu thập JSON thủ công (Chưa bật Cloud)
                    </>
                  )}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fileInputProgressRef.current?.click()}
                  className="px-3 py-2 rounded-lg bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-900 text-xs font-bold flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" /> Nhập nhiều file Tiến độ SV (.json)
                </button>
                <input
                  ref={fileInputProgressRef}
                  type="file"
                  accept=".json"
                  multiple
                  onChange={handleImportStudentProgressFiles}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={exportClassProgressCSV}
                  className="px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Xuất Bảng điểm lớp (CSV Excel)
                </button>
              </div>
            </div>

            {/* 4 Thẻ thống kê nhanh */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                <div className="text-slate-500">Tổng sinh viên đã vào Xưởng</div>
                <div className="text-2xl font-black text-slate-900 mt-1">{filteredRoster.length}</div>
              </div>
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                <div className="text-emerald-700">Đã nộp ít nhất 1 tình huống</div>
                <div className="text-2xl font-black text-emerald-900 mt-1">
                  {
                    filteredRoster.filter((s) =>
                      Object.values(s.studentWorks || {}).some((w) => w?.submitted)
                    ).length
                  }
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-indigo-50 border border-indigo-200">
                <div className="text-indigo-700">Tổng lượt bài đã nộp</div>
                <div className="text-2xl font-black text-indigo-900 mt-1">
                  {filteredRoster.reduce(
                    (acc, s) =>
                      acc + Object.values(s.studentWorks || {}).filter((w) => w?.submitted).length,
                    0
                  )}
                </div>
              </div>
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                <div className="text-amber-800">Hoạt động trong 30 phút qua</div>
                <div className="text-2xl font-black text-amber-950 mt-1">
                  {
                    filteredRoster.filter(
                      (s) => s.updatedAt && Date.now() - new Date(s.updatedAt).getTime() <= 30 * 60 * 1000
                    ).length
                  }
                </div>
              </div>
            </div>

            {/* Bộ lọc lớp & tìm kiếm MSSV */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="font-bold text-slate-700">Lọc theo lớp:</span>
                {classNames.map((cn) => (
                  <button
                    key={cn}
                    type="button"
                    onClick={() => setClassFilter(cn)}
                    className={`px-3 py-1.5 rounded-lg font-semibold ${
                      classFilter === cn
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cn}
                  </button>
                ))}
              </div>
              <div className="w-full sm:w-64">
                <input
                  type="text"
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  placeholder="Tìm theo Họ tên hoặc MSSV..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>

            {/* Bảng danh sách sinh viên & tiến độ chi tiết */}
            {filteredRoster.length === 0 ? (
              <div className="p-8 text-center bg-slate-50 border border-dashed border-slate-300 rounded-xl text-xs text-slate-600 space-y-2">
                <p className="font-bold text-slate-800 text-sm">Chưa ghi nhận dữ liệu sinh viên nào trong danh sách.</p>
                <p>
                  Khi sinh viên đăng nhập ở Cổng xác thực và bắt đầu làm bài, tiến độ sẽ tự động cập nhật tại đây (nếu bật Cloud) hoặc sinh viên nhấn nút <strong>"Xuất báo cáo tiến độ (.json)"</strong> trên thanh công cụ để gửi cho giảng viên nạp vào bảng này.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="bg-slate-100 text-slate-700 border-b border-slate-200">
                      <th className="p-3 text-left">MSSV</th>
                      <th className="p-3 text-left">Họ tên sinh viên</th>
                      <th className="p-3 text-left">Lớp</th>
                      <th className="p-3 text-center">Tiến độ ({cases.length} bài)</th>
                      <th className="p-3 text-right">Điểm TB</th>
                      <th className="p-3 text-left">Lỗi cần lưu ý</th>
                      <th className="p-3 text-right">Cập nhật lúc</th>
                      <th className="p-3 text-center">Chi tiết</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredRoster.map((st, idx) => {
                      const works = st.studentWorks || {};
                      const submittedList = Object.values(works).filter((w) => w?.submitted);
                      const draftCount = Object.values(works).filter((w) => !w?.submitted).length;
                      const avgScore =
                        submittedList.length > 0
                          ? Math.round(
                              submittedList.reduce(
                                (acc, w) => acc + (w?.lastEvaluation?.totalScore || 0),
                                0
                              ) / submittedList.length
                            )
                          : null;
                      const tags = [
                        ...new Set(submittedList.flatMap((w) => w?.lastEvaluation?.errorTags || []))
                      ];

                      return (
                        <tr key={st.studentId || idx} className="hover:bg-slate-50">
                          <td className="p-3 font-mono font-bold text-slate-900">{st.studentId}</td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900">{st.fullName}</div>
                            {st.email && <div className="text-[11px] text-slate-500">{st.email}</div>}
                          </td>
                          <td className="p-3">{st.className || '—'}</td>
                          <td className="p-3 text-center">
                            <div className="inline-flex items-center gap-1.5">
                              <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                                Đã nộp: {submittedList.length}/{cases.length}
                              </span>
                              {draftCount > 0 && (
                                <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                                  Nháp: {draftCount}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-3 text-right font-extrabold text-indigo-700 tabular-nums">
                            {avgScore !== null ? `${avgScore}/100` : '—'}
                          </td>
                          <td className="p-3">
                            {tags.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {tags.slice(0, 2).map((t) => (
                                  <span
                                    key={t}
                                    className="px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200 text-[10px] font-semibold"
                                  >
                                    {t}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-slate-400">Chưa có lỗi</span>
                            )}
                          </td>
                          <td className="p-3 text-right text-slate-500">
                            {st.updatedAt ? new Date(st.updatedAt).toLocaleString('vi-VN') : '—'}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => setSelectedStudentDetail(st)}
                              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-white font-semibold"
                            >
                              Xem bài
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Khung xem chi tiết từng bài làm của sinh viên được chọn */}
            {selectedStudentDetail && (
              <div className="bg-indigo-50/70 border-2 border-indigo-200 rounded-xl p-4 space-y-3 text-xs">
                <div className="flex items-center justify-between border-b border-indigo-200 pb-2">
                  <div>
                    <span className="font-bold text-indigo-900 text-sm">
                      Chi tiết bài làm: {selectedStudentDetail.fullName} ({selectedStudentDetail.studentId})
                    </span>
                    <span className="ml-2 text-slate-600">Lớp: {selectedStudentDetail.className || '—'}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedStudentDetail(null)}
                    className="px-2.5 py-1 rounded bg-white border border-slate-300 font-semibold hover:bg-slate-100"
                  >
                    Đóng chi tiết
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                  {cases.map((c) => {
                    const w = selectedStudentDetail.studentWorks?.[c.id];
                    return (
                      <div key={c.id} className="bg-white border border-slate-200 rounded-lg p-3 space-y-1">
                        <div className="flex items-center justify-between font-bold">
                          <span>{c.code}</span>
                          {w?.submitted ? (
                            <span className="text-emerald-700">{w.lastEvaluation?.totalScore ?? 0}/100đ</span>
                          ) : w ? (
                            <span className="text-amber-700">Đang làm nháp</span>
                          ) : (
                            <span className="text-slate-400">Chưa mở</span>
                          )}
                        </div>
                        <div className="text-slate-700 line-clamp-1">{c.title}</div>
                        {w?.analysisExplanation && (
                          <div className="text-[11px] text-slate-600 bg-slate-50 p-1.5 rounded italic line-clamp-2">
                            Giải thích: "{w.analysisExplanation}"
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* PHÂN KHU 2: XƯỞNG SOẠN ĐỀ & KIỂM DUYỆT                              */}
      {/* =================================================================== */}
      {studioSubTab === 'authoring' && (
        <>
          {/* Thanh công cụ Giảng viên */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Biên tập tình huống & Xuất/Nhập bộ đề</h3>
              <p className="text-xs text-slate-600">
                Cấu hình tình huống, giả định, chứng từ mô phỏng, bút toán chuẩn, nguồn pháp lý 2026 và xuất/nhập JSON.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCreateNewCase}
                className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" /> + Tạo tình huống mới
              </button>
              <button
                type="button"
                onClick={exportSanitizedAssignmentJSON}
                className="px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Xuất đề nhóm (Ẩn đáp án)
              </button>
              <button
                type="button"
                onClick={exportFullCasesJSON}
                className="px-3 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" /> Xuất bộ đề đầy đủ (GV)
              </button>
              <button
                type="button"
                onClick={() => fileInputCasesRef.current?.click()}
                className="px-3 py-2 rounded-lg bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" /> Nhập bộ đề JSON
              </button>
              <input ref={fileInputCasesRef} type="file" accept=".json" onChange={handleImportCasesFile} className="hidden" />

              <button
                type="button"
                onClick={() => fileInputSubRef.current?.click()}
                className="px-3 py-2 rounded-lg bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" /> Nhập bài nộp Nhóm
              </button>
              <input ref={fileInputSubRef} type="file" accept=".json" onChange={handleImportSubmissionFile} className="hidden" />
            </div>
          </div>

          {/* Khu vực đối chiếu bài nộp sinh viên/nhóm nếu giảng viên vừa nhập file */}
          {importedSubmission && (
            <div className="bg-emerald-50 border-2 border-emerald-300 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase text-emerald-800">Đối chiếu bài nộp đã nhập</span>
                  <h3 className="text-base font-bold text-slate-900">
                    Nhóm: {importedSubmission.groupCode || 'Chưa đặt mã'} — {importedSubmission.groupName || ''}
                  </h3>
                  <p className="text-xs text-slate-600">Thời điểm xuất: {importedSubmission.exportedAt}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setImportedSubmission(null)}
                  className="text-xs text-slate-600 hover:text-red-600 font-semibold"
                >
                  Đóng khung đối chiếu
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                {GROUP_MASTER_CASE.steps.map((st) => {
                  const stWork = importedSubmission.stepWorks?.[st.code];
                  const stMeta = importedSubmission.stepMetas?.[st.code] || {};
                  const evalResult = stWork ? evaluateSubmission(st, stWork) : null;
                  return (
                    <div key={st.code} className="bg-white border border-emerald-200 rounded-lg p-3 space-y-1.5">
                      <div className="flex items-center justify-between font-bold">
                        <span>{st.code}: {st.title}</span>
                        <span className="text-emerald-700">{evalResult ? `${evalResult.totalScore}/100đ` : 'Chưa làm'}</span>
                      </div>
                      <div className="text-slate-500">
                        Người lập: <strong>{stMeta.preparer || '—'}</strong> | Người soát: <strong>{stMeta.reviewer || '—'}</strong>
                      </div>
                      {stWork?.events && (
                        <div className="bg-slate-50 p-2 rounded font-mono text-[11px]">
                          {stWork.events.map((ev, i) =>
                            (ev.lines || [])
                              .filter((l) => l.account || l.amountRaw)
                              .map((l, j) => (
                                <div key={`${i}-${j}`}>
                                  {l.side} TK {l.account}: {l.amountRaw}
                                </div>
                              ))
                          )}
                        </div>
                      )}
                      {stWork?.taxExplanation && (
                        <div className="text-slate-700 italic">Giải trình thuế: "{stWork.taxExplanation}"</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Trình chỉnh sửa đề bài */}
          {editingCase && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* Danh sách tình huống bên trái */}
              <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-3 space-y-1.5 max-h-[680px] overflow-y-auto">
                <div className="text-xs font-bold text-slate-700 px-2 py-1">Danh sách tình huống ({cases.length} bài):</div>
                {cases.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCaseId(c.id)}
                    className={`w-full text-left p-2.5 rounded-lg text-xs transition border ${
                      c.id === editingCase.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold mb-0.5">
                      <span>{c.code} • {c.topic}</span>
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] ${
                          c.verifiedStatus === 'verified' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                        }`}
                      >
                        {c.verifiedStatus === 'verified' ? 'Đã duyệt' : 'Chờ duyệt'}
                      </span>
                    </div>
                    <div className="line-clamp-1 font-medium">{c.title}</div>
                  </button>
                ))}
              </div>

              {/* Form biên tập chi tiết bên phải */}
              <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 space-y-4 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <h3 className="text-sm font-bold text-slate-900">Biên tập: {editingCase.code}</h3>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        updateEditingCase((c) => ({
                          ...c,
                          verifiedStatus: c.verifiedStatus === 'verified' ? 'needs_review' : 'verified'
                        }));
                        notify('Đã cập nhật trạng thái kiểm duyệt của tình huống.');
                      }}
                      className={`px-3 py-1.5 rounded-lg font-bold flex items-center gap-1.5 ${
                        editingCase.verifiedStatus === 'verified'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                      {editingCase.verifiedStatus === 'verified' ? 'Trạng thái: Đã xác minh' : 'Duyệt sang "Đã xác minh"'}
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Tiêu đề tình huống:</label>
                    <input
                      type="text"
                      value={editingCase.title}
                      onChange={(e) => updateEditingCase((c) => ({ ...c, title: e.target.value }))}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Ngày chứng từ / Ngày ghi nhận:</label>
                    <input
                      type="text"
                      value={editingCase.date}
                      onChange={(e) => updateEditingCase((c) => ({ ...c, date: e.target.value, recognitionDate: e.target.value }))}
                      className="w-full border border-slate-300 rounded-lg px-3 py-2"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Nội dung mô tả nghiệp vụ (Đề bài):</label>
                  <textarea
                    rows={3}
                    value={editingCase.narrative}
                    onChange={(e) => updateEditingCase((c) => ({ ...c, narrative: e.target.value }))}
                    className="w-full border border-slate-300 rounded-lg p-2.5"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Giả định & Dữ liệu đầu kỳ (Mỗi dòng 1 giả định):</label>
                  <textarea
                    rows={3}
                    value={(editingCase.assumptions || []).join('\n')}
                    onChange={(e) =>
                      updateEditingCase((c) => ({
                        ...c,
                        assumptions: e.target.value.split('\n').filter(Boolean)
                      }))
                    }
                    className="w-full border border-slate-300 rounded-lg p-2.5"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Lời giải mục 1: Ghi nhận kế toán (TT 99/2025):</label>
                    <textarea
                      rows={4}
                      value={editingCase.solution?.accountingExplanation || ''}
                      onChange={(e) =>
                        updateEditingCase((c) => ({
                          ...c,
                          solution: { ...c.solution, accountingExplanation: e.target.value }
                        }))
                      }
                      className="w-full border border-slate-300 rounded-lg p-2.5"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Lời giải mục 2: Xử lý thuế (GTGT & TNDN):</label>
                    <textarea
                      rows={4}
                      value={editingCase.solution?.taxExplanation || ''}
                      onChange={(e) =>
                        updateEditingCase((c) => ({
                          ...c,
                          solution: { ...c.solution, taxExplanation: e.target.value }
                        }))
                      }
                      className="w-full border border-slate-300 rounded-lg p-2.5"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ============================================================================
// 10. ỨNG DỤNG CHÍNH: XƯỞNG ĐỊNH KHOẢN
// ============================================================================

export default function App() {
  const [activeTab, setActiveTab] = useState('practice'); // 'practice' | 'group' | 'lecturer' | 'legal'
  const [cases, setCases] = useState(INITIAL_CASES);
  const [selectedCaseId, setSelectedCaseId] = useState(null);
  const [topicFilter, setTopicFilter] = useState('Tất cả');
  const [levelFilter, setLevelFilter] = useState('Tất cả');

  // Trạng thái xác thực Firebase & Cổng nhập Gemini API Key cá nhân của sinh viên
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [studentProfile, setStudentProfile] = useState(null);
  const [sessionTokensUsed, setSessionTokensUsed] = useState(0);

  // Lưu bài làm & lịch sử luyện tập cá nhân
  const [studentWorks, setStudentWorks] = useState({});
  const [practiceHistory, setPracticeHistory] = useState([]);

  // Lưu trạng thái Hồ sơ nhóm liên hoàn
  const [groupState, setGroupState] = useState({
    groupCode: 'NHOM-01',
    groupName: 'Nhóm Thực hành Kế toán K26',
    members: [
      { name: 'Nguyễn Minh Anh', roles: ['Đọc chứng từ', 'Đối chiếu MISA'] },
      { name: 'Trần Hoàng Nam', roles: ['Định khoản', 'Kiểm tra thuế'] }
    ],
    stepWorks: {},
    stepMetas: {}
  });
  const [isTeacherUnlocked, setIsTeacherUnlocked] = useState(false);

  // Danh sách tiến độ sinh viên toàn lớp lắng nghe từ Firestore Public Roster
  const [classProgressList, setClassProgressList] = useState([]);

  // Thông báo trạng thái lưu localStorage & Toast thông báo
  const [storageStatus, setStorageStatus] = useState('checking'); // 'checking' | 'ok' | 'blocked'
  const [toastMsg, setToastMsg] = useState('');

  const notify = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // Khởi tạo phiên Firebase Auth (ẩn danh hoặc custom token)
  useEffect(() => {
    if (!auth) return;
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.warn('Khởi tạo Firebase Auth ẩn danh không thành công:', err);
      }
    };
    initAuth();
    const unsub = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
    });
    return () => unsub();
  }, []);

  // Đồng bộ tiến độ bài làm của sinh viên lên Firestore (cả bản riêng tư và bảng danh sách lớp công khai để GV theo dõi)
  useEffect(() => {
    if (!db || !firebaseUser || !studentProfile) return;
    const userDocRef = doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'progress', 'main');
    const unsub = onSnapshot(
      userDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          if (data.studentWorks) {
            setStudentWorks((prev) => ({ ...prev, ...data.studentWorks }));
          }
        }
      },
      (err) => {
        console.warn('Không thể đọc đồng bộ Firestore:', err);
      }
    );
    return () => unsub();
  }, [firebaseUser, studentProfile]);

  // Lắng nghe toàn bộ danh sách tiến độ sinh viên của lớp theo thời gian thực cho Giảng viên
  useEffect(() => {
    if (!db || !firebaseUser) return;
    const rosterColRef = collection(db, 'artifacts', appId, 'public', 'data', 'student_progress');
    const unsub = onSnapshot(
      rosterColRef,
      (snapshot) => {
        const list = [];
        snapshot.forEach((docSnap) => {
          list.push({ id: docSnap.id, ...docSnap.data() });
        });
        setClassProgressList(list);
      },
      (err) => {
        console.warn('Chưa đọc được bảng danh sách lớp Firestore:', err);
      }
    );
    return () => unsub();
  }, [firebaseUser]);

  const syncStudentToClassRoster = (profileObj, worksObj) => {
    if (!db || !firebaseUser || !profileObj) return;
    const rosterDocId = `${profileObj.studentId}_${firebaseUser.uid}`.replace(/[^a-zA-Z0-9_-]/g, '_');
    const rosterDocRef = doc(db, 'artifacts', appId, 'public', 'data', 'student_progress', rosterDocId);
    setDoc(
      rosterDocRef,
      {
        uid: firebaseUser.uid,
        fullName: profileObj.fullName,
        studentId: profileObj.studentId,
        className: profileObj.className || '',
        email: profileObj.email || '',
        studentWorks: worksObj,
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    ).catch(() => {});
  };

  const handleGoogleLogin = async () => {
    if (!auth) {
      notify('Môi trường trình duyệt hiện tại chưa cấu hình Google OAuth. Bạn vẫn có thể nhập MSSV và Gemini API Key cá nhân.');
      return;
    }
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      notify('Đã đăng nhập tài khoản Google thành công!');
    } catch (err) {
      notify(`Đăng nhập Google chưa hoàn tất (${err.code || 'Popup bị chặn'}). Bạn vẫn có thể nhập thông tin sinh viên trực tiếp.`);
    }
  };

  const handleCompleteGate = (profile) => {
    setStudentProfile(profile);
    try {
      const { apiKey, ...safeMeta } = profile;
      window.localStorage.setItem('xdk_student_meta_v1', JSON.stringify(safeMeta));
      if (apiKey) {
        if (profile.storageMode === 'local') {
          window.localStorage.setItem('xdk_student_gemini_key_v1', apiKey);
          window.sessionStorage.removeItem('xdk_student_gemini_key_v1');
        } else {
          window.sessionStorage.setItem('xdk_student_gemini_key_v1', apiKey);
          window.localStorage.removeItem('xdk_student_gemini_key_v1');
        }
      }
    } catch (e) {
      // Bỏ qua nếu storage bị chặn
    }
    notify(`Chào ${profile.fullName} (${profile.studentId}) đã vào Xưởng định khoản!`);
    syncStudentToClassRoster(profile, studentWorks);
  };

  const exportPersonalProgressJSON = () => {
    if (!studentProfile) return;
    const payload = {
      exportType: 'XUONG_DINH_KHOAN_STUDENT_PROGRESS',
      fullName: studentProfile.fullName,
      studentId: studentProfile.studentId,
      className: studentProfile.className || '',
      email: studentProfile.email || '',
      studentWorks,
      updatedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `TienDo_${studentProfile.studentId}_${studentProfile.fullName.replace(/\s+/g, '')}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Đã xuất tệp Báo cáo tiến độ cá nhân (.json) để gửi cho giảng viên.');
  };

  const handleClearKeyAndLogout = async () => {
    try {
      window.sessionStorage.removeItem('xdk_student_gemini_key_v1');
      window.localStorage.removeItem('xdk_student_gemini_key_v1');
      window.localStorage.removeItem('xdk_student_meta_v1');
    } catch (e) {
      // Bỏ qua
    }
    if (auth && firebaseUser && !firebaseUser.isAnonymous) {
      try {
        await signOut(auth);
      } catch (e) {
        // Bỏ qua
      }
    }
    setStudentProfile(null);
    setSessionTokensUsed(0);
  };

  // Khôi phục dữ liệu từ localStorage / sessionStorage khi mở ứng dụng
  useEffect(() => {
    try {
      const testKey = '__xdk_storage_test__';
      window.localStorage.setItem(testKey, '1');
      window.localStorage.removeItem(testKey);
      setStorageStatus('ok');

      const savedMeta = window.localStorage.getItem('xdk_student_meta_v1');
      const savedSessionKey = window.sessionStorage.getItem('xdk_student_gemini_key_v1');
      const savedLocalKey = window.localStorage.getItem('xdk_student_gemini_key_v1');
      if (savedMeta) {
        const parsedMeta = JSON.parse(savedMeta);
        const restoredKey = savedSessionKey || savedLocalKey || '';
        setStudentProfile({
          ...parsedMeta,
          apiKey: restoredKey,
          aiEnabled: Boolean(restoredKey)
        });
      }

      const savedWorks = window.localStorage.getItem('xdk_student_works_v1');
      if (savedWorks) setStudentWorks(JSON.parse(savedWorks));

      const savedHistory = window.localStorage.getItem('xdk_practice_history_v1');
      if (savedHistory) setPracticeHistory(JSON.parse(savedHistory));

      const savedGroup = window.localStorage.getItem('xdk_group_state_v1');
      if (savedGroup) setGroupState(JSON.parse(savedGroup));

      const savedCases = window.localStorage.getItem('xdk_custom_cases_v1');
      if (savedCases) setCases(JSON.parse(savedCases));
    } catch (e) {
      setStorageStatus('blocked');
    }
  }, []);

  // Tự động lưu nháp khi có thay đổi (localStorage + đồng bộ Firebase nếu đã đăng nhập)
  useEffect(() => {
    if (storageStatus === 'ok') {
      try {
        window.localStorage.setItem('xdk_student_works_v1', JSON.stringify(studentWorks));
      } catch (e) {
        setStorageStatus('blocked');
      }
    }
    if (db && firebaseUser && studentProfile) {
      const userDocRef = doc(db, 'artifacts', appId, 'users', firebaseUser.uid, 'progress', 'main');
      setDoc(
        userDocRef,
        {
          studentInfo: {
            fullName: studentProfile.fullName,
            studentId: studentProfile.studentId,
            className: studentProfile.className
          },
          studentWorks,
          updatedAt: new Date().toISOString()
        },
        { merge: true }
      ).catch(() => {});
      syncStudentToClassRoster(studentProfile, studentWorks);
    }
  }, [studentWorks, storageStatus, firebaseUser, studentProfile]);

  useEffect(() => {
    if (storageStatus !== 'ok') return;
    try {
      window.localStorage.setItem('xdk_practice_history_v1', JSON.stringify(practiceHistory));
    } catch (e) {
      setStorageStatus('blocked');
    }
  }, [practiceHistory, storageStatus]);

  useEffect(() => {
    if (storageStatus !== 'ok') return;
    try {
      window.localStorage.setItem('xdk_group_state_v1', JSON.stringify(groupState));
    } catch (e) {
      setStorageStatus('blocked');
    }
  }, [groupState, storageStatus]);

  useEffect(() => {
    if (storageStatus !== 'ok') return;
    try {
      window.localStorage.setItem('xdk_custom_cases_v1', JSON.stringify(cases));
    } catch (e) {
      setStorageStatus('blocked');
    }
  }, [cases, storageStatus]);

  // Mở thẳng Bài mẫu 01
  const handleStartSampleCase = () => {
    setActiveTab('practice');
    setSelectedCaseId('CASE-01');
  };

  // Thống kê nhóm lỗi hay gặp từ lịch sử luyện cá nhân
  const commonErrorStats = useMemo(() => {
    const counts = {};
    for (const h of practiceHistory) {
      for (const tag of h.errorTags || []) {
        counts[tag] = (counts[tag] || 0) + 1;
      }
    }
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [practiceHistory]);

  const topics = useMemo(() => ['Tất cả', ...new Set(cases.map((c) => c.topic))], [cases]);
  const filteredCases = useMemo(() => {
    return cases.filter((c) => {
      const okTopic = topicFilter === 'Tất cả' || c.topic === topicFilter;
      const okLevel = levelFilter === 'Tất cả' || c.level === levelFilter;
      return okTopic && okLevel;
    });
  }, [cases, topicFilter, levelFilter]);

  const activeCase = cases.find((c) => c.id === selectedCaseId) || null;

  // Hiển thị Cổng xác thực sinh viên & nhập Gemini API Key cá nhân trước khi vào Xưởng
  if (!studentProfile) {
    return (
      <StudentAuthGate
        firebaseUser={firebaseUser}
        onGoogleLogin={handleGoogleLogin}
        studentProfile={studentProfile}
        onCompleteGate={handleCompleteGate}
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 font-sans flex flex-col">
      {/* Thanh điều hướng trên cùng */}
      <header className="bg-slate-950 text-white shadow-md sticky top-0 z-40 no-print">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-400 text-slate-950 font-black flex items-center justify-center text-sm shadow">
              ĐK
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight">Xưởng định khoản</h1>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  TT 99/2025/TT-BTC
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Đọc chứng từ • Lập bút toán • Xử lý thuế 2026 • Đối chiếu MISA AMIS
              </p>
            </div>
          </div>

          {/* Nút hành động nhanh "Bắt đầu bài mẫu" & Thông tin tài khoản Gemini sinh viên */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/15 text-[11px] flex items-center gap-2">
              <div>
                <div className="font-bold text-white">
                  {studentProfile.fullName} ({studentProfile.studentId})
                </div>
                <div className="flex items-center gap-1.5 text-[10px]">
                  {studentProfile.aiEnabled ? (
                    <span className="text-emerald-300 flex items-center gap-1">
                      <Wifi className="w-3 h-3" /> Gemini cá nhân: Đang kết nối ({formatVnd(sessionTokensUsed)} tokens)
                    </span>
                  ) : (
                    <span className="text-amber-300 flex items-center gap-1">
                      <WifiOff className="w-3 h-3" /> Chế độ ngoại tuyến (Không tốn token)
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={handleClearKeyAndLogout}
                title="Xóa API Key cá nhân & Đăng xuất khỏi máy này"
                className="px-2 py-1 rounded bg-red-500/20 hover:bg-red-500/40 text-red-200 border border-red-400/30 font-semibold flex items-center gap-1"
              >
                <LogOut className="w-3 h-3" /> Xóa Key / Thoát
              </button>
            </div>

            <button
              type="button"
              onClick={exportPersonalProgressJSON}
              title="Xuất tệp tiến độ cá nhân để nộp cho giảng viên"
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs flex items-center gap-1.5 transition"
            >
              <Download className="w-3.5 h-3.5 text-emerald-300" /> Xuất tiến độ (.json)
            </button>

            <button
              type="button"
              onClick={handleStartSampleCase}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-1.5 transition"
            >
              <Play className="w-4 h-4 fill-slate-950" /> Bắt đầu bài mẫu
            </button>
          </div>
        </div>

        {/* 4 Chế độ làm việc chính */}
        <div className="max-w-7xl mx-auto px-4 flex overflow-x-auto gap-1 border-t border-slate-800/80 pt-1">
          {[
            { id: 'practice', label: '1. Luyện cá nhân (12 tình huống)', icon: BookOpen },
            { id: 'group', label: '2. Hồ sơ nhóm (Liên hoàn 6 NV)', icon: Users },
            { id: 'lecturer', label: `3. Quản lý lớp & Soạn đề (GV • ${classProgressList.length} SV)`, icon: Settings },
            { id: 'legal', label: '4. Tra cứu & Căn cứ pháp lý 2026', icon: Scale }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2.5 text-xs font-bold whitespace-nowrap flex items-center gap-1.5 border-b-2 transition ${
                  active
                    ? 'border-emerald-400 text-emerald-300 bg-white/5'
                    : 'border-transparent text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Banner minh bạch cơ chế lưu trữ trình duyệt */}
      <div className="bg-slate-200/80 border-b border-slate-300 px-4 py-1.5 text-[11px] text-slate-700 no-print">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-indigo-700 shrink-0" />
            {storageStatus === 'ok' ? (
              <span>
                <strong>Lưu trữ cục bộ:</strong> Bài nháp và lịch sử luyện tập được lưu tự động trên trình duyệt/máy này. Dùng nút <strong>Xuất JSON</strong> khi cần chuyển máy hoặc nộp bài cho giảng viên.
              </span>
            ) : (
              <span className="text-red-700 font-semibold">
                Cảnh báo: Trình duyệt đang chặn localStorage. Dữ liệu chỉ giữ trong phiên làm việc hiện tại — hãy tải file JSON ngay sau khi làm bài!
              </span>
            )}
          </div>
          <span className="text-slate-500">Đơn vị tính mặc định: VND</span>
        </div>
      </div>

      {/* Toast thông báo */}
      {toastMsg && (
        <div className="fixed bottom-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-2xl border border-slate-700 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* NỘI DUNG CHÍNH THEO TAB */}
      <main className="max-w-7xl w-full mx-auto px-4 py-6 flex-1">
        {/* ================================================================= */}
        {/* TAB 1: LUYỆN CÁ NHÂN                                              */}
        {/* ================================================================= */}
        {activeTab === 'practice' && (
          <>
            {activeCase ? (
              <CaseWorkspace
                caseData={activeCase}
                initialWork={studentWorks[activeCase.id]}
                studentProfile={studentProfile}
                onAddTokensUsed={(t) => setSessionTokensUsed((prev) => prev + t)}
                onSaveWork={(w) =>
                  setStudentWorks((prev) => ({
                    ...prev,
                    [activeCase.id]: w
                  }))
                }
                onSubmitWork={(w, evalRes) => {
                  setPracticeHistory((prev) => [
                    {
                      id: `hist_${Date.now()}`,
                      caseId: activeCase.id,
                      code: activeCase.code,
                      title: activeCase.title,
                      score: evalRes.totalScore,
                      errorTags: evalRes.errorTags,
                      submittedAt: w.submittedAt
                    },
                    ...prev
                  ]);
                  notify(`Đã chấm xong ${activeCase.code}: Đạt ${evalRes.totalScore}/100 điểm.`);
                }}
                onBack={() => setSelectedCaseId(null)}
              />
            ) : (
              <div className="space-y-6">
                {/* Banner giới thiệu mục tiêu đầu ra */}
                <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-md flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 max-w-2xl">
                    <span className="px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-bold">
                      Mục tiêu đầu ra thực hành kế toán
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold">
                      Tự giải thích được: “Chứng từ cho biết điều gì, vì sao ghi Nợ/Có tài khoản này, số tiền lấy từ đâu và sau đó nhập ở phân hệ nào trên MISA?”
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Cơ chế ẩn lời giải trên màn hình luyện tập chỉ phục vụ tự học từng bước (Đọc chứng từ → Phân tích → Định khoản → Thuế → Đối chiếu MISA), không dùng làm công cụ kiểm tra bảo mật.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleStartSampleCase}
                    className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm shadow-lg flex items-center gap-2 shrink-0"
                  >
                    <Play className="w-4 h-4 fill-slate-950" /> Mở ngay Bài mẫu 01
                  </button>
                </div>

                {/* Bộ lọc chủ đề & mức độ */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-bold text-slate-700">Chủ đề:</span>
                    {topics.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopicFilter(t)}
                        className={`px-3 py-1.5 rounded-lg font-semibold transition ${
                          topicFilter === t
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-bold text-slate-700">Mức độ:</span>
                    {['Tất cả', 'Cơ bản', 'Trung bình', 'Nâng cao'].map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevelFilter(lvl)}
                        className={`px-2.5 py-1.5 rounded-lg font-semibold ${
                          levelFilter === lvl
                            ? 'bg-indigo-600 text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lưới 12 tình huống độc lập */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {filteredCases.map((c) => {
                    const saved = studentWorks[c.id];
                    return (
                      <div
                        key={c.id}
                        className="bg-white border border-slate-200 hover:border-indigo-400 rounded-xl p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                      >
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-slate-900 text-white text-xs font-bold">
                              {c.code}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                                c.level === 'Cơ bản'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : c.level === 'Trung bình'
                                  ? 'bg-blue-50 text-blue-700'
                                  : 'bg-purple-50 text-purple-700'
                              }`}
                            >
                              {c.level}
                            </span>
                          </div>

                          <h3 className="text-sm font-bold text-slate-900 leading-snug">{c.title}</h3>
                          <p className="text-xs text-slate-600 line-clamp-3">{c.narrative}</p>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <span className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                              Ngày: {c.date}
                            </span>
                            <span
                              className={`text-[11px] px-2 py-0.5 rounded font-medium ${
                                c.verifiedStatus === 'verified'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-800'
                              }`}
                            >
                              {c.verifiedStatus === 'verified' ? 'Đã xác minh' : 'Chờ GV xác minh'}
                            </span>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                          {saved?.submitted ? (
                            <span className="text-xs font-bold text-emerald-700">
                              Đã nộp: {saved.lastEvaluation?.totalScore ?? 0}/100đ
                            </span>
                          ) : saved ? (
                            <span className="text-xs font-semibold text-amber-700">Đang lưu nháp</span>
                          ) : (
                            <span className="text-xs text-slate-400">Chưa làm</span>
                          )}

                          <button
                            type="button"
                            onClick={() => setSelectedCaseId(c.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1"
                          >
                            Vào làm bài <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Lịch sử luyện tập & Nhóm lỗi hay gặp */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" /> Nhóm lỗi hay gặp của bạn
                    </h3>
                    {commonErrorStats.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Chưa ghi nhận lỗi thống kê. Hãy hoàn thành và nộp bài luyện tập để hệ thống phân tích điểm yếu.
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {commonErrorStats.map(([tag, count]) => (
                          <div key={tag} className="flex items-center justify-between text-xs bg-red-50 border border-red-100 px-3 py-2 rounded-lg">
                            <span className="font-semibold text-red-900">{tag}</span>
                            <span className="px-2 py-0.5 rounded-full bg-red-600 text-white font-bold">{count} lần</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-indigo-600" /> Lịch sử nộp bài gần đây ({practiceHistory.length} lượt)
                    </h3>
                    {practiceHistory.length === 0 ? (
                      <p className="text-xs text-slate-500">Chưa có lượt nộp bài nào được lưu trên trình duyệt này.</p>
                    ) : (
                      <div className="overflow-x-auto max-h-48">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                              <th className="p-2 text-left">Bài</th>
                              <th className="p-2 text-left">Tên tình huống</th>
                              <th className="p-2 text-right">Điểm</th>
                              <th className="p-2 text-right">Thời gian</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {practiceHistory.slice(0, 10).map((h) => (
                              <tr key={h.id}>
                                <td className="p-2 font-bold">{h.code}</td>
                                <td className="p-2">{h.title}</td>
                                <td className="p-2 text-right font-extrabold text-emerald-700">{h.score}/100</td>
                                <td className="p-2 text-right text-slate-500">{h.submittedAt}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}

        {/* ================================================================= */}
        {/* TAB 2: HỒ SƠ NHÓM (LIÊN HOÀN 6 SỰ KIỆN)                           */}
        {/* ================================================================= */}
        {activeTab === 'group' && (
          <GroupWorkspace
            groupState={groupState}
            setGroupState={setGroupState}
            isTeacherUnlocked={isTeacherUnlocked}
            setIsTeacherUnlocked={setIsTeacherUnlocked}
            notify={notify}
            studentProfile={studentProfile}
            onAddTokensUsed={(t) => setSessionTokensUsed((prev) => prev + t)}
          />
        )}

        {/* ================================================================= */}
        {/* TAB 3: XƯỞNG SOẠN ĐỀ & KIỂM DUYỆT (GIẢNG VIÊN)                    */}
        {/* ================================================================= */}
        {activeTab === 'lecturer' && (
          <LecturerStudio
            cases={cases}
            setCases={setCases}
            notify={notify}
            classProgressList={classProgressList}
            cloudSyncReady={Boolean(db && firebaseUser)}
          />
        )}

        {/* ================================================================= */}
        {/* TAB 4: TRA CỨU & CĂN CỨ PHÁP LÝ 2026                              */}
        {/* ================================================================= */}
        {activeTab === 'legal' && (
          <div className="space-y-4">
            <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
              <h2 className="text-lg font-bold text-slate-900">
                Hệ thống căn cứ pháp lý Kế toán – Thuế – MISA AMIS (Cập nhật đến 15/12/2026)
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Phân tách rõ nguồn đã kiểm chứng và các điều khoản chuyển tiếp/ngưỡng định lượng cần giảng viên đối chiếu phụ lục văn bản gốc tại thời điểm giao bài.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {LEGAL_SOURCES.map((src) => (
                <div key={src.id} className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-slate-900 text-white text-xs font-bold">
                        {src.category}
                      </span>
                      <h3 className="text-sm font-bold text-indigo-900">{src.code}</h3>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        src.status === 'verified'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border border-amber-300'
                      }`}
                    >
                      {src.status === 'verified' ? 'Đã đối chiếu khung chuẩn' : 'Cần giảng viên xác minh chi tiết/phụ lục'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-semibold">Hiệu lực: {src.effective}</p>
                  <p className="text-xs text-slate-800 leading-relaxed">{src.summary}</p>
                  <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2">
                    <span><strong>Lưu ý chuyên môn:</strong> {src.note}</span>
                    <a
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-indigo-700 font-bold hover:underline inline-flex items-center gap-1"
                    >
                      Mở cổng thông tin chính thức <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
