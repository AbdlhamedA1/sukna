import { apiSlice } from './apiSlice';

export interface AdminStats {
  buildings: number;
  apartments: number;
  published: number;
  pending: number;
  users: number;
  activeOrders: number;
  pendingOrders: number;
  revenue: number;
}

export interface PackageItem {
  _id: string;
  nameAr: string;
  nameEn: string;
  price: number;
  durationDays?: number | null;
  benefits: string[];
  benefitsAr?: string[];
  isFeatured: boolean;
  isActive: boolean;
  displayOrder: number;
}
export type PackageBody = Omit<PackageItem, '_id'>;

export interface PaymentItem {
  _id: string;
  amountPaid: number;
  paymentMethod: string;
  externalTransactionRef: string;
  paidAt: string;
}

export interface OrderItem {
  _id: string;
  apartmentId: { _id: string; title: string } | string | null;
  ownerName?: string;
  ownerPhone?: string;
  propertyNote?: string;
  packageSnapshot: { nameEn: string; price: number; durationDays?: number | null };
  orderStatus: 'pending' | 'active' | 'expired' | 'cancelled';
  paymentStatus: string;
  startDate: string | null;
  endDate: string | null;
  createdAt: string;
  payment: PaymentItem | null;
}

export interface UserItem {
  _id: string;
  fullName: string;
  email: string;
  role: 'user' | 'admin';
  isVerified: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface AuditItem {
  _id: string;
  actorId: { fullName: string; email: string } | string | null;
  actorRole: string;
  action: string;
  targetEntity: string;
  ipAddress: string;
  createdAt: string;
}

export interface LandmarkItem {
  _id: string;
  name: string;
  type: 'university_gate' | 'other';
  lat: number;
  lng: number;
  isActive: boolean;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface VisitAnalytics {
  days: 7 | 30;
  total: number;
  trackingSince: string | null;
  daily: { day: string; count: number }[];
  top: { apartmentId: string; title: string; count: number }[];
}

export const adminApi = apiSlice.injectEndpoints({
  endpoints: (b) => ({
    getStats: b.query<AdminStats, void>({
      query: () => '/admin/stats',
      transformResponse: (r: { data: { stats: AdminStats } }) => r.data.stats,
      providesTags: ['Order', 'Apartment', 'User'],
    }),
    getVisitAnalytics: b.query<VisitAnalytics, 7 | 30>({
      query: (days) => `/admin/analytics/visits?days=${days}`,
      transformResponse: (r: { data: VisitAnalytics }) => r.data,
    }),
    getPackages: b.query<PackageItem[], void>({
      query: () => '/monetization/packages/admin/all',
      transformResponse: (r: { data: { packages: PackageItem[] } }) => r.data.packages,
      providesTags: ['Package'],
    }),
    savePackage: b.mutation<void, { id?: string; body: Partial<PackageBody> }>({
      query: ({ id, body }) => ({
        url: id ? `/monetization/packages/${id}` : '/monetization/packages',
        method: id ? 'PUT' : 'POST',
        body,
      }),
      invalidatesTags: ['Package'],
    }),
    getOrders: b.query<OrderItem[], void>({
      query: () => '/monetization/orders',
      transformResponse: (r: { data: { orders: OrderItem[] } }) => r.data.orders,
      providesTags: ['Order'],
    }),
    createOrder: b.mutation<void, { apartmentId: string; packageId: string; adminNotes?: string }>({
      query: (body) => ({ url: '/monetization/orders', method: 'POST', body }),
      invalidatesTags: ['Order'],
    }),
    assignOrderApartment: b.mutation<void, { id: string; apartmentId: string }>({
      query: ({ id, apartmentId }) => ({
        url: `/monetization/orders/${id}/assign`,
        method: 'PATCH',
        body: { apartmentId },
      }),
      invalidatesTags: ['Order'],
    }),
    cancelOrder: b.mutation<void, string>({
      query: (id) => ({ url: `/monetization/orders/${id}/cancel`, method: 'PATCH' }),
      invalidatesTags: ['Order'],
    }),
    settleOrder: b.mutation<
      void,
      { id: string; amountPaid: number; paymentMethod: string; externalTransactionRef?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/monetization/orders/${id}/payments`,
        method: 'POST',
        body,
      }),
      invalidatesTags: ['Order'],
    }),
    getLandmarks: b.query<LandmarkItem[], void>({
      query: () => '/admin/landmarks',
      transformResponse: (r: { data: { landmarks: LandmarkItem[] } }) => r.data.landmarks,
      providesTags: ['Location'],
    }),
    saveLandmark: b.mutation<
      void,
      { id?: string; name?: string; type?: string; mapsUrl?: string; isActive?: boolean }
    >({
      query: ({ id, ...body }) => ({
        url: id ? `/admin/landmarks/${id}` : '/admin/landmarks',
        method: id ? 'PUT' : 'POST',
        body,
      }),
      invalidatesTags: ['Location'],
    }),
    getUsers: b.query<{ users: UserItem[]; pagination: Pagination }, { page: number; search: string }>({
      query: ({ page, search }) => ({ url: '/admin/users', params: { page, search } }),
      transformResponse: (r: { data: { users: UserItem[]; pagination: Pagination } }) => r.data,
      providesTags: ['User'],
    }),
    setUserStatus: b.mutation<void, { id: string; isActive: boolean }>({
      query: ({ id, isActive }) => ({
        url: `/admin/users/${id}/status`,
        method: 'PATCH',
        body: { isActive },
      }),
      invalidatesTags: ['User'],
    }),
    getAuditLogs: b.query<{ logs: AuditItem[]; pagination: Pagination }, { page: number; action?: string }>({
      query: ({ page, action }) => ({ url: '/admin/audit-logs', params: { page, action } }),
      transformResponse: (r: { data: { logs: AuditItem[]; pagination: Pagination } }) => r.data,
      providesTags: ['Audit'],
    }),
  }),
});

export const {
  useGetStatsQuery,
  useGetVisitAnalyticsQuery,
  useGetPackagesQuery,
  useSavePackageMutation,
  useGetOrdersQuery,
  useCreateOrderMutation,
  useAssignOrderApartmentMutation,
  useCancelOrderMutation,
  useSettleOrderMutation,
  useGetLandmarksQuery,
  useSaveLandmarkMutation,
  useGetUsersQuery,
  useSetUserStatusMutation,
  useGetAuditLogsQuery,
} = adminApi;

export function errMsg(e: unknown, fallback: string): string {
  return (e as { data?: { message?: string } })?.data?.message ?? fallback;
}
