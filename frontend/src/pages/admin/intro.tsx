import {
  Anchor,
  Button,
  Center,
  Container,
  Stack,
  Text,
  Title,
} from "@mantine/core";
import Link from "next/link";
import { TbArrowRight, TbSettings } from "react-icons/tb";
import Logo from "../../components/Logo";
import Meta from "../../components/Meta";
import GlassCard from "../../components/core/GlassCard";

/**
 * Shown once, to the first account created on an instance.
 *
 * The copy is deliberately not run through react-intl: it is written for
 * whoever just installed the server, and it is the only screen in the app
 * that exists before any language preference has been set.
 */
const Intro = () => {
  return (
    <>
      <Meta title="Intro" />

      <Container size="sm" py={48}>
        <Stack align="center" gap="xs" mb="xl">
          <Logo height={72} width={72} glow />
          <Title order={2} ta="center" fw={600} mt="sm">
            Welcome to LuciRift Fileshare
          </Title>
        </Stack>

        <GlassCard strong p="xl" className="lr-rise">
          <Stack gap="md">
            <Text className="lr-prose">
              Your instance is ready. A good next step is to set the application
              URL and, if you want shares to be emailed, your SMTP details —
              both live under the general and email configuration.
            </Text>

            <Text className="lr-prose">
              If you find LuciRift Fileshare useful, consider starring it on{" "}
              <Anchor
                target="_blank"
                rel="noopener noreferrer"
                href="https://github.com/LuciRift/LuciRift-Share"
              >
                GitHub
              </Anchor>
              .
            </Text>

            <Text fw={600} mt="md">
              How do you want to continue?
            </Text>

            <Stack gap="sm">
              <Button
                href="/admin/config/general"
                component={Link}
                size="md"
                leftSection={<TbSettings size={18} />}
              >
                Customize configuration
              </Button>
              <Button
                href="/"
                component={Link}
                variant="light"
                size="md"
                rightSection={<TbArrowRight size={18} />}
              >
                Explore LuciRift Fileshare
              </Button>
            </Stack>
          </Stack>
        </GlassCard>

        <Center mt="xl">
          <Text size="xs" c="dimmed">
            You can change any of this later from the administration area.
          </Text>
        </Center>
      </Container>
    </>
  );
};

export default Intro;
