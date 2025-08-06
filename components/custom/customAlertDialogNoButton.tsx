import {
  AlertDialogAction,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface CustomeAlertDialogNoButtonProps {
  title: string;
  description: string;
}

export default function CustomeAlertDialogNoButton(
  props: CustomeAlertDialogNoButtonProps
) {
  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{props.title}</AlertDialogTitle>
        <AlertDialogDescription>{props.description}</AlertDialogDescription>
      </AlertDialogHeader>
    </>
  );
}
