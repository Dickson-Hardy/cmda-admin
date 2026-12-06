import { forwardRef, useState } from "react";
import { classNames } from "~/utilities/classNames";
import convertToCapitalizedWords from "~/utilities/convertToCapitalizedWords";
import FormError from "../FormError";
import icons from "~/assets/js/icons";

const TextInput = forwardRef(
  (
    {
      type = "text",
      register,
      rules,
      label,
      title,
      errors,
      name,
      placeholder,
      className,
      divClassName = "",
      required,
      min,
      max,
      step,
      showTitleLabel = true,
      readOnly,
      disabled,
      accept,
      ...inputProps
    },
    ref
  ) => {
    const [showPwd, setShowPwd] = useState(false);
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
      <div className={classNames("w-full", divClassName)}>
        {showTitleLabel && (
          <label htmlFor={fieldName} className="block mb-1 text-sm font-semibold text-ink">
            {title || convertToCapitalizedWords(label)}
            {required ? <span className="text-error ml-px">*</span> : null}
          </label>
        )}
        <div className="relative group">
          <input
            ref={ref}
            type={type !== "password" ? type : showPwd ? "text" : "password"}
            id={fieldName}
            name={fieldName}
            aria-invalid={Boolean(errorMessage) || undefined}
            aria-describedby={errorMessage && errorId ? errorId : undefined}
            className={classNames(
              "bg-white border border-gray placeholder:text-gray placeholder:text-xs rounded-lg block w-full text-sm p-3 h-12",
              "focus:ring focus:ring-primary/20 focus:outline-none focus:border-transparent transition-all",
              "read-only:bg-gray-200 disabled:bg-gray-200 disabled:opacity-80",
              errorMessage && "border-error",
              type === "password" ? "pr-10" : "pr-3",
              className
            )}
            {...inputProps}
            {...registerProps}
            {...(type === "file" && accept ? { accept } : {})}
            placeholder={placeholder}
            min={min}
            max={max}
            step={step}
            readOnly={readOnly}
            disabled={disabled}
          />
          {type === "password" && (
            <button
              className="absolute top-3.5 right-3 text-gray group-focus-within:text-ink transition-all"
              type="button"
              aria-label={showPwd ? "Hide password" : "Show password"}
              onClick={() => setShowPwd(!showPwd)}
            >
              {showPwd ? icons.eyeSlash : icons.eye}
            </button>
          )}
        </div>
        <div id={errorId}>
          <FormError error={errorMessage} />
        </div>
      </div>
    );
  }
);

TextInput.displayName = "TextInput";

export default TextInput;
