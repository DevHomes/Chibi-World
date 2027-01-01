import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

type Status = "loading" | "success" | "error";

export function OperationStatus({ state, children }: { state: Status; children: ReactNode }) {
  const Icon = state === "loading" ? LoaderCircle : state === "error" ? CircleAlert : CircleCheck;
  return (
    <div className="operation-status" data-state={state} role={state === "error" ? "alert" : "status"}>
      <Icon size={16} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
