import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface CustomeAlertDialogProps {
  title: string;
  description: string;
  confirm: () => void;
  cancel: () => void;
  green: string;
  red: string;
}

export default function CustomeAlertDialogFunction(
  props: CustomeAlertDialogProps
) {
  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{props.title}</AlertDialogTitle>
        <AlertDialogDescription>{props.description}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogAction
          className="font-semibold bg-green-600 hover:bg-green-400 text-white"
          onClick={props.confirm}
        >
          {props.green}
        </AlertDialogAction>
        <AlertDialogCancel
          className="font-semibold bg-red-600 hover:bg-red-400 text-white hover:text-white"
          onClick={props.cancel}
        >
          {props.red}
        </AlertDialogCancel>
      </AlertDialogFooter>
    </>
  );
}
