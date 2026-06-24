import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

function CustomTooltip({ active, payload }) {
  if (active && payload?.length) {
    return (
      <div className="bg-dark-700 border border-dark-500 rounded-lg px-4 py-3 shadow-xl">
        <p className="text-white font-semibold">Range: {payload[0].payload.range}</p>
        <p className="text-dark-200 text-sm">{payload[0].value} students</p>
      </div>
    );
  }
  return null;
}

export default function Histogram({ marks }) {
  const bins = [];
  for (let i = 0; i < 10; i++) {
    bins.push({
      range: `${i * 10}-${i * 10 + 9}`,
      min: i * 10,
      max: i * 10 + 9,
      count: 0,
    });
  }
  bins.push({ range: "100", min: 100, max: 100, count: 0 });

  (marks || []).forEach((m) => {
    const total = typeof m === "number" ? m : m.total;
    if (total === 100) {
      bins[10].count++;
    } else {
      const idx = Math.floor(total / 10);
      if (idx >= 0 && idx < 10) bins[idx].count++;
    }
  });

  const finalBins = bins.filter((b) => b.range !== "100" || b.count > 0);
  if (bins[10].count > 0 && finalBins[finalBins.length - 1]?.range !== "100") {
    finalBins[finalBins.length - 1].count += bins[10].count;
    finalBins[finalBins.length - 1].range = "90-100";
  } else if (bins[10].count > 0) {
  } else {
    finalBins[finalBins.length - 1].range = "90-100";
  }

  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={finalBins.slice(0, 10)} margin={{ top: 10, right: 10, bottom: 5, left: -10 }}>
          <defs>
            <linearGradient id="histGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#6c5ce7" stopOpacity={0.9} />
              <stop offset="100%" stopColor="#6c5ce7" stopOpacity={0.4} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#222233" vertical={false} />
          <XAxis
            dataKey="range"
            tick={{ fill: "#bbbbdd", fontSize: 11 }}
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
          <Bar dataKey="count" fill="url(#histGradient)" radius={[6, 6, 0, 0]} maxBarSize={56} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
