import React, { useEffect } from "react";
import { CustomSkeleton } from "../custom/CustomSkeleton";

interface CustomAlertDialogProps {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  loading?: boolean; // Prop for loading state
}

const CustomAlertDialog: React.FC<CustomAlertDialogProps> = ({
  open,
  onClose,
  children,
  loading = false,
}) => {
  // Accessibility: Close on "Escape" key press
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && open && !loading) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose, loading]);

  // Prevent clicks inside the dialog from propagating to the backdrop
  const handleDialogClick = (event: React.MouseEvent) => {
    event.stopPropagation();
  };

  return (
    <div
      aria-hidden={!open}
      role="dialog"
      aria-modal="true"
      className={`fixed inset-0 z-50 flex items-center justify-self-center transition-opacity duration-300 max-w-[500px] w-full ${
        open
          ? "opacity-100 pointer-events-auto"
          : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity duration-300"
        onClick={!loading ? onClose : undefined} // Disable backdrop click if loading
      />

      {/* Dialog */}
      <div
        className={`relative bg-white rounded-lg p-6 w-full max-w-lg transform transition-transform duration-300 shadow-lg ${
          open ? "scale-100 opacity-100" : "scale-95 opacity-0"
        }`}
        style={{
          margin: "16px", // Adds a margin to ensure spacing from screen edges
        }}
        onClick={handleDialogClick}
      >
        {loading ? (
          // Loading Spinner

          <CustomSkeleton />
        ) : (
          children
        )}
      </div>
    </div>
  );
};

export default CustomAlertDialog;
