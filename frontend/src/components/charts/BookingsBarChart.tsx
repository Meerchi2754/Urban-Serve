import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface BookingsTrendData {
  month: string;
  bookings: number;
}

interface BookingsBarChartProps {
  data: BookingsTrendData[];
  isLoading?: boolean;
}

const BookingsBarChart = ({ data, isLoading = false }: BookingsBarChartProps) => {
  if (isLoading) {
    return (
      <div className="h-[300px] flex items-center justify-center">
        <div className="animate-pulse text-gray-500 dark:text-[#A1A1AA]">Loading chart...</div>
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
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
        />
        <Tooltip
          contentStyle={{
            backgroundColor: '#1E1F26',
            border: '1px solid #2A2D3A',
            borderRadius: '8px',
            color: '#FFFFFF',
          }}
          labelStyle={{ color: '#A1A1AA' }}
          formatter={(value) => [Number(value).toLocaleString(), 'Bookings']}
        />
        <Bar
          dataKey="bookings"
          fill="#2EE6A6"
          radius={[8, 8, 0, 0]}
          animationDuration={800}
          animationEasing="ease-out"
        />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default BookingsBarChart;
