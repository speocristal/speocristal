import { redirect } from "next/navigation";
import { MEMBER_SETUP_PATH } from "@/lib/member/paths";

export default function InregistrareAliasPage() {
  redirect(MEMBER_SETUP_PATH);
}
