import {
  Box,
  Container,
  Flex,
  Link,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";

const footerSections = [
  {
    label: "Explore",
    links: [
      { label: "Browse properties", href: "/properties" },
      { label: "Explore the map", href: "/map" },
      { label: "Rental agencies", href: "/agencies" },
      { label: "Search housing", href: "/search" },
    ],
  },
  {
    label: "Contribute",
    links: [
      { label: "Write a review", href: "/submit" },
      { label: "Suggest a property", href: "/submit/apartment" },
      { label: "Suggest an agency", href: "/submit/apartment" },
    ],
  },
];

export default function Footer() {
  return (
    <Box
      as="footer"
      bg="var(--site-chrome)"
      color="white"
      flexShrink={0}
      borderTop="4px solid"
      borderColor="var(--site-brand-accent)"
    >
      <Container
        maxW="1200px"
        px={{ base: 6, md: 8 }}
        py={{ base: 10, md: 12 }}
      >
        <SimpleGrid
          columns={{ base: 1, md: 3 }}
          gap={{ base: 9, md: 12 }}
          textAlign={{ base: "center", md: "left" }}
        >
          <Box>
            <NextLink href="/" style={{ textDecoration: "none" }}>
              <Text fontSize="xl" fontWeight="bold">
                High Country{" "}
                <Text as="span" color="var(--site-brand-accent)">
                  Housing
                </Text>
              </Text>
            </NextLink>
            <Text
              mt={3}
              maxW="430px"
              mx={{ base: "auto", md: 0 }}
              color="whiteAlpha.700"
              lineHeight="tall"
            >
              A student-built guide to off-campus housing in Boone. Compare
              properties, rental agencies, pricing, and student experiences in
              one place.
            </Text>
          </Box>

          {footerSections.map((section) => (
            <Box key={section.label}>
              <Text
                fontSize="sm"
                fontWeight="bold"
                color="var(--site-brand-accent)"
                textTransform="uppercase"
                letterSpacing="0.08em"
                mb={3}
              >
                {section.label}
              </Text>
              <Stack
                as="nav"
                aria-label={`${section.label} links`}
                gap={2}
                align={{ base: "center", md: "flex-start" }}
              >
                {section.links.map((link) => (
                  <NextLink
                    key={link.label}
                    href={link.href}
                    style={{ textDecoration: "none" }}
                  >
                    <Text
                      color="whiteAlpha.800"
                      _hover={{
                        color: "var(--site-brand-accent)",
                        textDecoration: "underline",
                      }}
                    >
                      {link.label}
                    </Text>
                  </NextLink>
                ))}
              </Stack>
            </Box>
          ))}
        </SimpleGrid>

        <Flex
          borderTop="1px solid"
          borderColor="whiteAlpha.300"
          mt={{ base: 9, md: 10 }}
          pt={5}
          align="center"
          justify="space-between"
          direction={{ base: "column", md: "row" }}
          gap={3}
          fontSize="sm"
          color="whiteAlpha.700"
          textAlign="center"
        >
          <Text>© 2026 High Country Housing</Text>
          <Text>
            Built by{" "}
            <Link
              href="https://highcountryweb.dev"
              target="_blank"
              rel="noopener noreferrer"
              color="white"
              fontWeight="bold"
              _hover={{
                color: "var(--site-brand-accent)",
                textDecoration: "underline",
              }}
            >
              High Country Web LLC
            </Link>
          </Text>
          <Flex as="nav" aria-label="Legal" gap={5}>
            <NextLink href="/legal/privacy">
              <Text _hover={{ color: "var(--site-brand-accent)" }}>
                Privacy
              </Text>
            </NextLink>
            <NextLink href="/legal/terms">
              <Text _hover={{ color: "var(--site-brand-accent)" }}>Terms</Text>
            </NextLink>
          </Flex>
        </Flex>
      </Container>
    </Box>
  );
}
