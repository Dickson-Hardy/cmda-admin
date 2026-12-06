import { classNames } from "~/utilities/classNames";
import convertToCapitalizedWords from "~/utilities/convertToCapitalizedWords";
import FormError from "../FormError";

const TextArea = ({
  register,
  rules,
  label,
  title,
  errors,
  name,
  placeholder,
  className,
  divClassName,
  rows = 4,
  required = false,
  showTitleLabel = true,
}) => {
  const fieldName = name || label;
  const errorMessage = errors?.[fieldName]?.message || errors?.[label]?.message;
  const errorId = fieldName ? `${fieldName}-error` : undefined;
  const registerProps =
    register && fieldName
      ? register(fieldName, {
          required: required && typeof required === "boolean" ? "This field is required" : required,
          ...rules,
        })
      : {};

  return (
    <div className={divClassName}>
      {showTitleLabel && (
        <label htmlFor={fieldName} className="block mb-1 text-sm font-semibold text-ink">
          {title || convertToCapitalizedWords(label)}
          {required ? <span className="text-error ml-px">*</span> : null}
        </label>
      )}
      <textarea
        id={fieldName}
        name={fieldName}
        rows={rows}
        aria-invalid={Boolean(errorMessage) || undefined}
        aria-describedby={errorMessage && errorId ? errorId : undefined}
        className={classNames(
          "bg-white border border-gray placeholder:text-gray placeholder:text-xs rounded-lg block w-full text-sm p-3",
          "focus:ring focus:ring-primary/25 focus:outline-none focus:bg-white focus:border-transparent transition-all",
          errorMessage && "border-error",
          className
        )}
        {...registerProps}
        placeholder={placeholder}
      />
      <div id={errorId}>
        <FormError error={errorMessage} />
      </div>
    </div>
  );
};

export default TextArea;
