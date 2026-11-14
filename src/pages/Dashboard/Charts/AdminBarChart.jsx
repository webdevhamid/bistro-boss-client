import { BarChart, Bar, XAxis, YAxis, CartesianGrid, LabelList, Label, Tooltip } from "recharts";

const AdminBarChart = ({ colors, chartData }) => {
  const getPath = (x, y, width, height) => {
    return `M${x},${y + height}C${x + width / 3},${y + height} ${x + width / 2},${y + height / 3}
      ${x + width / 2}, ${y}
      C${x + width / 2},${y + height / 3} ${x + (2 * width) / 3},${y + height} ${x + width}, ${y + height}
      Z`;
  };

  const TriangleBar = (props) => {
    const { x, y, width, height, index } = props;

    const color = colors[index % colors.length];

    return (
      <path
        strokeWidth={props.isActive ? 5 : 0}
        d={getPath(Number(x), Number(y), Number(width), Number(height))}
        stroke={color}
        fill={color}
        style={{
          transition: "stroke-width 0.3s ease-out",
        }}
      />
    );
  };

  const CustomColorLabel = (props) => {
    const fill = colors[(props.index ?? 0) % colors.length];
    return <Label {...props} fill={fill} />;
  };
  return (
    <BarChart
      style={{ width: "100%", height: "100%" }}
      responsive
      data={chartData}
      margin={{
        top: 20,
        right: 0,
        left: 0,
        bottom: 5,
      }}
    >
      <CartesianGrid />
      <Tooltip cursor={{ fillOpacity: 0.5 }} />
      <XAxis dataKey="category" />
      <YAxis width="auto" />
      <Bar dataKey="quantity" shape={TriangleBar} activeBar>
        <LabelList content={CustomColorLabel} position="top" />
      </Bar>
      {/* <RechartsDevtools /> */}
    </BarChart>
  );
};

export default AdminBarChart;
