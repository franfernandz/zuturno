import { notFound } from "next/navigation";
import { getCommerceByOwner } from "@/domains/commerce/lib/get-commerce";
import { ProfileForm } from "@/domains/commerce/components/ProfileForm";
import { ContactForm } from "@/domains/commerce/components/ContactForm";
import { LocationForm } from "@/domains/commerce/components/LocationForm";
import { BrandingForm } from "@/domains/commerce/components/BrandingForm";
import { NotificationsForm } from "@/domains/commerce/components/NotificationsForm";
import { Box, Heading, Text, Separator } from "@chakra-ui/react";

type Props = {
  params: Promise<{ slug: string }>;
};

export default async function CommerceSettingsPage({ params }: Props) {
  const { slug } = await params;
  const commerce = await getCommerceByOwner();

  if (!commerce || commerce.slug !== slug) {
    notFound();
  }

  return (
    <Box mx="auto" maxW="2xl" display="flex" flexDir="column" gap={10} py={6}>
      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900">Perfil</Heading>
        <Text mb={4} fontSize="sm" color="gray.500">
          Nombre y descripción de tu comercio
        </Text>
        <ProfileForm commerce={commerce} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900">Contacto</Heading>
        <Text mb={4} fontSize="sm" color="gray.500">
          Cómo pueden contactarte los clientes
        </Text>
        <ContactForm commerce={commerce} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900">Ubicación</Heading>
        <Text mb={4} fontSize="sm" color="gray.500">
          Dónde está ubicado tu comercio
        </Text>
        <LocationForm commerce={commerce} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900">Marca</Heading>
        <Text mb={4} fontSize="sm" color="gray.500">
          Logo y color de marca
        </Text>
        <BrandingForm commerce={commerce} />
      </section>

      <Separator />

      <section>
        <Heading size="md" fontWeight="semibold" color="gray.900">
          Preferencias de notificaciones
        </Heading>
        <Text mb={4} fontSize="sm" color="gray.500">
          Cómo deseas recibir notificaciones de reservas
        </Text>
        <NotificationsForm commerce={commerce} />
      </section>
    </Box>
  );
}
