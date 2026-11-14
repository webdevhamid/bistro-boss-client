import {
  Pie,
  PieChart,
  Cell,
  Sector,
  useActiveTooltipDataPoints,
  useIsTooltipActive,
  Legend,
} from "recharts";

const AdminPieChart = ({ pieChartData, colors }) => {
  const RADIAN = Math.PI / 180;
  const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
    if (cx == null || cy == null || innerRadius == null || outerRadius == null) {
      return null;
    }
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const ncx = Number(cx);
    const x = ncx + radius * Math.cos(-(midAngle ?? 0) * RADIAN);
    const ncy = Number(cy);
    const y = ncy + radius * Math.sin(-(midAngle ?? 0) * RADIAN);

    return (
      <text
        x={x}
        y={y}
        fill="white"
        textAnchor={x > ncx ? "start" : "end"}
        dominantBaseline="central"
      >
        {`${((percent ?? 1) * 100).toFixed(0)}%`}
      </text>
    );
  };

  const MyCustomPie = (props) => {
    const p = useActiveTooltipDataPoints();
    const isAnyPieActive = useIsTooltipActive();
    const isThisPieActive = isAnyPieActive && props.payload === p?.[0];
    let fillOpacity;
    if (isAnyPieActive && !isThisPieActive) {
      fillOpacity = 0.5;
    } else {
      fillOpacity = 1;
    }
    return (
      <Sector
        {...props}
        fill={colors[props.index % colors.length]}
        stroke="none"
        fillOpacity={fillOpacity}
        style={{ transition: "fill-opacity 0.3s ease" }}
      />
    );
  };

  return (
    <PieChart
      style={{
        width: "100%",
        maxWidth: "400px",
        height: "100%",
      }}
      responsive
    >
      <Pie
        data={pieChartData}
        labelLine={false}
        label={renderCustomizedLabel}
        dataKey="value"
        isAnimationActive={true}
        shape={MyCustomPie}
      >
        {pieChartData?.map((entry, index) => (
          <Cell key={`pie-cell-${entry.name}-${index}`} fill={colors[index % colors.length]} />
        ))}
      </Pie>
      <Legend />
    </PieChart>
  );
};

export default AdminPieChart;
