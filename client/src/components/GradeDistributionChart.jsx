import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const GRADE_COLORS = {
  AA: "#00b894",
  AB: "#00cec9",
  BB: "#0984e3",
  BC: "#6c5ce7",
  CC: "#fdcb6e",
  CD: "#e17055",
  DD: "#d63031",
  Fail: "#636e72",
};

function CustomTooltip({ active, payload }) {
  if (active && payload?.length) {
    return (
      <div className="bg-dark-700 border border-dark-500 rounded-lg px-4 py-3 shadow-xl">
        <p className="text-white font-semibold">{payload[0].payload.grade}</p>
        <p className="text-dark-200 text-sm">{payload[0].value} students</p>
      </div>
    );
  }
  return null;
}

const GRADE_ORDER = ["AA", "AB", "BB", "BC", "CC", "CD", "DD", "Fail"];

export default function GradeDistributionChart({ distribution }) {
  const data = GRADE_ORDER
    .filter((grade) => distribution && (distribution[grade] !== undefined || distribution[grade] === 0))
    .map((grade) => ({
      grade,
      count: distribution[grade] || 0,
      color: GRADE_COLORS[grade] || "#636e72",
    }));

  if (!data.length) {
    return (
      <div className="flex items-center justify-center h-64 text-dark-300">
        No grade data available
      </div>
    );
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, bottom: 5, left: -10 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#222233" vertical={false} />
          <XAxis
            dataKey="grade"
            tick={{ fill: "#bbbbdd", fontSize: 13, fontWeight: 600 }}
            tickLine={false}
            axisLine={{ stroke: "#222233" }}
          />
          <YAxis
            tick={{ fill: "#8888aa", fontSize: 12 }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(108, 92, 231, 0.08)" }} />
          <Bar dataKey="count" radius={[6, 6, 0, 0]} maxBarSize={48}>
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
