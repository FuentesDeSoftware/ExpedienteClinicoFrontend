import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { ApiError, errorMessage } from "./api";

/** Muestra los errores de validación del backend en los campos del formulario, o un toast si es otro error. */
export function handleFormError<T extends FieldValues>(error: unknown, setError: UseFormSetError<T>) {
  if (error instanceof ApiError && error.fields) {
    for (const [field, message] of Object.entries(error.fields)) {
      setError(field as Path<T>, { message });
    }
    toast.error("Revisa los datos del formulario");
    return;
  }
  toast.error(errorMessage(error));
}
