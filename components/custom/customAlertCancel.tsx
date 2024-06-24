import {
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "../ui/button";

export default function CustomeAlertDialogCancel(props: any) {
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
          Confirm Cancellation
        </AlertDialogAction>
        <AlertDialogCancel
          className="font-semibold bg-red-600 hover:bg-red-400 text-white hover:text-white"
          onClick={props.cancel}
        >
          Keep order
        </AlertDialogCancel>
      </AlertDialogFooter>
    </>
  );
}
