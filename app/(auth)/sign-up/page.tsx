import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create an account" };

export default function Page({ searchParams }: PageProps<"/sign-up">) {
  return <AuthForm mode="sign-up" searchParams={searchParams} />;
}
