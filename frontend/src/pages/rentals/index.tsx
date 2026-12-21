import RentalCard from "@/components/rentals/card";
import SEO from "@/components/seo";
import { useAccount } from "@/components/ui/account-provider";
import FormSelect from "@/components/ui/form-select";
import type { RentalListing } from "@/types/rentals";
import { API_URL } from "@/utils/api/auth";
import {
  EMPTY_RENTAL_FILTERS,
  filterRentals,
  type RentalFilters,
} from "@/utils/rentals";
import {
  Box,
  Button,
  Container,
  Field,
  Flex,
  Grid,
  Heading,
  Input,
  SimpleGrid,
  Skeleton,
  Stack,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { useEffect, useState } from "react";
import { FiArrowRight, FiKey, FiSearch, FiSliders, FiX } from "react-icons/fi";

const bedroomOptions = [
  { value: "", label: "Any bedrooms" },
  { value: "0", label: "Studio" },
  { value: "1", label: "1 bedroom" },
  { value: "2", label: "2 bedrooms" },
  { value: "3", label: "3 bedrooms" },
  { value: "4+", label: "4+ bedrooms" },
];
const basisOptions = [
  { value: "", label: "Any rent basis" },
  { value: "per_unit", label: "Whole unit" },
  { value: "per_bedroom", label: "Per bedroom" },
];

export default function Rentals() {
  const { profile } = useAccount();
  const [listings, setListings] = useState<RentalListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [filters, setFilters] = useState<RentalFilters>(EMPTY_RENTAL_FILTERS);
  const updateFilter = (key: keyof RentalFilters, value: string) =>
    setFilters((current) => ({ ...current, [key]: value }));
  const hasFilters = Object.values(filters).some(
    (value) => value.trim() !== "",
  );
  const invalidBudget =
    filters.maxRent !== "" &&
    (!Number.isFinite(Number(filters.maxRent)) || Number(filters.maxRent) < 0);
  const results = filterRentals(listings, filters);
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
        description="Find current rental openings in Boone. Search by property or address, filter by monthly rent and bedrooms, and contact advertisers directly."
      />
      <Box flex="1" bg="var(--site-bg)" color="var(--site-fg)">
        <Container
          maxW="1200px"
          py={{ base: 8, md: 12 }}
          px={{ base: 4, md: 6 }}
        >
          <Flex
            align="center"
            gap={2}
            color="var(--site-accent-fg)"
            fontSize="sm"
            fontWeight="semibold"
            mb={3}
          >
            <FiKey aria-hidden="true" />
            <Text>Find your place in Boone</Text>
          </Flex>
          <Flex
            align={{ base: "stretch", md: "center" }}
            justify="space-between"
            direction={{ base: "column", md: "row" }}
            gap={5}
            mb={8}
          >
            <Box maxW="700px">
              <Heading
                as="h1"
                fontSize={{ base: "2rem", md: "2.5rem" }}
                lineHeight="1.2"
                letterSpacing="-0.03em"
                color="var(--site-heading)"
              >
                Rentals available now
              </Heading>
              <Text mt={3} color="var(--site-muted)" lineHeight="1.75">
                A place of your own, or a bedroom to make yours. Explore current
                openings at local properties and standalone rentals.
              </Text>
            </Box>
            <Stack
              align={{ base: "flex-start", md: "flex-end" }}
              gap={3}
              flexShrink={0}
            >
              <Button asChild variant="outline">
                <NextLink href="/properties">
                  Browse all properties <FiArrowRight aria-hidden="true" />
                </NextLink>
              </Button>
              {profile?.role === "staff" && (
                <Button asChild variant="plain" color="var(--site-accent-fg)">
                  <NextLink href="/staff/rentals">
                    Manage rental openings
                  </NextLink>
                </Button>
              )}
            </Stack>
          </Flex>

          <Box
            as="section"
            aria-label="Filter rental openings"
            bg="var(--site-surface)"
            borderWidth="1px"
            borderColor="var(--site-border)"
            borderRadius="2xl"
            p={{ base: 4, md: 6 }}
            mb={8}
          >
            <Flex align="center" justify="space-between" gap={3} mb={5}>
              <Flex align="center" gap={2}>
                <FiSliders aria-hidden="true" />
                <Heading as="h2" size="md">
                  Filters
                </Heading>
              </Flex>
              <Button
                variant="plain"
                size="sm"
                disabled={!hasFilters}
                color="var(--site-accent-fg)"
                onClick={() => setFilters(EMPTY_RENTAL_FILTERS)}
              >
                <FiX aria-hidden="true" />
                Clear filters
              </Button>
            </Flex>
            <Grid
              templateColumns={{
                base: "1fr",
                md: "1fr 1fr",
                lg: "1.6fr 1fr 1fr 1fr",
              }}
              gap={4}
              alignItems="start"
              css={{
                "& [data-scope=select][data-part=label]": { marginBottom: 0 },
              }}
            >
              <Field.Root>
                <Field.Label>Property or address</Field.Label>
                <Input
                  name="rental-search"
                  placeholder="Search openings…"
                  value={filters.query}
                  onChange={(event) =>
                    updateFilter("query", event.target.value)
                  }
                  minH="48px"
                  fontSize="md"
                  bg="var(--site-control)"
                  borderColor="var(--site-border)"
                  borderRadius="xl"
                />
              </Field.Root>
              <Field.Root invalid={invalidBudget}>
                <Field.Label>Maximum monthly rent ($)</Field.Label>
                <Input
                  name="rental-budget"
                  type="number"
                  inputMode="decimal"
                  min={0}
                  step="0.01"
                  placeholder="Any budget"
                  value={filters.maxRent}
                  onChange={(event) =>
                    updateFilter("maxRent", event.target.value)
                  }
                  minH="48px"
                  fontSize="md"
                  bg="var(--site-control)"
                  borderColor="var(--site-border)"
                  borderRadius="xl"
                />
                {invalidBudget && (
                  <Field.ErrorText>
                    Enter zero or a positive amount.
                  </Field.ErrorText>
                )}
              </Field.Root>
              <FormSelect
                name="rental-bedrooms"
                label="Bedrooms"
                value={filters.bedrooms || "any"}
                onValueChange={(value) =>
                  updateFilter("bedrooms", value === "any" ? "" : value)
                }
                options={bedroomOptions.map((option) => ({
                  ...option,
                  value: option.value || "any",
                }))}
                placeholder="Any bedrooms"
              />
              <FormSelect
                name="rental-basis"
                label="Rent basis"
                value={filters.rentBasis || "any"}
                onValueChange={(value) =>
                  updateFilter("rentBasis", value === "any" ? "" : value)
                }
                options={basisOptions.map((option) => ({
                  ...option,
                  value: option.value || "any",
                }))}
                placeholder="Any rent basis"
              />
            </Grid>
            <Text
              mt={4}
              fontSize="sm"
              color="var(--site-muted)"
              lineHeight="1.6"
            >
              Some prices are per bedroom; others cover the whole unit. Choose a
              rent basis to compare like for like.
            </Text>
          </Box>

          {loading ? (
            <Box
              role="status"
              aria-label="Loading rental openings"
              aria-busy="true"
            >
              <SimpleGrid
                columns={{ base: 1, md: 2, lg: 3 }}
                gap={5}
                aria-hidden="true"
              >
                {[0, 1, 2].map((key) => (
                  <Stack
                    key={key}
                    bg="var(--site-surface)"
                    borderWidth="1px"
                    borderColor="var(--site-border)"
                    borderRadius="2xl"
                    p={6}
                    gap={5}
                  >
                    <Skeleton h={6} w="45%" />
                    <Skeleton h={8} w="65%" />
                    <Skeleton h={6} w="80%" />
                    <Skeleton h={4} />
                    <Skeleton h={4} w="70%" />
                    <Skeleton h={12} mt={6} />
                  </Stack>
                ))}
              </SimpleGrid>
            </Box>
          ) : error ? (
            <Stack
              align="flex-start"
              bg="var(--site-surface)"
              borderWidth="1px"
              borderColor="var(--site-border)"
              borderRadius="2xl"
              p={7}
              gap={4}
            >
              <Heading as="h2" size="lg">
                We couldn’t load the openings
              </Heading>
              <Text role="alert" color="var(--site-muted)">
                {error}
              </Text>
              <Button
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
            <Stack
              align="center"
              textAlign="center"
              bg="var(--site-surface)"
              borderWidth="1px"
              borderColor="var(--site-border)"
              borderRadius="2xl"
              px={5}
              py={{ base: 10, md: 14 }}
              gap={4}
            >
              <Flex
                boxSize="56px"
                borderRadius="full"
                align="center"
                justify="center"
                bg="var(--site-accent-soft)"
                color="var(--site-accent-fg)"
              >
                <FiKey size={24} aria-hidden="true" />
              </Flex>
              <Heading as="h2" size="lg">
                No current openings posted
              </Heading>
              <Text maxW="500px" color="var(--site-muted)" lineHeight="1.7">
                New openings will appear here as they’re posted. You can still
                explore local properties and contact them about availability.
              </Text>
              <Button asChild mt={2}>
                <NextLink href="/properties">
                  Explore properties <FiArrowRight aria-hidden="true" />
                </NextLink>
              </Button>
            </Stack>
          ) : (
            <>
              <Flex
                justify="space-between"
                align="center"
                gap={3}
                wrap="wrap"
                mb={5}
              >
                <Text role="status" aria-live="polite" fontWeight="semibold">
                  {results.length}{" "}
                  {results.length === 1 ? "opening" : "openings"}
                  {hasFilters
                    ? ` matching your search · ${listings.length} total`
                    : " available now"}
                </Text>
                <Text fontSize="sm" color="var(--site-muted)">
                  Recently updated first
                </Text>
              </Flex>
              {results.length === 0 ? (
                <Stack
                  align="center"
                  textAlign="center"
                  borderWidth="1px"
                  borderColor="var(--site-border)"
                  borderRadius="2xl"
                  p={{ base: 7, md: 12 }}
                  gap={4}
                >
                  <FiSearch size={28} aria-hidden="true" />
                  <Heading as="h2" size="lg">
                    No openings match just yet
                  </Heading>
                  <Text color="var(--site-muted)">
                    Try a different budget, bedroom count, or search term.
                  </Text>
                  <Button
                    variant="outline"
                    onClick={() => setFilters(EMPTY_RENTAL_FILTERS)}
                  >
                    Clear filters
                  </Button>
                </Stack>
              ) : (
                <SimpleGrid
                  columns={{ base: 1, md: 2, lg: 3 }}
                  gap={5}
                  alignItems="start"
                  css={{
                    "& [data-scope=select][data-part=label]": {
                      marginBottom: 0,
                    },
                  }}
                >
                  {results.map((listing) => (
                    <RentalCard key={listing.id} listing={listing} />
                  ))}
                </SimpleGrid>
              )}
            </>
          )}
          <Text mt={8} fontSize="sm" color="var(--site-muted)" lineHeight="1.7">
            Availability can change. Contact the advertiser to confirm pricing,
            lease terms, and move-in details before applying.
          </Text>
        </Container>
      </Box>
    </>
  );
}
