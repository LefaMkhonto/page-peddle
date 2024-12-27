import { AlertDialog, AlertDialogContent } from "@/components/ui/alert-dialog";
import { CustomSkeleton } from "../custom/CustomSkeleton";

type AlertDialogProps = {
  open: boolean;
  loading: boolean;
  error?: string;
  children: React.ReactNode;
};

export default function AlertDialogue({
  open,
  loading,
  error,
  children,
}: AlertDialogProps) {
  return (
    <AlertDialog open={open}>
      <AlertDialogContent className="max-w-[600px]">
        {loading && <CustomSkeleton />}
        {!loading && children}
      </AlertDialogContent>
    </AlertDialog>
  );
}
