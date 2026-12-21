import { CONTACT_EMAIL } from "@/utils/site-contact";
import {
  Box,
  Container,
  Flex,
  Grid,
  Link,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { FiArrowUpRight, FiHome, FiKey, FiMail, FiMap } from "react-icons/fi";

const footerSections = [
  {
    label: "Explore",
    links: [
      { label: "Browse properties", href: "/properties" },
      { label: "Rental agencies", href: "/agencies" },
      { label: "Search housing", href: "/search" },
    ],
  },
  {
    label: "Contribute",
    links: [
      { label: "Write a review", href: "/submit" },
      { label: "Suggest a listing", href: "/submit/apartment" },
      { label: "Your account", href: "/account" },
    ],
  },
  {
    label: "Legal",
    links: [
      { label: "Privacy policy", href: "/legal/privacy" },
      { label: "Terms of use", href: "/legal/terms" },
    ],
  },
];

const shortcuts = [
  {
    title: "Explore the map",
    description: "Get to know housing around Boone.",
    href: "/map",
    icon: FiMap,
  },
  {
    title: "Rentals available now",
    description: "Find current openings and move-in details.",
    href: "/rentals",
    icon: FiKey,
  },
];

export default function Footer() {
  return (
    <Box
      as="footer"
      bg="var(--site-chrome)"
      color="white"
      flexShrink={0}
      borderTopWidth="1px"
      borderColor="whiteAlpha.200"
    >
      <Container
        maxW="1200px"
        px={{ base: 5, md: 8 }}
        pt={{ base: 9, md: 12 }}
        pb={6}
      >
        <Grid
          templateColumns={{ base: "1fr", lg: "1.5fr 2fr" }}
          gap={{ base: 8, lg: 16 }}
        >
          <Box>
            <Link
              asChild
              color="white"
              textDecoration="none"
              _hover={{ color: "var(--site-brand-accent)" }}
            >
              <NextLink href="/">
                <Flex
                  boxSize="44px"
                  flexShrink={0}
                  align="center"
                  justify="center"
                  bg="var(--site-brand-soft)"
                  color="var(--site-brand-accent)"
                  borderRadius="xl"
                  mr={2}
                >
                  <FiHome size={22} aria-hidden="true" />
                </Flex>
                <Text fontSize="xl" fontWeight="bold" letterSpacing="-0.02em">
                  High Country{" "}
                  <Text as="span" color="var(--site-brand-accent)">
                    Housing
                  </Text>
                </Text>
              </NextLink>
            </Link>
            <Text mt={5} maxW="360px" color="whiteAlpha.700" lineHeight="1.75">
              A student-built guide to finding your place in Boone. Explore
              local housing and hear from the students who call it home.
            </Text>
            <Link
              href={`mailto:${CONTACT_EMAIL}`}
              display="inline-flex"
              alignItems="center"
              gap={2}
              minH="44px"
              mt={3}
              color="var(--site-brand-accent)"
              _hover={{ color: "white", textDecoration: "underline" }}
            >
              <FiMail aria-hidden="true" />
              {CONTACT_EMAIL}
            </Link>
          </Box>
          <SimpleGrid columns={{ base: 2, sm: 3 }} gap={{ base: 5, md: 8 }}>
            {footerSections.map((section) => (
              <Box key={section.label}>
                <Text
                  as="h2"
                  fontSize="xs"
                  fontWeight="semibold"
                  color="whiteAlpha.600"
                  textTransform="uppercase"
                  letterSpacing="0.12em"
                  mb={3}
                >
                  {section.label}
                </Text>
                <Stack
                  as="nav"
                  aria-label={`${section.label} links`}
                  gap={1}
                  align="flex-start"
                >
                  {section.links.map((link) => (
                    <Link
                      key={link.label}
                      asChild
                      minH={{ base: "44px", md: "32px" }}
                      color="whiteAlpha.900"
                      textDecoration="none"
                      _hover={{
                        color: "var(--site-brand-accent)",
                        textDecoration: "underline",
                      }}
                    >
                      <NextLink href={link.href}>{link.label}</NextLink>
                    </Link>
                  ))}
                </Stack>
              </Box>
            ))}
          </SimpleGrid>
        </Grid>

        <SimpleGrid
          columns={{ base: 1, md: 2 }}
          gap={3}
          mt={{ base: 7, md: 9 }}
        >
          {shortcuts.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={href}
              asChild
              display="flex"
              alignItems="center"
              gap={4}
              p={{ base: 4, md: 5 }}
              bg="whiteAlpha.50"
              borderWidth="1px"
              borderColor="whiteAlpha.200"
              borderRadius="xl"
              color="white"
              textDecoration="none"
              transition="background-color 150ms ease, border-color 150ms ease"
              _hover={{
                bg: "var(--site-brand-soft)",
                borderColor: "var(--site-brand-accent)",
              }}
            >
              <NextLink href={href}>
                <Flex
                  boxSize="44px"
                  flexShrink={0}
                  align="center"
                  justify="center"
                  bg="var(--site-brand-soft)"
                  color="var(--site-brand-accent)"
                  borderRadius="lg"
                >
                  <Icon size={22} aria-hidden="true" />
                </Flex>
                <Box flex="1" minW={0}>
                  <Text fontWeight="semibold">{title}</Text>
                  <Text
                    mt={1}
                    fontSize="sm"
                    color="whiteAlpha.700"
                    lineHeight="1.5"
                  >
                    {description}
                  </Text>
                </Box>
                <FiArrowUpRight
                  size={20}
                  aria-hidden="true"
                  style={{ flexShrink: 0 }}
                />
              </NextLink>
            </Link>
          ))}
        </SimpleGrid>

        <Flex
          borderTopWidth="1px"
          borderColor="whiteAlpha.200"
          mt={{ base: 8, md: 10 }}
          pt={5}
          align={{ base: "flex-start", md: "center" }}
          justify="space-between"
          direction={{ base: "column", md: "row" }}
          gap={2}
          fontSize="sm"
          color="whiteAlpha.700"
        >
          <Text>© 2026 High Country Housing · Boone, NC</Text>
          <Text>
            Built by{" "}
            <Link
              href="https://highcountryweb.dev"
              target="_blank"
              rel="noopener noreferrer"
              color="white"
              fontWeight="semibold"
              _hover={{
                color: "var(--site-brand-accent)",
                textDecoration: "underline",
              }}
            >
              High Country Web LLC <FiArrowUpRight aria-hidden="true" />
            </Link>
          </Text>
        </Flex>
      </Container>
    </Box>
  );
}
