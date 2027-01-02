import { CircleAlert, CircleCheck, LoaderCircle } from "lucide-react";
import type { ReactNode } from "react";

type Status = "loading" | "success" | "error";

type Props = { state: Status; children: ReactNode; role?: "status" };

export function OperationStatus({ state, children, role }: Props) {
  const Icon = state === "loading" ? LoaderCircle : state === "error" ? CircleAlert : CircleCheck;
  return (
    <div className="operation-status" data-state={state} role={state === "error" ? "alert" : role}>
      <Icon size={16} aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
