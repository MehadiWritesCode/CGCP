import type { Database } from "@/types/database.types";

type DepartmentRow = Database["public"]["Tables"]["departments"]["Row"];

type EditableDepartmentFields = Pick<
  DepartmentRow,
  | "name"
  | "address"
  | "division"
  | "district"
  | "head_name"
  | "head_email"
  | "head_phone"
>;

export type DepartmentEditData = {
  [K in keyof EditableDepartmentFields]: NonNullable<
    EditableDepartmentFields[K]
  >;
};

export type MessageState = {
  type: "success" | "error";
  text: string;
} | null;
