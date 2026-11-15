import useAuth from "../../../hooks/useAuth";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import useAxiosSecure from "./../../../hooks/useAxiosSecure";
import { FaPeopleGroup, FaTruckPickup, FaWallet } from "react-icons/fa6";
import { TbChefHatFilled } from "react-icons/tb";
import AdminPieChart from "./../Charts/AdminPieChart";
import AdminBarChart from "../Charts/AdminBarChart";
import { useEffect } from "react";

const AdminHome = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const userFirstName = user?.displayName.split(" ")[0];
  const queryClient = useQueryClient();

  const { data: adminStats } = useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data } = await axiosSecure.get("/admin-stats");
      return data;
    },
  });

  const chartData = adminStats?.itemStats ?? [];

  console.log(adminStats);

  // useEffect(() => {}, [])

  const colors = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042", "red", "pink", "black"];

  // #region Pie Chart data
  const pieChartData = chartData?.map((data) => {
    return { name: data.category, value: data.revenue };
  });
  // #endregion

  return (
    <div>
      <h3 className="text-3xl font-medium">
        Welcome Back, <span>{userFirstName}</span>
      </h3>

      {/* Stats */}
      <div className="stats w-full h-[150px] text-white gap-5 my-8">
        <div className="stat flex items-center justify-evenly bg-linear-to-tr from-sky-500 to-indigo-500 rounded-2xl">
          <div className="stat-figure text-primary text-5xl">
            <FaWallet fill="white" />
          </div>
          <div>
            {/* Revenue number */}
            <span className="text-3xl font-bold">${adminStats?.revenue || 0}</span>
            {/* Stat name */}
            <h1 className="text-xl mt-1 font-medium">Revenue</h1>
          </div>
        </div>

        <div className="stat flex items-center justify-evenly bg-linear-to-bl from-violet-500 to-fuchsia-500 rounded-2xl">
          <div className="stat-figure text-primary text-5xl">
            <FaPeopleGroup fill="white" />
          </div>
          <div>
            {/* Revenue number */}
            <span className="text-3xl font-bold">{adminStats?.users || 0}</span>
            {/* Stat name */}
            <h1 className="text-xl mt-1 font-medium">Customers</h1>
          </div>
        </div>

        <div className="stat flex items-center justify-evenly bg-linear-to-r from-sky-500 to-indigo-500 rounded-2xl">
          <div className="stat-figure text-primary text-5xl">
            <TbChefHatFilled fill="white" />
          </div>
          <div>
            {/* Revenue number */}
            <span className="text-3xl font-bold">{adminStats?.menu || 0}</span>
            {/* Stat name */}
            <h1 className="text-xl mt-1 font-medium">Items</h1>
          </div>
        </div>
        <div className="stat flex items-center justify-evenly bg-linear-to-bl from-violet-500 to-fuchsia-500 rounded-2xl">
          <div className="stat-figure text-primary text-5xl">
            <FaTruckPickup fill="white" />
          </div>
          <div>
            {/* Revenue number */}
            <span className="text-3xl font-bold">{adminStats?.orders || 0}</span>
            {/* Stat name */}
            <h1 className="text-xl mt-1 font-medium">Orders</h1>
          </div>
        </div>
      </div>

      {/* Charts*/}
      <h1 className="text-3xl font-medium my-5">Analytics</h1>
      <div className="bg-white lg:p-8 grid grid-cols-1 xl:grid-cols-2 items-center gap-5">
        <div className="w-full min-w-0 h-[280px] sm:h-80 xl:h-[350px]">
          <AdminBarChart colors={colors} chartData={chartData} />
        </div>

        <div className="w-full min-w-0 h-[280px] sm:h-80 xl:h-[350px] flex justify-center">
          <AdminPieChart pieChartData={pieChartData} colors={colors} />
        </div>
      </div>
    </div>
  );
};

export default AdminHome;
