import SEO from "@/components/seo";
import { useAccount } from "@/components/ui/account-provider";
import type { RentalListing } from "@/types/rentals";
import { API_URL } from "@/utils/api/auth";
import { safeUrl } from "@/utils/api/properties";
import {
  Box,
  Button,
  Container,
  Flex,
  Heading,
  SimpleGrid,
  Stack,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useEffect, useState } from "react";

export default function Rentals() {
  const { profile } = useAccount();
  const [listings, setListings] = useState<RentalListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);
    let active = true;
    fetch(`${API_URL}/rentals`, {
      signal: controller.signal,
      cache: "no-store",
    })
      .then(async (response) => {
        if (!response.ok) throw new Error();
        return response.json() as Promise<RentalListing[]>;
      })
      .then((data) => {
        if (active) setListings(data);
      })
      .catch(() => {
        if (active)
          setError("Available rentals could not be loaded. Please try again.");
      })
      .finally(() => {
        if (active) setLoading(false);
        clearTimeout(timeout);
      });
    return () => {
      active = false;
      clearTimeout(timeout);
      controller.abort();
    };
  }, [revision]);
  return (
    <>
      <SEO
        title="Rentals available now"
        description="Explore current rental openings in Boone, with move-in dates, monthly rent, and contact details."
      />
      <Box flex="1" bg="var(--site-bg)" color="var(--site-fg)">
        <Container maxW="1200px" py={10}>
          <Flex justify="space-between" gap={4} wrap="wrap" mb={4}>
            <Heading as="h1">Rentals available now</Heading>
            {profile?.role === "staff" && (
              <Button asChild variant="outline">
                <NextLink href="/staff/rentals">Manage openings</NextLink>
              </Button>
            )}
          </Flex>
          <Text mb={8} color="var(--site-muted)">
            Current openings at local properties and standalone rentals. Contact
            the advertiser to confirm availability, pricing, and lease terms
            before applying.
          </Text>
          {loading ? (
            <Text role="status">Loading available rentals…</Text>
          ) : error ? (
            <Stack>
              <Text role="alert">{error}</Text>
              <Button
                alignSelf="start"
                onClick={() => {
                  setLoading(true);
                  setError("");
                  setRevision(revision + 1);
                }}
              >
                Try again
              </Button>
            </Stack>
          ) : listings.length === 0 ? (
            <Box p={8} bg="var(--site-surface)" borderRadius="xl">
              <Heading as="h2" size="lg" mb={3}>
                No current openings posted
              </Heading>
              <Text mb={4}>
                Check back for new rentals, or explore the housing directory to
                contact properties directly.
              </Text>
              <Button asChild>
                <NextLink href="/properties">Explore properties</NextLink>
              </Button>
            </Box>
          ) : (
            <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} gap={5}>
              {listings.map((listing) => (
                <Stack
                  key={listing.id}
                  p={6}
                  gap={3}
                  bg="var(--site-surface)"
                  borderWidth="1px"
                  borderColor="var(--site-border)"
                  borderRadius="xl"
                >
                  <Text
                    fontSize="sm"
                    color="var(--site-accent-fg)"
                    fontWeight="bold"
                  >
                    Available now
                  </Text>
                  <Heading as="h2" size="lg">
                    {listing.title}
                  </Heading>
                  <Text color="var(--site-muted)">{listing.address}</Text>
                  <Text fontWeight="bold">
                    {new Intl.NumberFormat("en-US", {
                      style: "currency",
                      currency: "USD",
                      maximumFractionDigits: 2,
                    }).format(Number(listing.monthly_rent))}{" "}
                    / {listing.rent_basis === "per_unit" ? "unit" : "bedroom"} /
                    month
                  </Text>
                  <Text>
                    {listing.bedrooms === 0
                      ? "Studio"
                      : `${listing.bedrooms} bedrooms`}{" "}
                    · {Number(listing.bathrooms)} bathrooms
                  </Text>
                  <Text whiteSpace="pre-wrap">{listing.description}</Text>
                  {listing.property_slug && (
                    <NextLink
                      href={`/properties/${listing.property_slug}`}
                      style={{ textDecoration: "underline" }}
                    >
                      View {listing.property_name}
                    </NextLink>
                  )}
                  <Text fontSize="sm" color="var(--site-muted)">
                    Updated {listing.updated_at.slice(0, 10)} · Posting expires{" "}
                    {listing.expires_on.slice(0, 10)}
                  </Text>
                  {safeUrl(listing.contact_url) && (
                    <Button asChild mt="auto">
                      <a
                        href={safeUrl(listing.contact_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Contact about this rental ↗
                      </a>
                    </Button>
                  )}
                </Stack>
              ))}
            </SimpleGrid>
          )}
        </Container>
      </Box>
    </>
  );
}
