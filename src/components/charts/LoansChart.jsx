import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer
} from "recharts";

const data = [
  { month: "Jan", loans: 4000 },
  { month: "Feb", loans: 3000 },
  { month: "Mar", loans: 5000 },
  { month: "Apr", loans: 7000 },
];

export default function LoansChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Line
          type="monotone"
          dataKey="loans"
          stroke="#2563EB"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
