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
import Logo from "../../components/Logo";
import Meta from "../../components/Meta";

const Intro = () => {
  return (
    <>
      <Meta title="Intro" />
      <Container size="xs">
        <Stack>
          <Center>
            <Logo height={80} width={80} />
          </Center>
          <Center>
            <Title order={2}>Welcome to LuciRift Fileshare</Title>
          </Center>
          <Text>
            Your instance is ready. A good next step is to set the application
            URL and, if you want shares to be emailed, your SMTP details — both
            live under the general and email configuration.
          </Text>
          <Text>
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
          <Text mt="lg">How do you want to continue?</Text>
          <Stack>
            <Button href="/admin/config/general" component={Link}>
              Customize configuration
            </Button>
            <Button href="/" component={Link} variant="light">
              Explore LuciRift Fileshare
            </Button>
          </Stack>
        </Stack>
      </Container>
    </>
  );
};

export default Intro;
