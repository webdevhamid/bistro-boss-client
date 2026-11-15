import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useEffect, useState } from "react";
import useAxiosSecure from "../../../hooks/useAxiosSecure";
import useCart from "../../../hooks/useCart";
import useAxiosPublic from "../../../hooks/useAxiosPublic";
import useAuth from "../../../hooks/useAuth";
import Swal from "sweetalert2";
import { useNavigate } from "react-router";
import { LoaderIcon } from "react-hot-toast";

const CheckoutForm = () => {
  const stripe = useStripe();
  const elements = useElements();

  const [errorMessage, setErrorMessage] = useState("");
  const [clientSecret, setClientSecret] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [loading, setLoading] = useState(false);
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();
  const [cart, refetch] = useCart();
  const cartPrice = cart?.reduce((total, item) => total + item.price, 0);
  const totalPrice = cartPrice.toFixed(2);
  const navigate = useNavigate();

  // const fetchPaymentIntent = async () => {
  //   const { data } = await axiosSecure.post("/create-payment-intent", { price: totalPrice });
  //   setClientSecret(data.clientSecret);
  //   return data.clientSecret;
  // };

  useEffect(() => {
    if (totalPrice <= 0) return;

    axiosSecure.post("/create-payment-intent", { price: totalPrice }).then((res) => {
      setClientSecret(res.data.clientSecret);
    });

    // fetchPaymentIntent();
  }, [totalPrice]);

  // console.log(clientSecret);

  const handleSubmit = async (event) => {
    // Prevent native form submission
    event.preventDefault();

    // Return immediately if there is no stripe or elements
    if (!stripe || !elements) {
      return;
    }

    // Get a reference to a mounted cardElement
    const card = elements.getElement(CardElement);

    if (card === null) {
      return;
    }

    // use your card element with other stripe.js APIs
    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card,
    });

    if (error) {
      console.log("error", error);
      setErrorMessage(error.message);
    } else {
      // console.log("Payment method", paymentMethod);
      setErrorMessage("");
      setLoading(true);
    }

    // Confirm Payment
    const { paymentIntent, error: confirmError } = await stripe.confirmCardPayment(clientSecret, {
      payment_method: {
        card: card,
        billing_details: {
          email: user?.email || "Anonymous",
          name: user?.displayName || "Anonymous",
        },
      },
    });

    if (confirmError) {
      console.log("Confirm Error", confirmError);
    } else {
      // console.log("Payment intent", paymentIntent);

      if (paymentIntent.status === "succeeded") {
        setLoading(false);
        // console.log("Transaction id", paymentIntent.id);
        setTransactionId(paymentIntent.id);

        // Save the payment details in the database
        const paymentInfo = {
          email: user?.email,
          name: user?.displayName,
          transactionId: paymentIntent.id,
          price: totalPrice,
          date: new Date(), // utc date convert. use moment.js
          cartIds: cart.map((item) => item._id),
          menuIds: cart.map((item) => item.itemId),
          status: "pending",
        };

        const { data } = await axiosSecure.post("/payments", paymentInfo);
        // console.log("Payment Saved", data);

        if (data.paymentResult.acknowledged) {
          Swal.fire({
            position: "top-end",
            icon: "success",
            title: "Payment has been successful!",
            showConfirmButton: false,
            timer: 1500,
          });
        }

        if (data.deletedCartResult.acknowledged) {
          refetch();
        }
        navigate("/dashboard/paymentHistory");
      }
    }
  };
  return (
    <div>
      <form onSubmit={handleSubmit} className="border border-primary p-5">
        <CardElement
          options={{
            style: {
              base: {
                fontSize: "20px",
                color: "#424770",
                "::placeholder": {
                  color: "#aab7c4",
                },
                border: "2px solid orange",
              },
              invalid: {
                color: "#9e2146",
              },
            },
          }}
        />

        <button
          type="submit"
          className="btn btn-md w-sm bg-primary mt-5"
          disabled={!stripe || !clientSecret}
        >
          {loading ? "Processing" : "Pay"}
          {loading && <LoaderIcon />}
        </button>

        {errorMessage && <p className="text-red-600">{errorMessage}</p>}
        {transactionId && (
          <p className="text-green-600 font-semibold">
            You payment has been successful. <br />{" "}
            <span className="text-black"> Payment transaction id</span>: {transactionId}
          </p>
        )}
      </form>
    </div>
  );
};

export default CheckoutForm;
