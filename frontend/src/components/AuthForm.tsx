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
    <div className="min-h-screen flex items-center justify-center px-4 py-8">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md bg-white rounded-md p-6 shadow-sm"
      >
        <h1 className="text-center text-2xl font-semibold mb-4">{title}</h1>
        <div className="flex flex-col items-stretch gap-4">
          {children}

          <button
            type="submit"
            disabled={submitDisabled}
            className={`w-full mb-2 py-2 rounded mt-2 text-sm font-medium transition-colors ${
              submitDisabled
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-cyan-600 text-white hover:bg-cyan-700"
            }`}
          >
            {isSubmitting ? "Submitting..." : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
