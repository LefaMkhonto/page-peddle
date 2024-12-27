import {
  AlertDialogAction,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface CustomeAlertDialogContentProps {
  title: string;
  description: string;
}

export default function CustomeAlertDialogContent(
  props: CustomeAlertDialogContentProps
) {
  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{props.title}</AlertDialogTitle>
        <AlertDialogDescription>{props.description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <a href="/">
          <AlertDialogAction className="font-semibold bg-green-600 hover:bg-green-400 text-white">
            Continue
          </AlertDialogAction>
        </a>
      </AlertDialogFooter>
    </>
  );
}
