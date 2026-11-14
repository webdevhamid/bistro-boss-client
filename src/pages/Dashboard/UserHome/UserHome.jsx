import useAuth from "../../../hooks/useAuth";

const UserHome = () => {
  const { user } = useAuth();
  const userFirstName = user?.displayName.split(" ")[0];
  return (
    <div>
      <h3 className="text-3xl font-medium">
        Welcome Back, <span>{userFirstName}</span>
      </h3>
    </div>
  );
};

export default UserHome;
