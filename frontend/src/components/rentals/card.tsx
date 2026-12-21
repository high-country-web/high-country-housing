import type { RentalListing } from "@/types/rentals";
import { safeUrl } from "@/utils/api/properties";
import { rentalDate, rentalPrice } from "@/utils/rentals";
import {
  Box,
  Button,
  Flex,
  Heading,
  Link,
  Stack,
  Text,
} from "@chakra-ui/react";
import NextLink from "next/link";
import { FiArrowUpRight, FiCalendar, FiHome, FiMapPin } from "react-icons/fi";
import { LuBath, LuBedDouble } from "react-icons/lu";

export default function RentalCard({ listing }: { listing: RentalListing }) {
  const contactUrl = safeUrl(listing.contact_url);
  return (
    <Stack
      as="article"
      aria-label={listing.title}
      gap={0}
      bg="var(--site-surface)"
      borderWidth="1px"
      borderColor="var(--site-border)"
      borderRadius="2xl"
      overflow="hidden"
    >
      <Box p={6} borderBottomWidth="1px" borderColor="var(--site-border)">
        <Flex align="center" justify="space-between" gap={3} mb={4}>
          <Text
            fontSize="sm"
            fontWeight="semibold"
            color="var(--site-accent-fg)"
            bg="var(--site-accent-soft)"
            borderRadius="full"
            px={3}
            py={1}
          >
            Available now
          </Text>
          <Text fontSize="sm" color="var(--site-muted)">
            {listing.property_id ? "Property opening" : "Standalone rental"}
          </Text>
        </Flex>
        <Text
          fontSize="2xl"
          fontWeight="bold"
          color="var(--site-heading)"
          lineHeight="1.2"
        >
          {rentalPrice(listing)}
          <Text
            as="span"
            fontSize="md"
            fontWeight="normal"
            color="var(--site-muted)"
          >
            {" "}
            / month
          </Text>
        </Text>
        <Text mt={1} fontSize="sm" color="var(--site-muted)">
          {listing.rent_basis === "per_unit"
            ? "For the whole unit"
            : "Per bedroom"}
        </Text>
        <Heading
          as="h2"
          size="lg"
          mt={5}
          lineHeight="1.35"
          overflowWrap="anywhere"
        >
          {listing.title}
        </Heading>
        <Flex align="flex-start" gap={2} mt={2} color="var(--site-muted)">
          <FiMapPin
            size={17}
            aria-hidden="true"
            style={{ flexShrink: 0, marginTop: 3 }}
          />
          <Text overflowWrap="anywhere">{listing.address}</Text>
        </Flex>
      </Box>
      <Stack p={6} gap={5} flex="1">
        <Flex gap={5} wrap="wrap" color="var(--site-fg)">
          <Flex align="center" gap={2}>
            <LuBedDouble aria-hidden="true" />
            <Text>
              {listing.bedrooms === 0
                ? "Studio"
                : `${listing.bedrooms} ${listing.bedrooms === 1 ? "bedroom" : "bedrooms"}`}
            </Text>
          </Flex>
          <Flex align="center" gap={2}>
            <LuBath aria-hidden="true" />
            <Text>
              {Number(listing.bathrooms)}{" "}
              {Number(listing.bathrooms) === 1 ? "bath" : "baths"}
            </Text>
          </Flex>
        </Flex>
        <Flex align="center" gap={2} fontSize="sm" color="var(--site-muted)">
          <FiCalendar aria-hidden="true" />
          <Text>Available since {rentalDate(listing.available_from)}</Text>
        </Flex>
        <Box
          as="details"
          css={{
            "& summary": {
              cursor: "pointer",
              fontWeight: 600,
              color: "var(--site-accent-fg)",
              paddingBlock: "6px",
            },
            "& summary:focus-visible": {
              outline: "2px solid var(--site-accent-fg)",
              outlineOffset: "4px",
              borderRadius: "4px",
            },
          }}
        >
          <summary>About this rental</summary>
          <Text
            mt={3}
            whiteSpace="pre-wrap"
            overflowWrap="anywhere"
            lineHeight="1.7"
          >
            {listing.description}
          </Text>
        </Box>
        {listing.property_slug && (
          <Link asChild color="var(--site-accent-fg)" alignSelf="flex-start">
            <NextLink href={`/properties/${listing.property_slug}`}>
              <FiHome aria-hidden="true" />
              {listing.property_name || "View property"}
            </NextLink>
          </Link>
        )}
        <Stack gap={3} mt="auto" pt={1}>
          {contactUrl && (
            <Button asChild h="auto" minH="48px" py={3} whiteSpace="normal">
              <a
                href={contactUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Contact advertiser about ${listing.title}`}
              >
                Contact advertiser <FiArrowUpRight aria-hidden="true" />
              </a>
            </Button>
          )}
          <Text fontSize="xs" color="var(--site-muted)" lineHeight="1.6">
            Updated {rentalDate(listing.updated_at)}
            <br />
            Posting ends {rentalDate(listing.expires_on)}
          </Text>
        </Stack>
      </Stack>
    </Stack>
  );
}
