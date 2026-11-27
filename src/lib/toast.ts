export type ToastVariant = "success" | "error" | "info";

export interface ToastMessage {
  id: number;
  message: string;
  variant: ToastVariant;
}

type Listener = (t: ToastMessage) => void;

const listeners = new Set<Listener>();
let counter = 0;

export function toast(message: string, variant: ToastVariant = "info"): void {
  const t: ToastMessage = { id: ++counter, message, variant };
  listeners.forEach((l) => l(t));
}

export function subscribeToast(l: Listener): () => void {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
