import { useState } from "react";
import { useForm } from "react-hook-form";
import TextInput from "~/components/Global/FormElements/TextInput/TextInput";
import Button from "~/components/Global/Button/Button";
import { useNavigate } from "react-router-dom";
import ConfirmationModal from "~/components/Global/ConfirmationModal/ConfirmationModal";
import icons from "~/assets/js/icons";
import { usePasswordResetMutation } from "~/redux/api/authApi";
import { toast } from "react-toastify";

const NewPassword = () => {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ mode: "all" });

  const navigate = useNavigate();

  const [confirm, setConfirm] = useState(false);
  const [passwordReset, { isLoading }] = usePasswordResetMutation();

  const handleResetPassword = async (payload) => {
    const { confirmPassword: _confirmPassword, ...resetPayload } = payload;
    passwordReset(resetPayload)
      .unwrap()
      .then(() => setConfirm(true))
      .catch((error) => toast.error(error?.data?.message || error?.message || "Failed to reset password"));
  };

  return (
    <div>
      <h2 className="text-xl font-semibold">New Password</h2>
      <p className=" text-gray-dark text-sm">Kindly input your New Password to Login into your account </p>
      <form className="my-6" onSubmit={handleSubmit(handleResetPassword)}>
        <div className="max-w-[480px] w-full">
          <div className="mb-4  text-gray-500">
            <TextInput
              label="token"
              required={true}
              register={register}
              errors={errors}
              placeholder="Enter token sent to your email"
              className="text-gray-500"
            />
          </div>
          <div className="mb-4  text-gray-500">
            <TextInput
              type="password"
              label="newPassword"
              required={true}
              register={register}
              errors={errors}
              placeholder="Enter password"
              className="text-gray-500"
              rules={{
                minLength: { value: 8, message: "Password must be at least 8 characters" },
                pattern: {
                  value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
                  message: "Must contain uppercase, lowercase, number & special character",
                },
              }}
            />
          </div>
          <div className="mb-4  text-gray-500">
            <TextInput
              type="password"
              label="confirmPassword"
              required={true}
              register={register}
              errors={errors}
              placeholder="Confirm new password"
              className="text-gray-500"
              rules={{
                validate: (value) => value === watch("newPassword") || "Passwords do not match",
              }}
            />
          </div>

          <div className="grid w-full">
            <Button type="submit" large loading={isLoading}>
              Change Password
            </Button>
          </div>
        </div>
      </form>

      <ConfirmationModal
        icon={icons.check}
        title="Congratulations"
        subtitle={`Password reset successfully`}
        subAction={null}
        maxWidth={400}
        mainAction={() => navigate("/login")}
        mainActionText="Go Back to Login"
        isOpen={confirm}
        onClose={() => setConfirm(false)}
      />
    </div>
  );
};

export default NewPassword;
