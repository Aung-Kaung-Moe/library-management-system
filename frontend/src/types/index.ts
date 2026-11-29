export type Book = {
  id: number;
  title: string;
  author: string;
  genre: string;
  description: string;
  coverImage: string;
  totalCopies: number;
  availableCopies: number;
  averageRating?: number;
  reviewCount?: number;
  borrowCount?: number;
};

export type User = {
  id: number;
  name: string;
  email: string;
  memberId: string;
  role?: "USER" | "ADMIN";
};

export type BorrowRecord = {
  id: number;
  pickupCode?: string | null;
  borrowDate: string;
  pickupDate?: string | null;
  dueDate: string;
  returnDate: string | null;
  status: "RESERVED" | "BORROWED" | "RETURNED" | "CANCELLED";
  extendedCount: number;
  overdueDays: number;
  fineAmount: number;
  finePaid?: boolean;
  overdueDaysLive: number;
  fineAmountLive: number;
  book: Book;
};

export type ReturnSummary = {
  title: string;
  dueDate: string;
  returnDate: string;
  overdueDays: number;
  fineAmount: number;
};

export type Review = {
  id: number;
  userId: number;
  userName: string;
  memberId: string;
  rating: number;
  comment: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminStats = {
  totalBooks: number;
  totalCopies: number;
  availableCopies: number;
  totalMembers: number;
  activeBorrows: number;
  overdueBorrows: number;
  totalFineUnpaid: number;
  totalFineCollected: number;
};

export type AdminBorrow = {
  id: number;
  pickupCode?: string | null;
  userId: number;
  userName: string;
  userEmail: string;
  memberId: string;
  bookId: number;
  bookTitle: string;
  bookAuthor: string;
  borrowDate: string;
  pickupDate?: string | null;
  dueDate: string;
  returnDate: string | null;
  status: "RESERVED" | "BORROWED" | "RETURNED" | "CANCELLED";
  extendedCount: number;
  overdueDaysLive: number;
  fineAmountLive: number;
  finePaid: boolean;
};

export type AdminMember = {
  id: number;
  name: string;
  email: string;
  phone: string;
  memberId: string;
  role: "USER" | "ADMIN";
  createdAt: string;
  activeBorrowCount: number;
  totalBorrowCount: number;
  unpaidFineTotal: number;
  paidFineTotal: number;
};

export type AdminMemberDetail = {
  member: AdminMember;
  borrows: AdminBorrow[];
};
