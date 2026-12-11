
import axios from "../config/axiosconfig";

export interface OperationItem {
  id: string;
  category: "transaction" | "deposit" | "withdrawal" | "payment_verification";
  reference: string;
  amount: number;
  status: string;
  currency?: string;
  createdAt: string;
}

export interface OperationsResponse {
  success: boolean;
  items: OperationItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface OperationsStats {
  pendingTransactions: number;
  pendingDeposits: number;
  pendingWithdrawals: number;
  pendingVerifications: number;
  total: number;
}

export const getOperations = async (params: {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
} = {}) => {
  const response = await axios.get<OperationsResponse>(
    "/admin/operations",
    { params }
  );

  return response.data;
};

export const getOperationsStats = async () => {
  const response = await axios.get<{
    success: boolean;
    stats: OperationsStats;
  }>("/admin/operations/stats");

  return response.data;
};
