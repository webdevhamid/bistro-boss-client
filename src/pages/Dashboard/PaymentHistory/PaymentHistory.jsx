import SectionTitle from "../../../components/SectionTitle/SectionTitle";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useAuth from "../../../hooks/useAuth";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import Spinner from "../../../components/Spinner/Spinner";

const PaymentHistory = () => {
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();
  // const [payments, setPayments] = useState([]);

  const { data: payments, isPending } = useQuery({
    queryKey: ["payments", user?.email],
    queryFn: async () => {
      const { data } = await axiosSecure.get(`/payments/${user?.email}`);
      return data;
    },
  });

  // useEffect(() => {
  //   axiosSecure.get(`/payments/${user?.email}`).then((res) => {
  //     console.log(res.data);
  //     setPayments(res.data);
  //   });

  //   console.log(payments);
  // }, [user?.email]);

  if (isPending) {
    return <Spinner />;
  }
  return (
    <div>
      {/* Section Title */}
      <SectionTitle heading={"Payment History"} subHeading={"At a glance"}></SectionTitle>

      <div className="bg-white p-10">
        {/* Total Payments */}
        <div className="flex items-center justify-between">
          <h1 className="text-2xl uppercase">
            Total Payments: <span className="font-semibold">{payments?.length}</span>
          </h1>
        </div>

        {/* Payment history table */}
        <div className="overflow-x-auto mt-8">
          <table className="table table-zebra rounded-tl-2xl rounded-tr-2xl overflow-hidden">
            {/* head */}
            <thead className="bg-theme text-white h-14 py-5">
              <tr className="uppercase">
                <th></th>
                <th>Email</th>
                <th>Transaction ID</th>
                <th>Total Price</th>
                <th>Payment Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {payments?.map((payment, i) => (
                <tr key={payment._id}>
                  <th>{i + 1}</th>
                  <td>{payment?.email}</td>
                  <td>{payment?.transactionId}</td>
                  <td className="font-semibold text-[18px]">${payment?.price}</td>
                  <td>{format(new Date(payment.date), "PPPP")}</td>
                  <td>
                    <b>{payment?.status}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;
