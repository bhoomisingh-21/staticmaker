import { redirect } from "next/navigation";

// Studio is now part of /make (its old chats show up in /make's history)
export default function Studio() {
  redirect("/make");
}
