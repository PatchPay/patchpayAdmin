
import axios from "../config/axiosconfig";

export interface ReportSummary {
  totalTransactions: number;
  successfulTransactions: number;
  pendingTransactions: number;
  failedTransactions: number;
  successfulVolume: number;
  pendingVolume: number;
  averageTransaction: number;
}

export interface DailyTrend {
  date: string;
  count: number;
  volume: number;
}

export interface TransactionBreakdown {
  type: string;
  count: number;
  volume: number;
}

export const getReportsOverview = async (params: {
  from?: string;
  to?: string;
} = {}) => {
  const response = await axios.get<{
    success: boolean;
    summary: ReportSummary;
    dailyTrend: DailyTrend[];
    transactionBreakdown: TransactionBreakdown[];
  }>("/admin/reports/overview", { params });

  return response.data;
};

export const getReportTransactions = async (params: {
  page?: number;
  limit?: number;
  from?: string;
  to?: string;
  status?: string;
  type?: string;
} = {}) => {
  const response = await axios.get(
    "/admin/reports/transactions",
    { params }
  );

  return response.data;
};
