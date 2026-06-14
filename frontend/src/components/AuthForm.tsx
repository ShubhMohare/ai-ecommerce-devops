import React from "react";

type Props = {
  title: string;
  onSubmit: (e: React.SubmitEvent<HTMLFormElement>) => void;
  isSubmitting?: boolean;
  disabledSubmit?: boolean;
  submitLabel?: string;
  children: React.ReactNode;
};

export default function AuthForm({
  title,
  onSubmit,
  isSubmitting = false,
  disabledSubmit = false,
  submitLabel = "Submit",
  children,
}: Props) {
  const submitDisabled = isSubmitting || disabledSubmit;

  return (
    <form onSubmit={onSubmit} className="mt-20 mx-auto p-5 w-full items-center">
      <h1 className="text-center">{title}</h1>
      <div className="flex flex-col items-start justify-center m-5 gap-4 w-100 w-max-sm">
        {children}

        <button
          type="submit"
          disabled={submitDisabled}
          className={`w-full mb-16 py-2 rounded mt-5 ${
            submitDisabled
              ? "bg-gray-300 text-gray-500 cursor-not-allowed"
              : "bg-blue-400 text-white hover:bg-blue-500"
          }`}
        >
          {isSubmitting ? "Submitting..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
