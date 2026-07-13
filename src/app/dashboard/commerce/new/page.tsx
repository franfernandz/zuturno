import { redirect } from "next/navigation";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { OnboardingWizard } from "@/domains/onboarding/components/OnboardingWizard";

export default async function CreateCommercePage() {
  const existing = await getCommerceByOwner();

  if (existing) {
    redirect(`/dashboard/commerce/${existing.slug}/settings`);
  }

  return <OnboardingWizard />;
}
