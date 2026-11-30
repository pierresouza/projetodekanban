import { LoginView } from "@/components/auth/LoginView";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return <LoginView initialError={params.error} />;
}
