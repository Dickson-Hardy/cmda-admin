import ReactSelect from "react-select";
import { Controller } from "react-hook-form";
import convertToCapitalizedWords from "~/utilities/convertToCapitalizedWords";
import FormError from "../FormError";
import { classNames } from "~/utilities/classNames";

const Select = ({
  label,
  name,
  title,
  control,
  options = [],
  errors,
  rules,
  multiple,
  placeholder,
  required = false,
  disabled,
  showTitleLabel = true,
  onSelect = () => {},
}) => {
  const fieldName = name || label;
  const errorMessage = errors?.[fieldName]?.message || errors?.[label]?.message;
  const normalizedOptions = options?.every((x) => typeof x === "string")
    ? options.map((v) => ({ label: v, value: v }))
    : options;

  const resolveValue = (value) => {
    if (multiple) {
      if (!Array.isArray(value)) return [];
      return normalizedOptions.filter((option) => value.includes(option.value));
    }
    if (value === undefined || value === null || value === "") return null;
    return normalizedOptions.find((option) => option.value === value) || null;
  };

  return (
    <div>
      {showTitleLabel && (
        <label htmlFor={`${fieldName}-input`} className="block mb-1 text-sm font-semibold text-ink">
          {title || convertToCapitalizedWords(label)}
          {required ? <span className="text-error ml-px">*</span> : null}
        </label>
      )}
      <Controller
        control={control}
        name={fieldName}
        render={({ field: { onBlur, onChange, value } }) => (
          <ReactSelect
            unstyled
            id={fieldName}
            inputId={`${fieldName}-input`}
            value={resolveValue(value)}
            onChange={(selectedOption) => {
              const next = multiple ? (selectedOption || []).map((x) => x.value) : (selectedOption?.value ?? "");
              onChange(next);
              onSelect(next);
            }}
            onBlur={onBlur}
            placeholder={placeholder}
            options={normalizedOptions}
            className="cursor-pointer"
            isMulti={multiple}
            isDisabled={disabled}
            classNames={{
              control: (state) =>
                classNames(
                  "bg-white border-gray placeholder:text-gray placeholder:text-xs border rounded-lg w-full text-sm p-3 min-h-12 cursor-pointer",
                  state.isFocused
                    ? "ring ring-primary/25 outline-none border-transparent bg-white"
                    : errorMessage
                      ? "border-error"
                      : "border-gray"
                ),
              menu: () => "bg-white ring-1 ring-gray-light shadow-xl text-sm rounded-lg py-2 mt-2 z-30",
              placeholder: () => "text-gray",
              noOptionsMessage: () => "text-gray py-3 px-4",
              valueContainer: () => "gap-2 flex flex-wrap",
              multiValueRemove: () => "text-gray-dark cursor-pointer text-base",
              multiValue: () => "bg-gray-light rounded px-2 py-1 text-xs gap-2.5",
              dropdownIndicator: (state) => (state.isFocused ? "text-gray-dark" : "text-gray"),
              clearIndicator: (state) => (state.isFocused ? "text-gray-dark" : "text-gray"),
              indicatorSeparator: (state) => (state.isFocused ? "text-gray-dark" : "text-gray"),
              option: (state) =>
                classNames(
                  "py-3 px-4 cursor-pointer",
                  state.isSelected
                    ? "bg-primary text-white"
                    : state.isFocused
                      ? "bg-onPrimary text-ink"
                      : "bg-transparent text-ink"
                ),
            }}
          />
        )}
        rules={{
          required: required && typeof required === "boolean" ? "This field is required" : required,
          ...rules,
        }}
      />
      <FormError error={errorMessage} />
    </div>
  );
};

export default Select;
