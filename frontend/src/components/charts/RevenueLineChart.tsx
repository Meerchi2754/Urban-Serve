import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface RevenueTrendData {
  month: string;
  revenue: number;
}

interface RevenueLineChartProps {
  data: RevenueTrendData[];
  isLoading?: boolean;
}

const RevenueLineChart = ({ data, isLoading = false }: RevenueLineChartProps) => {
  if (isLoading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="animate-pulse text-gray-500 dark:text-[#A1A1AA]">Loading chart...</div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart
        data={data}
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="#2A2D3A" />
        <XAxis
          dataKey="month"
          stroke="#A1A1AA"
          style={{ fontSize: '12px' }}
        />
        <YAxis
          stroke="#A1A1AA"
          style={{ fontSize: '12px' }}
          tickFormatter={(value) => `₹${value.toLocaleString()}`}
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1E1F26',
            border: '1px solid #2A2D3A',
            borderRadius: '8px',
            color: '#FFFFFF',
          }}
          labelStyle={{ color: '#A1A1AA' }}
          formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Revenue']}
        />
        <Line
          type="monotone"
          dataKey="revenue"
          stroke="#FF6A3D"
          strokeWidth={2}
          dot={{ fill: '#FF6A3D', r: 4 }}
          activeDot={{ r: 6 }}
          animationDuration={1000}
          animationEasing="ease-out"
        />
      </LineChart>
    </ResponsiveContainer>
  );
};

export default RevenueLineChart;
